import { leerDB, guardarDB } from '../data/store.js';
// Reutiliza validaciones de fecha y hora del core-js al revisar los datos recibidos.
import * as validadores from '../../../core-js/validadores.js';

// Devuelve los eventos y aplica los filtros incluidos en la consulta.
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

// Busca un evento por ID y responde 404 si no existe.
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

// Revisa los datos recibidos antes de guardar un evento nuevo.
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
        // Asigna un ID consecutivo para identificar el nuevo evento.
        const nuevoId = db.eventos.length > 0 ? Math.max(...db.eventos.map((e) => Number(e.id))) + 1 : 1;
        const nuevoEvento = { ...req.body, id: nuevoId };

        db.eventos.push(nuevoEvento);
        await guardarDB(db);
        // Devuelve el evento creado con el estado HTTP 201.
        res.status(201).json(nuevoEvento);
    } catch (err) {
        next(err);
    }
};

// Actualiza los datos y conserva el ID original del evento.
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

// Elimina el evento y persiste el cambio en db.json.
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