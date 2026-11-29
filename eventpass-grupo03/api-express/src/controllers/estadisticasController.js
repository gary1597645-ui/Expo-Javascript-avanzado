import { leerDB } from '../data/store.js';
import * as estadisticasCore from '../../../core-js/estadisticas.js';

// Calcula los totales por estado, ocupación por evento y sedes únicas reutilizando core-js/estadisticas.js
export const obtenerEstadisticas = async (req, res, next) => {
    try {
        const db = await leerDB();
        res.json({
            totalEventos: db.eventos.length,
            totalInscripciones: db.inscripciones.length,
            porEstado: estadisticasCore.contarPorEstado
                ? estadisticasCore.contarPorEstado(db.inscripciones)
                : db.inscripciones.reduce((acc, i) => {
                    acc[i.estado] = (acc[i.estado] || 0) + 1;
                    return acc;
                }, {}),
            ocupacionPorEvento: estadisticasCore.ocupacionPorEvento
                ? Object.fromEntries(estadisticasCore.ocupacionPorEvento(db.inscripciones, db.eventos))
                : {},
            sedesUnicas: estadisticasCore.obtenerSedesUnicas
                ? [...estadisticasCore.obtenerSedesUnicas(db.eventos)]
                : [...new Set(db.eventos.map((e) => e.sede))]
        });
    } catch (err) {
        next(err);
    }
};