import express from 'express';
import cors from 'cors';
import { registrarPeticion } from './middlewares/logger.js';
import { manejadorErrores } from './middlewares/errorHandler.js';
import { verificarToken, soloAdmin } from './middlewares/auth.js';
import * as authCtrl from './controllers/authController.js';
import * as eventosCtrl from './controllers/eventosController.js';
import * as inscCtrl from './controllers/inscripcionesController.js';
import * as usuariosCtrl from './controllers/usuariosController.js';
import * as statsCtrl from './controllers/estadisticasController.js';

const app = express();

// Habilita CORS para permitir peticiones desde los puertos 4200, 5173, 5174 y 3001.
app.use(cors());
// Parsea el cuerpo JSON de las peticiones entrantes.
app.use(express.json());
// Registra cada petición entrante en consola.
app.use(registrarPeticion);

// Ruta pública de autenticación.
app.post('/auth/login', authCtrl.login);

// Rutas del catálogo (Eventos).
app.get('/eventos', eventosCtrl.listarEventos);
app.get('/eventos/:id', eventosCtrl.obtenerEvento);
app.post('/eventos', verificarToken, soloAdmin, eventosCtrl.crearEvento);
app.put('/eventos/:id', verificarToken, soloAdmin, eventosCtrl.actualizarEvento);
app.delete('/eventos/:id', verificarToken, soloAdmin, eventosCtrl.eliminarEvento);

// Rutas de transacciones (Inscripciones).
app.get('/inscripciones', inscCtrl.listarInscripciones);
app.post('/inscripciones', verificarToken, inscCtrl.crearInscripcion);
app.patch('/inscripciones/:id', verificarToken, soloAdmin, inscCtrl.cambiarEstadoInscripcion);
app.delete('/inscripciones/:id', verificarToken, inscCtrl.eliminarInscripcion);

// Rutas de perfil y estadísticas.
app.get('/usuarios/:id', verificarToken, usuariosCtrl.obtenerUsuario);
app.get('/estadisticas', statsCtrl.obtenerEstadisticas);

// Manejador de errores centralizado (siempre al final).
app.use(manejadorErrores);

app.listen(3000, () => console.log('API Express EventPass corriendo en http://localhost:3000'));