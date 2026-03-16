import request from "supertest";
import app from "../src/app";

describe("Checkout", () => {
  const clientId = "checkout-client";

  it("should checkout cart and clear it", async () => {
    await request(app)
      .post("/api/cart")
      .send({ clientId, productId: 1, quantity: 1 });

    const res = await request(app)
      .post("/api/cart/checkout")
      .send({ clientId });

    expect(res.status).toBe(200);
    expect(res.body.message).toContain("Compra realizada");
  });
});