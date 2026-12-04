import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Ubica db.json junto a este módulo para encontrarlo desde cualquier carpeta.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

// Lee el archivo y convierte su contenido JSON en un objeto de JavaScript.
export async function leerDB() {
    const contenido = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(contenido);
}

// Escribe los cambios en db.json para conservarlos al reiniciar la API.
export async function guardarDB(data) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}