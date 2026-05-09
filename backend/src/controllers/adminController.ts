import type { Request, Response, NextFunction } from "express";
import { getLocalUser } from "../db/users";
import { getAuth } from "@clerk/express";
import { isAdmin } from "../lib/roles";
import ImageKit from "@imagekit/nodejs";
import { getEnv } from "../lib/env";
import { db } from "../db";
import { orderItems, productImages, products } from "../db/schema";
import { eq, count } from "drizzle-orm";
import z from "zod";
import { deleteImageKitAsset } from "../lib/imagekitDelete";

const env = getEnv();

const productCreate = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  stock: z.number().int().min(0).default(0),
  category: z.string().min(1).default("Uncategorized"),
  subCategory: z.string().min(1).default("Uncategorized"),
  description: z.string().default(""),
  priceCents: z.number().int().positive(),
  currency: z.string().min(1).default("usd"),
  active: z.boolean().default(true),

  images: z
    .array(
      z.object({
        imageUrl: z.string().url(),
        imageKitFileId: z.string().optional().nullable(),
        isPrimary: z.boolean().default(false),
        sortOrder: z.number().int().min(0).default(0),
      }),
    )
    .max(10, "Maximum of 10 images allowed")
    .optional(),
});

const productPatch = productCreate
  .extend({
    images: z
      .array(
        z.object({
          id: z.string().uuid().optional(),

          imageUrl: z.string().url(),

          imageKitFileId: z.string().nullable().optional(),

          isPrimary: z.boolean().default(false),

          sortOrder: z.number().int().default(0),
        }),
      )

      .max(10, "Maximum of 10 images allowed")
      .optional(),
  })
  .partial();

function buildProductUpdateSet(body: z.infer<typeof productPatch>) {
  const data: Partial<typeof products.$inferInsert> = {};

  if (body.slug !== undefined) data.slug = body.slug;
  if (body.name !== undefined) data.name = body.name;
  if (body.stock !== undefined) data.stock = body.stock;
  if (body.category !== undefined) data.category = body.category;
  if (body.subCategory !== undefined) data.subCategory = body.subCategory;
  if (body.description !== undefined) data.description = body.description;
  if (body.priceCents !== undefined) data.priceCents = body.priceCents;
  if (body.currency !== undefined) data.currency = body.currency;
  if (body.active !== undefined) data.active = body.active;

  return data;
}

export async function requireAdmin(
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
    const user = await getLocalUser(userId);

    if (!isAdmin(user.role)) {
      res.status(403).json({ error: "Admin only" });
      return;
    }
    next();
  } catch (e) {
    next(e);
  }
}

export async function getImageKitAuth(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const client = new ImageKit({ privateKey: env.IMAGEKIT_PRIVATE_KEY });

    const auth = client.helper.getAuthenticationParameters();

    res.json({
      ...auth,
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
    });
  } catch (error) {
    next(error);
  }
}

export async function listAdminProducts(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const rows = await db.query.products.findMany({
      with: {
        productImages: {
          orderBy: (productImages, { asc }) => [asc(productImages.sortOrder)],
        },
      },
      orderBy: (products, { desc }) => [desc(products.createdAt)],
    });

    const payload = rows.map((product) => {
      const primaryImage =
        product.productImages.find((img) => img.isPrimary) ??
        product.productImages[0] ??
        null;

      return {
        ...product,
        imageUrl: primaryImage?.imageUrl ?? null,
      };
    });

    res.json({
      success: true,
      message: "Products found",
      products: payload,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const parsed = productCreate.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid body",
        details: parsed.error.flatten(),
      });
      return;
    }

    const { images = [], ...productData } = parsed.data;

    const normalizedImages = images.map((img, index) => ({
      ...img,
      isPrimary: images.some((i) => i.isPrimary) ? img.isPrimary : index === 0,
      sortOrder: img.sortOrder ?? index,
    }));

    const [product] = await db.insert(products).values(productData).returning();

    if (normalizedImages.length > 0) {
      await db.insert(productImages).values(
        normalizedImages.map((img, index) => ({
          productId: product.id,
          imageUrl: img.imageUrl,
          imageKitFileId: img.imageKitFileId ?? null,
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder ?? index,
        })),
      );
    }

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (e) {
    next(e);
  }
}

export async function updateAdminProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const productId = Array.isArray(req.params.id)
    ? req.params.id[0]
    : req.params.id;

  if (!productId) {
    res.status(400).json({
      error: "Invalid product ID",
    });
    return;
  }

  try {
    const parsed = productPatch.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid body",
        details: parsed.error.flatten(),
      });
      return;
    }

    const { images, ...productFields } = parsed.data;

    const data = buildProductUpdateSet(productFields);

    let updatedProduct = null;
    await db.transaction(async (tx) => {
      // update product fields

      if (Object.keys(data).length > 0) {
        const [row] = await tx
          .update(products)
          .set(data)
          .where(eq(products.id, productId))
          .returning();

        if (!row) {
          res.status(404).json({
            error: "Product not found",
          });
          return;
        }

        updatedProduct = row;
      }

      // update images
      if (images) {
        const existingImages = await tx.query.productImages.findMany({
          where: eq(productImages.productId, productId),
        });

        const existingMap = new Map(existingImages.map((img) => [img.id, img]));

        const incomingIds = new Set(
          images.filter((img) => img.id).map((img) => img.id!),
        );

        // DELETE removed images
        for (const existing of existingImages) {
          if (!incomingIds.has(existing.id)) {
            await tx
              .delete(productImages)
              .where(eq(productImages.id, existing.id));
          }
        }

        // CREATE or UPDATE images
        for (const img of images) {
          if (img.id && existingMap.has(img.id)) {
            // UPDATE
            await tx
              .update(productImages)
              .set({
                imageUrl: img.imageUrl,
                imageKitFileId: img.imageKitFileId || null,
                isPrimary: img.isPrimary,
                sortOrder: img.sortOrder,
              })
              .where(eq(productImages.id, img.id));
          } else {
            // CREATE
            await tx.insert(productImages).values({
              productId: productId,
              imageUrl: img.imageUrl,
              imageKitFileId: img.imageKitFileId || null,
              isPrimary: img.isPrimary,
              sortOrder: img.sortOrder,
            });
          }
        }
      }
    });

    res.json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const id = req.params.id as string;

    const images = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, id));

    const [existing] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const [countRow] = await db
      .select({ c: count() })
      .from(orderItems)
      .where(eq(orderItems.productId, id));

    if (Number(countRow?.c ?? 0) > 0) {
      res.status(409).json({
        error:
          "This product is on one or more orders and cannot be deleted. Deactivate it instead",
      });
      return;
    }

    await Promise.all(
      images.map((img) => deleteImageKitAsset(env, img.imageKitFileId)),
    );

    await db.transaction(async (tx) => {
      await tx.delete(productImages).where(eq(productImages.productId, id));

      await tx.delete(products).where(eq(products.id, id));
    });

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}
