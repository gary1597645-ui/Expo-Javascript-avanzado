import bcrypt from 'bcryptjs';
import { leerDB, guardarDB } from './store.js';

// toma las contraseñas en texto plano de db.json y las convierte en hashes seguros con 10 rondas de salt; 
// si no se ejecuta antes de levantar Express, bcrypt.compareSync siempre devolverá false (401 en login).
const db = await leerDB();
db.usuarios = db.usuarios.map((u) => {
    // Verifica que no tenga ya el prefijo $2a$/$2b$ para evitar volver a hashear un hash existente (lo cual invalidaría la clave original).
    if (u.password && !u.password.startsWith('$2a$') && !u.password.startsWith('$2b$')) {
        return { ...u, password: bcrypt.hashSync(u.password, 10) };
    }
    return u;
});
await guardarDB(db);
console.log('Contraseñas migradas a bcryptjs correctamente.');