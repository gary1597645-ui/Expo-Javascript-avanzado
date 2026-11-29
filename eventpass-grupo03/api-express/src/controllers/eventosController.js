import { leerDB, guardarDB } from '../data/store.js';
// Reutiliza la lógica de validación de la Unidad 1 (core-js) para mantener las mismas reglas en navegador y servidor.
import * as validadores from '../../../core-js/validadores.js';

// Lista eventos aplicando filtros opcionales por query params igual que hacía json-server; soporta "lugar" (de tu db.json) y "sede".
export const listarEventos = async (req, res, next) => {
    try {
        const db = await leerDB();
        let lista = db.eventos;

        const { sede, lugar, categoria, q } = req.query;
        const filtroUbicacion = lugar ?? sede;
        if (filtroUbicacion) {
            lista = lista.filter((e) => (e.lugar ?? e.sede)?.toLowerCase() === filtroUbicacion.toLowerCase());
        }
        if (categoria) {
            lista = lista.filter((e) => e.categoria?.toLowerCase() === categoria.toLowerCase());
        }
        if (q) {
            const term = q.toLowerCase();
            lista = lista.filter(
                (e) =>
                    e.nombre?.toLowerCase().includes(term) ||
                    e.descripcion?.toLowerCase().includes(term) ||
                    (e.lugar ?? e.sede)?.toLowerCase().includes(term)
            );
        }

        res.json(lista);
    } catch (err) {
        next(err);
    }
};

// Busca un evento puntual por ID; si no existe devuelve 404 para activar notFound() en Next.js.
export const obtenerEvento = async (req, res, next) => {
    try {
        const db = await leerDB();
        const evento = db.eventos.find((e) => String(e.id) === String(req.params.id));
        if (!evento) return res.status(404).json({ error: 'Evento no encontrado' });
        res.json(evento);
    } catch (err) {
        next(err);
    }
};

// Crea un evento nuevo tras validar con core-js usando capacidadMax (o capacidad); si falla devuelve 400 con el arreglo de errores.
export const crearEvento = async (req, res, next) => {
    try {
        const errores = typeof validadores.validarEvento === 'function' ? validadores.validarEvento(req.body) : [];
        const aforo = Number(req.body.capacidadMax ?? req.body.capacidad);
        if (!req.body.nombre || !aforo || aforo < 1) {
            errores.push('Nombre obligatorio y capacidadMax mayor a 0');
        }
        if (req.body.fecha && typeof validadores.esFecha === 'function' && !validadores.esFecha(req.body.fecha)) {
            errores.push('Formato de fecha inválido (AAAA-MM-DD)');
        }
        if (req.body.horaInicio && typeof validadores.esHora === 'function' && !validadores.esHora(req.body.horaInicio)) {
            errores.push('Formato de hora inválido (HH:mm)');
        }
        if (errores.length > 0) {
            return res.status(400).json({ error: 'Datos de evento inválidos', errores });
        }

        const db = await leerDB();
        // Calcula un ID numérico correlativo.
        const nuevoId = db.eventos.length > 0 ? Math.max(...db.eventos.map((e) => Number(e.id))) + 1 : 1;
        const nuevoEvento = { ...req.body, id: nuevoId };

        db.eventos.push(nuevoEvento);
        await guardarDB(db);
        // Responde 201 Created según el estándar REST.
        res.status(201).json(nuevoEvento);
    } catch (err) {
        next(err);
    }
};

// Actualiza un evento existente conservando su id original para evitar que el cuerpo de la petición sobrescriba la clave primaria.
export const actualizarEvento = async (req, res, next) => {
    try {
        const db = await leerDB();
        const idx = db.eventos.findIndex((e) => String(e.id) === String(req.params.id));
        if (idx === -1) return res.status(404).json({ error: 'Evento no encontrado' });

        const errores = typeof validadores.validarEvento === 'function' ? validadores.validarEvento(req.body) : [];
        if (errores.length > 0) {
            return res.status(400).json({ error: 'Datos inválidos', errores });
        }

        db.eventos[idx] = { ...db.eventos[idx], ...req.body, id: db.eventos[idx].id };
        await guardarDB(db);
        res.json(db.eventos[idx]);
    } catch (err) {
        next(err);
    }
};

// Elimina un evento por índice con splice y persiste el cambio; si no existe devuelve 404.
export const eliminarEvento = async (req, res, next) => {
    try {
        const db = await leerDB();
        const idx = db.eventos.findIndex((e) => String(e.id) === String(req.params.id));
        if (idx === -1) return res.status(404).json({ error: 'Evento no encontrado' });

        db.eventos.splice(idx, 1);
        await guardarDB(db);
        res.json({ mensaje: 'Evento eliminado' });
    } catch (err) {
        next(err);
    }
};