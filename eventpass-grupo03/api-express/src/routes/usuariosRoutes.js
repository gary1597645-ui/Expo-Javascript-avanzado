import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import * as usuariosCtrl from '../controllers/usuariosController.js';

const router = Router();

// Consulta del perfil de usuario protegida por token JWT.
router.get('/:id', verificarToken, usuariosCtrl.obtenerUsuario);

export default router;