import { leerDB, guardarDB } from '../data/store.js';
// Carga validadores compartidos y aplica las reglas de inscripción en este controlador.
import * as validadores from '../../../core-js/validadores.js';

// Las inscripciones rechazadas o canceladas no ocupan cupo del evento.
const ESTADOS_INACTIVOS = ['rechazada', 'cancelada'];
const ESTADOS_VALIDOS = ['pendiente', 'en_espera', 'aprobada', 'confirmada', 'rechazada', 'cancelada'];

// Permite consultar inscripciones por estudiante, evento o código.
export const listarInscripciones = async (req, res, next) => {
  try {
    const db = await leerDB();
    let lista = db.inscripciones;

    // Acepta ambos nombres de ID para mantener compatibilidad con los clientes.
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

// Aplica las reglas de negocio antes de guardar una inscripción.
export const crearInscripcion = async (req, res, next) => {
  try {
    const db = await leerDB();
    const { eventoId } = req.body;
    // Lee el ID del estudiante con cualquiera de los nombres admitidos.
    const idEstudiante = req.body.estudianteId ?? req.body.usuarioId;

    // Comprueba los campos mínimos antes de continuar.
    const errores = typeof validadores.validarInscripcion === 'function' ? validadores.validarInscripcion(req.body) : [];
    if (!eventoId || !idEstudiante) {
      errores.push('eventoId y estudianteId/usuarioId son obligatorios');
    }
    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos de inscripción inválidos', errores });
    }

    // Confirma que el evento exista antes de asignar un cupo.
    const evento = db.eventos.find((e) => String(e.id) === String(eventoId));
    if (!evento) {
      return res.status(404).json({ error: 'El evento seleccionado no existe' });
    }

    // Evita que un estudiante repita una inscripción activa al mismo evento.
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

    // Cuenta las inscripciones activas y rechaza el registro si el aforo está lleno.
    const aforoMaximo = Number(evento.capacidadMax ?? evento.capacidad ?? 0);
    const ocupados = db.inscripciones.filter(
      (i) => String(i.eventoId) === String(eventoId) && !ESTADOS_INACTIVOS.includes(i.estado)
    ).length;

    if (ocupados >= aforoMaximo) {
      return res.status(409).json({
        error: `Aforo completo: "${evento.nombre}" alcanzó su capacidad máxima de ${aforoMaximo} cupos`
      });
    }

    // Asigna un ID y un código cuando el cliente no los envía.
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

// Actualiza el estado y verifica de nuevo el aforo al aprobar.
export const cambiarEstadoInscripcion = async (req, res, next) => {
  try {
    const db = await leerDB();
    const idx = db.inscripciones.findIndex((i) => String(i.id) === String(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Inscripción no encontrada' });

    const { estado } = req.body;
    if (estado && !ESTADOS_VALIDOS.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido', errores: ['Estado inválido'] });
    }

    // Comprueba que quede espacio antes de confirmar la inscripción.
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

// Elimina la inscripción por ID y guarda el cambio en db.json.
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