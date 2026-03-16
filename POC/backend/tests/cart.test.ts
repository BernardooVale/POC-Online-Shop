import request from "supertest";
import app from "../src/app";

describe("Cart API", () => {
  const clientId = "test-client";

  it("should add item to cart", async () => {
    const res = await request(app)
      .post("/api/cart")
      .send({ clientId, productId: 1, quantity: 2 });

    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(1);
  });

  it("should update item quantity", async () => {
    const res = await request(app)
      .patch("/api/cart/1")
      .send({ clientId, quantity: 5 });

    expect(res.status).toBe(200);
    expect(res.body.items[0].quantity).toBe(5);
  });

  it("should remove item from cart", async () => {
    const res = await request(app)
      .delete("/api/cart/1")
      .send({ clientId });

    expect(res.status).toBe(200);
  });
});