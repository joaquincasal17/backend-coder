import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const rootDir = path.resolve(__dirname, '../../');
export const dataDir = path.join(rootDir, 'data');

export async function ensureDataFiles() {
  await fs.mkdir(dataDir, { recursive: true });
  const files = [
    path.join(dataDir, 'products.json'),
    path.join(dataDir, 'carts.json')
  ];
  for (const f of files) {
    try {
      await fs.access(f);
    } catch {
      await fs.writeFile(f, '[]', 'utf8');
    }
  }
}

export async function readJSON(filePath) {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw || '[]');
}

export async function writeJSON(filePath, data) {
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, json, 'utf8');
}
