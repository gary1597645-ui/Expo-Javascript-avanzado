import jwt from 'jsonwebtoken';

// Usa la misma clave para firmar el JWT y verificar que no haya sido alterado.
const SECRETO = process.env.JWT_SECRETO ?? 'eventpass-secreto-2026';

// El token incluye el ID y el rol del usuario, y expira en dos horas.
export const firmarToken = (usuario) =>
    jwt.sign({ id: usuario.id, rol: usuario.rol }, SECRETO, { expiresIn: '2h' });

// Lee el JWT del encabezado Authorization y valida su firma y vigencia.
export const verificarToken = (req, res, next) => {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    // Responde 401 si falta el token o no usa el esquema Bearer.
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Token requerido' });
    }
    try {
        // Rechaza con 401 los tokens inválidos o vencidos.
        req.usuario = jwt.verify(token, SECRETO);
        next();
    } catch {
        res.status(401).json({ error: 'Token inválido o vencido' });
    }
};

// Comprueba el rol antes de permitir operaciones de administración.
export const soloAdmin = (req, res, next) =>
    req.usuario?.rol === 'admin'
        ? next()
        : res.status(403).json({ error: 'Acceso denegado: solo administradores' });