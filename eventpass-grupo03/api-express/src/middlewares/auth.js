import jwt from 'jsonwebtoken';

// Clave secreta para firmar y verificar tokens; si cambia entre la firma y la verificación, todos los tokens activos quedan invalidados al instante (401).
const SECRETO = process.env.JWT_SECRETO ?? 'eventpass-secreto-2026';

// Genera el JWT incluyendo únicamente id y rol con expiración de 2 horas; nunca se incluye el password porque el payload de un JWT es Base64 legible por cualquiera.
export const firmarToken = (usuario) =>
    jwt.sign({ id: usuario.id, rol: usuario.rol }, SECRETO, { expiresIn: '2h' });

// Middleware de autenticación: extrae "Bearer <token>" de Authorization; si se borra de una ruta protegida, cualquiera en Thunder Client podría ejecutarla sin iniciar sesión.
export const verificarToken = (req, res, next) => {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    // Si no viene el esquema Bearer o falta el token, corta la petición y responde 401 Unauthorized.
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Token requerido' });
    }
    try {
        // Valida la firma y vigencia del token; si pasó las 2h o fue alterado, salta al catch y devuelve 401.
        req.usuario = jwt.verify(token, SECRETO);
        next();
    } catch {
        res.status(401).json({ error: 'Token inválido o vencido' });
    }
};

// Middleware de autorización por rol: exige que req.usuario.rol sea 'admin'; si se elimina, un estudiante con su propio token podría crear/borrar eventos o aprobar inscripciones.
export const soloAdmin = (req, res, next) =>
    req.usuario?.rol === 'admin'
        ? next()
        : res.status(403).json({ error: 'Acceso denegado: solo administradores' });