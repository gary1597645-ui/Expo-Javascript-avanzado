import axios from 'axios';

// Reutiliza la URL base y el tiempo máximo de espera en las peticiones; si cambia el puerto del backend, solo se actualiza aquí.
const api = axios.create({
    baseURL: 'http://localhost:3000',
    timeout: 5000,
});

// Intercepta cada petición saliente y adjunta el token JWT guardado en localStorage
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Convierte errores de red y HTTP; si se quita el manejo de 409, la demo de aforo lleno mostraría un error genérico en vez del motivo real.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const mensajeServidor = error.response?.data?.error;
        let mensaje = 'Error inesperado al conectar con el servidor.';

        if (!error.response) {
            mensaje = 'Sin conexión con el servidor API Express (puerto 3000).';
        } else if (error.response.status === 400) {
            mensaje = mensajeServidor || 'Datos inválidos en la solicitud (400).';
        } else if (error.response.status === 401) {
            mensaje = mensajeServidor || 'Sesión expirada o no autorizada. Vuelve a iniciar sesión (401).';
        } else if (error.response.status === 403) {
            mensaje = mensajeServidor || 'No tienes permisos para realizar esta acción (403).';
        } else if (error.response.status === 404) {
            mensaje = mensajeServidor || 'La inscripción solicitada no fue encontrada (404).';
        } else if (error.response.status === 409) {
            mensaje = mensajeServidor || 'Conflicto de negocio: aforo completo o inscripción duplicada (409).';
        } else if (error.response.status >= 500) {
            mensaje = 'Error interno del servidor (500).';
        }

        return Promise.reject(new Error(mensaje));
    }
);

// Obtiene las inscripciones de un estudiante específico filtrando por estudianteId (también soporta usuarioId si tu db.json usa ese campo).
export const listarInscripcionesPorEstudiante = async (estudianteId) => {
    const { data } = await api.get(`/inscripciones?estudianteId=${estudianteId}`);
    return data;
};

// Lista todas las inscripciones registradas; si se elimina, el cálculo de cupos disponibles en el frontend quedaría incompleto.
export const listarTodasInscripciones = async () => {
    const { data } = await api.get('/inscripciones');
    return data;
};

// Envía una nueva inscripción; si el evento está lleno, el interceptor response lanza el mensaje de aforo completo.
export const crearInscripcionApi = async (nuevaInscripcion) => {
    const { data } = await api.post('/inscripciones', nuevaInscripcion);
    return data;
};

// Cancela una inscripción por ID enviando el token JWT en la cabecera; si se borra, el estudiante no podrá anular sus registros.
export const cancelarInscripcionApi = async (id) => {
    await api.delete(`/inscripciones/${id}`);
};