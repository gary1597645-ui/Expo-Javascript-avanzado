import { leerDB, guardarDB } from '../data/store.js';
// Reutiliza los validadores de core-js importando todo el módulo para evitar errores si los nombres de funciones difieren.
import * as validadores from '../../../core-js/validadores.js';

// Estados reales de EventPass en db.json; los inactivos no ocupan cupo en el aforo del evento.
const ESTADOS_INACTIVOS = ['rechazada', 'cancelada'];
const ESTADOS_VALIDOS = ['pendiente', 'en_espera', 'aprobada', 'confirmada', 'rechazada', 'cancelada'];

// Filtra inscripciones por estudianteId/usuarioId (React), eventoId (Vue/Next) o codigo (Next consulta pública); 
// si se borra el filtro por codigo, la búsqueda pública en Next.js devolvería todas las inscripciones en lugar de una sola.
export const listarInscripciones = async (req, res, next) => {
  try {
    const db = await leerDB();
    let lista = db.inscripciones;

    // Acepta tanto ?estudianteId= (usado por tu inscripcionesAxios.js) como ?usuarioId= (contrato general).
    const idEstudianteQuery = req.query.estudianteId ?? req.query.usuarioId;
    if (idEstudianteQuery) {
      lista = lista.filter(
        (i) => String(i.estudianteId ?? i.usuarioId) === String(idEstudianteQuery)
      );
    }

    if (req.query.eventoId) {
      lista = lista.filter((i) => String(i.eventoId) === String(req.query.eventoId));
    }

    if (req.query.codigo) {
      lista = lista.filter((i) => i.codigo?.toUpperCase() === req.query.codigo.toUpperCase());
    }

    res.json(lista);
  } catch (err) {
    next(err);
  }
};

// Registra una nueva inscripción aplicando las validaciones de formato, existencia y reglas de negocio de EventPass.
export const crearInscripcion = async (req, res, next) => {
  try {
    const db = await leerDB();
    const { eventoId } = req.body;
    // Normaliza el ID del estudiante sin importar si React envía estudianteId o usuarioId; si no se hace esto, fallaría con 400 aunque el usuario esté logueado.
    const idEstudiante = req.body.estudianteId ?? req.body.usuarioId;

    // 1. Validación de estructura y campos requeridos (400 Bad Request).
    const errores = typeof validadores.validarInscripcion === 'function' ? validadores.validarInscripcion(req.body) : [];
    if (!eventoId || !idEstudiante) {
      errores.push('eventoId y estudianteId/usuarioId son obligatorios');
    }
    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos de inscripción inválidos', errores });
    }

    // 2. Verifica que el evento exista en el catálogo; si alguien envía un ID falso, responde 404.
    const evento = db.eventos.find((e) => String(e.id) === String(eventoId));
    if (!evento) {
      return res.status(404).json({ error: 'El evento seleccionado no existe' });
    }

    // 3a. Regla de negocio: impide que un estudiante se inscriba dos veces al mismo evento.
    const yaInscrito = db.inscripciones.some(
      (i) =>
        String(i.eventoId) === String(eventoId) &&
        String(i.estudianteId ?? i.usuarioId) === String(idEstudiante) &&
        !ESTADOS_INACTIVOS.includes(i.estado)
    );
    if (yaInscrito) {
      return res.status(409).json({
        error: 'El estudiante ya cuenta con una inscripción activa en este evento'
      });
    }

    // 3b. Cuenta inscritos activos contra capacidadMax y bloquea con 409 si alcanza el aforo; si se borra este bloque, 
    // el sistema permitiría sobreventa de cupos.
    const aforoMaximo = Number(evento.capacidadMax ?? evento.capacidad ?? 0);
    const ocupados = db.inscripciones.filter(
      (i) => String(i.eventoId) === String(eventoId) && !ESTADOS_INACTIVOS.includes(i.estado)
    ).length;

    if (ocupados >= aforoMaximo) {
      return res.status(409).json({
        error: `Aforo completo: "${evento.nombre}" alcanzó su capacidad máxima de ${aforoMaximo} cupos`
      });
    }

    // 4. Genera el ID y código correlativo con padStart si el cliente no lo envió; sin estas líneas daría ReferenceError al crear.
    const nuevoId =
      db.inscripciones.length > 0
        ? Math.max(...db.inscripciones.map((i) => Number(i.id))) + 1
        : 1;
    const codigo = req.body.codigo || `INS-${String(nuevoId).padStart(4, '0')}`;

    const nuevaInscripcion = {
      ...req.body,
      id: nuevoId,
      estudianteId: idEstudiante,
      usuarioId: idEstudiante,
      codigo,
      estado: req.body.estado ?? 'pendiente',
      creadoEn: new Date().toISOString()
    };

    db.inscripciones.push(nuevaInscripcion);
    await guardarDB(db);
    res.status(201).json(nuevaInscripcion);
  } catch (err) {
    next(err);
  }
};

// Permite al administrador aprobar o rechazar una inscripción, volviendo a comprobar el aforo antes de aprobar para evitar sobrepasar la capacidad.
export const cambiarEstadoInscripcion = async (req, res, next) => {
  try {
    const db = await leerDB();
    const idx = db.inscripciones.findIndex((i) => String(i.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Inscripción no encontrada' });

    const { estado } = req.body;
    if (estado && !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido', errores: ['Estado inválido'] });
    }

    // Comprueba que las aprobadas/confirmadas actuales no hayan llenado capacidadMax antes de aprobar una nueva solicitud.
    if (estado === 'aprobada' || estado === 'confirmada') {
      const inscripcion = db.inscripciones[idx];
      const evento = db.eventos.find((e) => String(e.id) === String(inscripcion.eventoId));
      const aforoMaximo = Number(evento?.capacidadMax ?? evento?.capacidad ?? 0);
      const aprobadas = db.inscripciones.filter(
        (i) =>
          String(i.eventoId) === String(inscripcion.eventoId) &&
          (i.estado === 'aprobada' || i.estado === 'confirmada') &&
          i.id !== inscripcion.id
      ).length;

      if (evento && aprobadas >= aforoMaximo) {
        return res.status(409).json({ error: 'No se puede aprobar: aforo del evento cubierto' });
      }
    }

    db.inscripciones[idx] = { ...db.inscripciones[idx], ...req.body };
    await guardarDB(db);
    res.json(db.inscripciones[idx]);
  } catch (err) {
    next(err);
  }
};

// Cancela/elimina una inscripción de db.json; si el ID no existe devuelve 404.
export const eliminarInscripcion = async (req, res, next) => {
  try {
    const db = await leerDB();
    const idx = db.inscripciones.findIndex((i) => String(i.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Inscripción no encontrada' });

    db.inscripciones.splice(idx, 1);
    await guardarDB(db);
    res.json({ mensaje: 'Inscripción cancelada' });
  } catch (err) {
    next(err);
  }
};