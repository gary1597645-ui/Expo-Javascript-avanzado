import { Router } from 'express';
import * as statsCtrl from '../controllers/estadisticasController.js';

const router = Router();

// Calcula los totales de eventos e inscripciones reutilizando core-js/estadisticas.js.
router.get('/', statsCtrl.obtenerEstadisticas);

export default router;