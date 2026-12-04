import axios from 'axios';

// Centraliza la URL base y el tiempo de espera para las llamadas a la API.
const api = axios.create({
    baseURL: 'http://localhost:3000',
    timeout: 5000,
});

// Adjunta el JWT a las solicitudes autenticadas sin repetir el encabezado en cada llamada.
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

// Convierte los errores HTTP en mensajes que la interfaz puede mostrar al usuario.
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

// Pide a la API las inscripciones asociadas al ID del estudiante.
export const listarInscripcionesPorEstudiante = async (estudianteId) => {
    const { data } = await api.get(`/inscripciones?estudianteId=${estudianteId}`);
    return data;
};

// Consulta todas las inscripciones para calcular la disponibilidad de los eventos.
export const listarTodasInscripciones = async () => {
    const { data } = await api.get('/inscripciones');
    return data;
};

// Envía a la API los datos de una nueva inscripción.
export const crearInscripcionApi = async (nuevaInscripcion) => {
    const { data } = await api.post('/inscripciones', nuevaInscripcion);
    return data;
};

// Solicita cancelar la inscripción indicada; el interceptor agrega el JWT.
export const cancelarInscripcionApi = async (id) => {
    await api.delete(`/inscripciones/${id}`);
};