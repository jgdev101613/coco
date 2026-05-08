import type { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { products } from "../db/schema";
import { eq, and } from "drizzle-orm";

export async function listProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const cat =
      typeof req.query.category === "string" ? req.query.category.trim() : "";

    const whereClause = cat
      ? and(eq(products.active, true), eq(products.category, cat))
      : eq(products.active, true);

    const rows = await db.query.products.findMany({
      where: whereClause,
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

export async function getProductBySlug(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const row = await db.query.products.findFirst({
      where: and(
        eq(products.slug, req.params.slug as string),
        eq(products.active, true),
      ),
      with: {
        productImages: {
          orderBy: (productImages, { asc }) => [asc(productImages.sortOrder)],
        },
      },
    });

    if (!row) {
      return res.status(404).json({ error: "Product not found" });
    }

    const primaryImage =
      row.productImages.find((img) => img.isPrimary) ??
      row.productImages[0] ??
      null;

    const payload = {
      ...row,
      imageUrl: primaryImage?.imageUrl ?? null,
    };

    res.json({
      success: true,
      message: "Product found",
      product: payload,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const rows = await db
      .select({ category: products.category })
      .from(products)
      .where(eq(products.active, true));

    const categories = [...new Set(rows.map((r) => r.category))].sort((a, b) =>
      a.localeCompare(b),
    );

    res.json({ success: true, message: "Categories found", categories });
  } catch (error) {
    next(error);
  }
}
