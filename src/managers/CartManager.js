import path from 'path';
import { dataDir, readJSON, writeJSON } from '../utils/file.js';

export default class CartManager {
  constructor(filename = 'carts.json') {
    this.file = path.join(dataDir, filename);
  }

  async getAll() {
    return await readJSON(this.file);
  }

  async getById(id) {
    const items = await this.getAll();
    return items.find(c => String(c.id) === String(id)) || null;
  }

  async _nextId() {
    const items = await this.getAll();
    if (items.length === 0) return 1;
    const maxId = items.reduce((m, c) => Math.max(m, Number(c.id)), 0);
    return maxId + 1;
  }

  async createCart() {
    const items = await this.getAll();
    const cart = { id: await this._nextId(), products: [] };
    items.push(cart);
    await writeJSON(this.file, items);
    return cart;
  }

  async listProducts(cartId) {
    const cart = await this.getById(cartId);
    return cart ? cart.products : null;
  }

  async addProduct(cartId, productId) {
    const items = await this.getAll();
    const idx = items.findIndex(c => String(c.id) === String(cartId));
    if (idx === -1) return null;

    const cart = items[idx];
    const found = cart.products.find(p => String(p.product) === String(productId));
    if (found) {
      found.quantity += 1;
    } else {
      cart.products.push({ product: String(productId), quantity: 1 });
    }

    items[idx] = cart;
    await writeJSON(this.file, items);
    return cart;
  }
}
