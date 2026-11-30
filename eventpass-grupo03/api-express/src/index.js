import express from 'express';
import cors from 'cors';
import { registrarPeticion } from './middlewares/logger.js';
import { manejadorErrores } from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import eventosRoutes from './routes/eventosRoutes.js';
import inscripcionesRoutes from './routes/inscripcionesRoutes.js';
import usuariosRoutes from './routes/usuariosRoutes.js';
import estadisticasRoutes from './routes/estadisticasRoutes.js';

const app = express();

// Middlewares globales: CORS para los 4 frontends, parser JSON y registro de peticiones.
app.use(cors());
app.use(express.json());
app.use(registrarPeticion);

// Arquitectura por capas: cada recurso delega sus rutas a src/routes/.
app.use('/auth', authRoutes);
app.use('/eventos', eventosRoutes);
app.use('/inscripciones', inscripcionesRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/estadisticas', estadisticasRoutes);

// Manejador de errores centralizado (siempre al final).
app.use(manejadorErrores);

app.listen(3000, () => console.log('API Express EventPass corriendo en http://localhost:3000'));