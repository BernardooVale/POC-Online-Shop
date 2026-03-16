import express from "express";
import productsRouter from "./routes/products.routes";
import cartRouter from "./routes/cart.routes";

const app = express();
app.use(express.json());

app.use('/api/products', productsRouter);
app.use('/api/cart', cartRouter);

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

export default app;