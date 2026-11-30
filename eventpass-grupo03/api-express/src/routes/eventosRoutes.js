import { Router } from 'express';
import { verificarToken, soloAdmin } from '../middlewares/auth.js';
import * as eventosCtrl from '../controllers/eventosController.js';

const router = Router();

// Consultas públicas del catálogo (consumidas por React, Vue y Next.js).
router.get('/', eventosCtrl.listarEventos);
router.get('/:id', eventosCtrl.obtenerEvento);

// Operaciones de escritura restringidas exclusivamente a administradores autenticados.
router.post('/', verificarToken, soloAdmin, eventosCtrl.crearEvento);
router.put('/:id', verificarToken, soloAdmin, eventosCtrl.actualizarEvento);
router.delete('/:id', verificarToken, soloAdmin, eventosCtrl.eliminarEvento);

export default router;