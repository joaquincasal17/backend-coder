import path from 'path';
import { dataDir, readJSON, writeJSON } from '../utils/file.js';

export default class ProductManager {
  constructor(filename = 'products.json') {
    this.file = path.join(dataDir, filename);
  }

  async getAll() {
    return await readJSON(this.file);
  }

  async getById(id) {
    const items = await this.getAll();
    return items.find(p => String(p.id) === String(id)) || null;
  }

  async _nextId() {
    const items = await this.getAll();
    if (items.length === 0) return 1;
    const maxId = items.reduce((m, p) => Math.max(m, Number(p.id)), 0);
    return maxId + 1;
  }

  _validate(data, { partial = false } = {}) {
    const required = ['title', 'description', 'code', 'price', 'stock', 'category'];
    if (!partial) {
      for (const k of required) {
        if (data[k] === undefined || data[k] === null || data[k] === '') {
          throw new Error(`Campo requerido faltante: ${k}`);
        }
      }
    }
  }

  async create(payload) {
    this._validate(payload);
    const items = await this.getAll();

    const newItem = {
      id: await this._nextId(),
      title: String(payload.title),
      description: String(payload.description),
      code: String(payload.code),
      price: Number(payload.price),
      status: payload.status === undefined ? true : Boolean(payload.status),
      stock: Number(payload.stock),
      category: String(payload.category),
      thumbnails: Array.isArray(payload.thumbnails) ? payload.thumbnails.map(String) : []
    };

    items.push(newItem);
    await writeJSON(this.file, items);
    return newItem;
  }

  async update(id, payload) {
    const items = await this.getAll();
    const idx = items.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return null;

    const { id: _omit, ...rest } = payload || {};
    this._validate(rest, { partial: true });

    const updated = { ...items[idx], ...rest };
    items[idx] = updated;
    await writeJSON(this.file, items);
    return updated;
  }

  async delete(id) {
    const items = await this.getAll();
    const idx = items.findIndex(p => String(p.id) === String(id));
    if (idx === -1) return false;
    items.splice(idx, 1);
    await writeJSON(this.file, items);
    return true;
  }
}
