import type { Request, Response } from "express";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { checkoutSessions, orderItems, orders } from "../db/schema";
import { getEnv } from "../lib/env";

function headerString(headers: Request["headers"], name: string) {
  const value = headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
}

function getHitPayBaseUrl(mode?: string) {
  return mode === "production"
    ? "https://api.hit-pay.com"
    : "https://api.sandbox.hit-pay.com";
}

function toMajorAmount(cents: number) {
  return (cents / 100).toFixed(2);
}

function toCents(amount: string | number) {
  return Math.round(Number(amount) * 100);
}

function timingSafeCompare(a: string, b: string) {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  if (aBuffer.length !== bBuffer.length) return false;

  return crypto.timingSafeEqual(aBuffer, bBuffer);
}

type HitPayCreatePaymentRequestInput = {
  amountCents: number;
  currency: string;
  email?: string | null;
  name?: string | null;
  referenceNumber: string;
  purpose: string;
  redirectUrl: string;
  paymentMethods?: string[];
};

type HitPayPaymentRequestResponse = {
  id: string;
  url: string;
  status: string;
  amount: string;
  currency: string;
  reference_number?: string;
};

export async function hitpayCreatePaymentRequest(
  env: ReturnType<typeof getEnv>,
  input: HitPayCreatePaymentRequestInput,
) {
  const baseUrl = getHitPayBaseUrl(env.HITPAY_MODE);

  if (!env.HITPAY_API_KEY) {
    throw new Error("HITPAY_API_KEY is missing");
  }

  const payload = {
    amount: toMajorAmount(input.amountCents),
    currency: input.currency.toUpperCase(),
    email: input.email ?? undefined,
    name: input.name ?? undefined,
    purpose: input.purpose,
    reference_number: input.referenceNumber,
    redirect_url: input.redirectUrl,
    allow_repeated_payments: "false",

    ...(input.paymentMethods?.length
      ? { payment_methods: input.paymentMethods }
      : {}),
  };

  const response = await fetch(`${baseUrl}/v1/payment-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-BUSINESS-API-KEY": env.HITPAY_API_KEY,
      "X-Requested-With": "XMLHttpRequest",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `HitPay payment request failed: ${response.status} ${JSON.stringify(data)}`,
    );
  }

  return data as HitPayPaymentRequestResponse;
}

async function alreadyPaid(hitpayPaymentRequestId?: string) {
  if (!hitpayPaymentRequestId) return false;

  const [row] = await db
    .select()
    .from(orders)
    .where(eq(orders.hitpayPaymentRequestId, hitpayPaymentRequestId))
    .limit(1);

  return row?.status === "paid";
}

async function fulfillCheckoutSessionFromHitPay(input: {
  sessionId: string;
  hitpayPaymentRequestId: string;
  hitpayPaymentId?: string;
  paidAmountCents: number;
  currency: string;
}) {
  return await db.transaction(async (tx) => {
    const [session] = await tx
      .select()
      .from(checkoutSessions)
      .where(eq(checkoutSessions.id, input.sessionId))
      .for("update");

    if (!session) return false;

    if (session.currency.toLowerCase() !== input.currency.toLowerCase()) {
      throw new Error(
        "HitPay currency does not match checkout session currency",
      );
    }

    if (session.totalCents !== input.paidAmountCents) {
      throw new Error(
        "HitPay paid amount does not match checkout session total",
      );
    }

    const [existingOrder] = await tx
      .select()
      .from(orders)
      .where(eq(orders.hitpayPaymentRequestId, input.hitpayPaymentRequestId))
      .limit(1);

    if (existingOrder?.status === "paid") return true;

    const [order] = await tx
      .insert(orders)
      .values({
        userId: session.userId,
        status: "paid",
        totalCents: session.totalCents,
        paymentProvider: "hitpay",
        hitpayPaymentRequestId: input.hitpayPaymentRequestId,
        hitpayPaymentId: input.hitpayPaymentId ?? null,
      })
      .returning();

    if (session.lines.length) {
      await tx.insert(orderItems).values(
        session.lines.map((line) => ({
          orderId: order.id,
          productId: line.productId,
          quantity: line.quantity,
          unitPriceCents: line.unitPriceCents,
        })),
      );
    }

    await tx
      .delete(checkoutSessions)
      .where(eq(checkoutSessions.id, input.sessionId));

    return true;
  });
}

export async function hitpayWebhookHandler(req: Request, res: Response) {
  const env = getEnv();

  try {
    if (!env.HITPAY_WEBHOOK_SALT) {
      res.status(503).send("HitPay webhooks not configured");
      return;
    }

    const signature = headerString(req.headers, "hitpay-signature");

    if (!signature) {
      res.status(400).json({ error: "Missing Hitpay-Signature header" });
      return;
    }

    const raw =
      req.body instanceof Buffer ? req.body : Buffer.from(String(req.body));

    const rawText = raw.toString("utf8");

    const computedSignature = crypto
      .createHmac("sha256", env.HITPAY_WEBHOOK_SALT)
      .update(rawText)
      .digest("hex");

    if (!timingSafeCompare(signature, computedSignature)) {
      res.status(401).json({ error: "Invalid HitPay signature" });
      return;
    }

    const eventType = headerString(req.headers, "hitpay-event-type");
    const eventObject = headerString(req.headers, "hitpay-event-object");

    const payload = JSON.parse(rawText) as {
      id: string;
      status: string;
      amount: string | number;
      currency: string;
      reference_number?: string;
      payments?: Array<{
        id?: string;
        status?: string;
        amount?: string | number;
        currency?: string;
      }>;
    };

    const isCompletedPaymentRequest =
      eventObject === "payment_request" &&
      eventType === "completed" &&
      payload.status === "completed";

    if (!isCompletedPaymentRequest) {
      res.json({ ok: true, ignored: true });
      return;
    }

    const hitpayPaymentRequestId = payload.id;
    const sessionId = payload.reference_number;

    if (!sessionId) {
      res.status(400).json({ error: "Missing reference_number" });
      return;
    }

    if (await alreadyPaid(hitpayPaymentRequestId)) {
      res.json({ ok: true, duplicate: true });
      return;
    }

    const succeededPayment = payload.payments?.find(
      (payment) => payment.status === "succeeded",
    );

    const hitpayPaymentId = succeededPayment?.id;
    const paidAmountCents = toCents(payload.amount);
    const currency = payload.currency;

    const ok = await fulfillCheckoutSessionFromHitPay({
      sessionId,
      hitpayPaymentRequestId,
      hitpayPaymentId,
      paidAmountCents,
      currency,
    });

    if (!ok) {
      console.error("HitPay webhook: could not fulfill checkout session", {
        sessionId,
        hitpayPaymentRequestId,
      });

      res.status(500).json({ error: "Checkout fulfillment failed" });
      return;
    }

    res.json({ ok: true });
  } catch (error) {
    console.error("HitPay webhook error:", error);
    res.status(400).json({ error: "Invalid webhook" });
  }
}
