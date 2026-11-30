import { Router } from 'express';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';
import * as inscCtrl from '../controllers/inscripcionesController.js';

const router = Router();

// Consulta pública por código, eventoId o estudianteId.
router.get('/', inscCtrl.listarInscripciones);

// Crear o cancelar una inscripción requiere usuario autenticado con JWT.
router.post('/', verificarToken, inscCtrl.crearInscripcion);
router.delete('/:id', verificarToken, inscCtrl.eliminarInscripcion);

// Aprobar o rechazar solicitudes requiere rol de administrador.
router.patch('/:id', verificarToken, soloAdmin, inscCtrl.cambiarEstadoInscripcion);

export default router;