import { Request, Response } from "express";
import { findProducts } from "../repositories/products.repository";

export function getProducts(req: Request, res: Response) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    const cursor = req.query.cursor
      ? Number(req.query.cursor)
      : undefined;
    const q =
      typeof req.query.q === "string" && req.query.q.trim() !== ""
        ? req.query.q.trim()
        : undefined;

    const products = findProducts({ limit, cursor, q });

    let nextCursor: number | null = null;
    let items = products;

    if (products.length > limit) {
      const last = products.pop();
      nextCursor = last!.id;
      items = products;
    }

    res.json({
      items,
      nextCursor,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
}