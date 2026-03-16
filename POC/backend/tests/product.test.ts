import request from "supertest";
import app from "../src/app";

describe("GET /api/products", () => {
    it("should return a list of products", async () => {
    const response = await request(app).get("/api/products");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.items.length).toBeGreaterThan(0);

    const product = response.body.items[0];
    expect(product).toHaveProperty("id");
    expect(product).toHaveProperty("name");
    expect(product).toHaveProperty("price");
    });

    it("should support pagination", async () => {
        const response = await request(app).get("/api/products?limit=10");

        expect(response.status).toBe(200);
        expect(response.body.items.length).toBe(10);
        expect(response.body).toHaveProperty("nextCursor");
    });
});