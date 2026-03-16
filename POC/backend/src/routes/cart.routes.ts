import { Router } from "express";
import db from "../bd/bd";
import { Product } from "../repositories/products.repository";

type CartItem = { productId: number; quantity: number };
type Cart = { clientId: string; items: CartItem[] };

// Os dados dos carrinhos nao sao armazenados de forma definitiva apenas para demonstracao
const carts: Record<string, Cart> = {};

const router = Router();

// Funcao para facilitar implementacao do front e manter precos sempre atualizados
function enrichCart(cart: Cart){
    const getProductStmt = db.prepare("SELECT * FROM products WHERE id = ?");

    return {
        clientId: cart.clientId,
        items: cart.items.map(item => {
            const product = getProductStmt.get(item.productId) as Product | undefined;
            return {
                productId: item.productId,
                name: product?.name || "Produto não encontrado",
                price: product?.price || 0,
                quantity: item.quantity,
                subtotal: (product?.price || 0) * item.quantity
            };
        })
    };
}

/**
 * POST /cart
 * Body: { clientId: string, productId: number, quantity: number }
 */

router.post("/", (req, res) => {
    const { clientId, productId, quantity } = req.body;

    if (!clientId || !productId || quantity === undefined) {
    return res.status(400).json({ error: "clientId, productId and quantity required" });
    }

    if (quantity < 1 || quantity > 10) {
    return res.status(400).json({ error: "Quantity must be between 1 and 10" });
    }

    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!product) {
    return res.status(404).json({ error: "Product not found", productId });
    }

    if (!carts[clientId]) {
    carts[clientId] = { clientId, items: [] };
    }

    const existing = carts[clientId].items.find(i => i.productId === productId);
    if (existing) {
    existing.quantity = quantity;
    } else {
    carts[clientId].items.push({ productId, quantity });
    }

    res.json(enrichCart(carts[clientId]));
});

/**
 * GET /cart?clientId=xxx
 * Retorna o carrinho do cliente
 */

router.get("/", (req, res) => {
    const clientId = req.query.clientId;

    if (!clientId || typeof clientId != "string") return res.status(400).json({ error: "clientId required" });

    const cart = carts[clientId] || { clientId, items: [] };

    res.json(enrichCart(cart));
});

/**
 * PATCH /cart/:productId
 * Body: { clientId: string, quantity: number }
 * Atualiza a quantidade de um item
 */

router.patch("/:productId", (req, res) => {
    const productId = Number(req.params.productId);
    const { clientId, quantity } = req.body;

    if (!clientId || quantity === undefined) {
        return res.status(400).json({ error: "clientId and quantity required" });
    }

    if (!carts[clientId]) return res.status(404).json({ error: "Cart not found" });

    const item = carts[clientId].items.find(i => i.productId === productId);
    if (!item) return res.status(404).json({ error: "Product not in cart" });

    if (quantity < 1 || quantity > 10) {
    return res.status(400).json({ error: "Quantity must be between 1 and 10" });
    }

    item.quantity = quantity;
    res.json(enrichCart(carts[clientId]));
});

/**
 * DELETE /cart/:productId
 * Body: { clientId: string }
 * Remove um item do carrinho
 */

router.delete("/:productId", (req, res) => {

    const productId = Number(req.params.productId);
    const { clientId } = req.body

    if (!clientId || typeof clientId !== "string") return res.status(400).json({ error: "clientId required" });
    if (!carts[clientId]) return res.status(404).json({ error: "Cart not found" });

    carts[clientId].items = carts[clientId].items.filter(i => i.productId !== productId);

    if (carts[clientId].items.length === 0) {
        delete carts[clientId];
        return res.json({ message: "Carrinho vazio" });
    }

    res.json(enrichCart(carts[clientId]));
});

/**
 * DELETE /cart
 * Body: { clientId: string }
 * Remove todos os itens do carrinho
 */

router.delete("/", (req, res) => {
    const { clientId } = req.body;

    if (!clientId || typeof clientId !== "string") return res.status(400).json({ error: "clientId required" });
    if (!carts[clientId]) return res.status(404).json({ error: "Cart not found" });

    delete carts[clientId];
    res.json({ message: "Carrinho vazio" });
});

/**
 * POST /checkout
 * Body: { clientId: string }
 * Simula a compra dos items no carrinho e remove os mesmos
 */

router.post("/checkout", (req, res) => {
    const { clientId } = req.body;

    if (!clientId || typeof clientId !== "string") return res.status(400).json({ error: "clientId required" });

    const cart = carts[clientId];
    if (!cart || cart.items.length === 0) return res.status(400).json({ error: "Cart is empty or not found" });

    delete carts[clientId];

    res.json({ message: `Compra realizada com sucesso para o cliente ${clientId}`,
                cart: enrichCart(cart)
    });
});

export default router;