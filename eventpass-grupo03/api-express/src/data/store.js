import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// usa una ruta relativa simple ('./db.json'), fallará al ejecutar node desde la carpeta raíz del monorepo.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'db.json');

// Lee db.json desde el disco y lo parsea a objeto JS; si db.json no existe lanzará el errores (500).
export async function leerDB() {
    const contenido = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(contenido);
}

// Sobrescribe db.json formateado con 2 espacios (null, 2); si se borra esta los cambios solo vivirán en memoria y se perderán al recargar la página.
export async function guardarDB(data) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}