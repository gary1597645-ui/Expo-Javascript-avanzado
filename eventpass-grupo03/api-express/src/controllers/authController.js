import bcrypt from 'bcryptjs';
import { leerDB } from '../data/store.js';
import { firmarToken } from '../middlewares/auth.js';

// Busca al usuario, compara su contraseña con bcrypt y genera un JWT.
export const login = async (req, res, next) => {
    try {
        const { correo, password } = req.body;
        // Comprueba que se hayan enviado correo y contraseña.
        if (!correo || !password) {
            return res.status(400).json({ errores: ['Correo y contraseña requeridos'] });
        }

        const db = await leerDB();
        const usuario = db.usuarios.find(
            (u) => u.correo.toLowerCase() === correo.trim().toLowerCase()
        );

        // Usa un mensaje genérico para no revelar qué credencial falló.
        if (!usuario || !bcrypt.compareSync(password, usuario.password)) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Devuelve el token y los datos del usuario, sin incluir su hash.
        const token = firmarToken(usuario);
        const { password: _, ...usuarioSinPassword } = usuario;
        res.json({ token, usuario: usuarioSinPassword });
    } catch (err) {
        next(err);
    }
};