import type { Request, Response, NextFunction } from "express";
import { getEnv } from "../lib/env";
import z from "zod";
import { getAuth } from "@clerk/express";
import { getLocalUser } from "../db/users";
import { db } from "../db";
import { CheckoutSessionLine, checkoutSessions, products } from "../db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { hitpayCreatePaymentRequest } from "../webhooks/hitpay";

const env = getEnv();

const cartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
});

export async function createCheckout(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { userId, isAuthenticated } = getAuth(req);

    if (!isAuthenticated || !userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const parsed = cartSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid cart",
        details: parsed.error.flatten(),
      });
      return;
    }

    if (!env.HITPAY_API_KEY) {
      res.status(503).json({ error: "Payments are not configured" });
      return;
    }

    const localUser = await getLocalUser(userId);

    if (!localUser) {
      res.status(503).json({ error: "Account not synced yet" });
      return;
    }

    const ids = parsed.data.items.map((item) => item.productId);

    const prodRows = await db
      .select()
      .from(products)
      .where(and(inArray(products.id, ids), eq(products.active, true)));

    if (prodRows.length !== ids.length) {
      res.status(400).json({ error: "One or more products are invalid" });
      return;
    }

    const byId = new Map(prodRows.map((product) => [product.id, product]));

    let totalCents = 0;
    const lines: CheckoutSessionLine[] = [];

    for (const line of parsed.data.items) {
      const product = byId.get(line.productId);

      if (!product) {
        res.status(400).json({ error: "Invalid product in cart" });
        return;
      }

      totalCents += product.priceCents * line.quantity;

      lines.push({
        productId: product.id,
        quantity: line.quantity,
        unitPriceCents: product.priceCents,
      });
    }

    if (totalCents < 100) {
      res.status(400).json({
        error: "Total amount is too low for online payment.",
      });
      return;
    }

    const [session] = await db
      .insert(checkoutSessions)
      .values({
        userId: localUser.id,
        lines,
        totalCents,
        currency: "php",
      })
      .returning();

    const redirectUrl = `${env.FRONTEND_URL}/checkout/return?session_id=${session.id}`;

    const paymentRequest = await hitpayCreatePaymentRequest(env, {
      amountCents: totalCents,
      currency: "php",
      referenceNumber: session.id,
      purpose: `Order checkout ${session.id}`,
      redirectUrl,
      email: localUser.email,
      name: localUser.displayName ?? undefined,
      paymentMethods: ["card", "gcash"],
    });

    await db
      .update(checkoutSessions)
      .set({
        hitpayPaymentRequestId: paymentRequest.id,
      })
      .where(eq(checkoutSessions.id, session.id));

    res.json({
      checkoutUrl: paymentRequest.url,
    });
  } catch (error) {
    console.error("Create HitPay checkout error:", error);
    next(error);
  }
}
