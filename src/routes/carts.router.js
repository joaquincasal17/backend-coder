import { Router } from 'express';
import CartManager from '../managers/CartManager.js';
import ProductManager from '../managers/ProductManager.js';

const router = Router();
const carts = new CartManager();
const products = new ProductManager();

router.post('/', async (req, res) => {
  try {
    const cart = await carts.createCart();
    res.status(201).json(cart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:cid', async (req, res) => {
  try {
    const list = await carts.listProducts(req.params.cid);
    if (!list) return res.status(404).json({ error: 'Carrito no encontrado' });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:cid/product/:pid', async (req, res) => {
  try {
    const prod = await products.getById(req.params.pid);
    if (!prod) return res.status(404).json({ error: 'Producto no existe' });

    const cart = await carts.addProduct(req.params.cid, req.params.pid);
    if (!cart) return res.status(404).json({ error: 'Carrito no encontrado' });
    res.status(201).json(cart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
