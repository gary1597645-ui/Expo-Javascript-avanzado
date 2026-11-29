import bcrypt from 'bcryptjs';
import { leerDB } from '../data/store.js';
import { firmarToken } from '../middlewares/auth.js';

// Autentica al usuario comparando el texto plano recibido contra el hash almacenado.
export const login = async (req, res, next) => {
    try {
        const { correo, password } = req.body;
        // Valida que lleguen ambos campos antes de leer db.json; si faltan, devuelve 400 Bad Request.
        if (!correo || !password) {
            return res.status(400).json({ errores: ['Correo y contraseña requeridos'] });
        }

        const db = await leerDB();
        const usuario = db.usuarios.find(
            (u) => u.correo.toLowerCase() === correo.trim().toLowerCase()
        );

        // Responde 401 genérico tanto si el correo no existe como si la clave falla para no filtrar qué correos están registrados.
        if (!usuario || !bcrypt.compareSync(password, usuario.password)) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Genera el JWT y desestructura el objeto para excluir el hash de la contraseña antes de enviarlo al frontend.
        const token = firmarToken(usuario);
        const { password: _, ...usuarioSinPassword } = usuario;
        res.json({ token, usuario: usuarioSinPassword });
    } catch (err) {
        next(err);
    }
};