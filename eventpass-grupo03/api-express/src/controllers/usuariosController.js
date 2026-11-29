import { leerDB } from '../data/store.js';

// Busca un usuario por ID en db.json y devuelve sus datos omitiendo el hash de 
// contraseña; si se borra la desestructuración de password, se filtraría el hash bcryptjs en la respuesta JSON.
export const obtenerUsuario = async (req, res, next) => {
    try {
        const db = await leerDB();
        const usuario = db.usuarios.find((u) => String(u.id) === String(req.params.id));
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

        const { password: _, ...sinPass } = usuario;
        res.json(sinPass);
    } catch (err) {
        next(err);
    }
};