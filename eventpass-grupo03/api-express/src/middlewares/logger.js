// Registra en consola el método HTTP, ruta y la latencia en ms al terminar la respuesta; si no se llama a next() las peticiones quedan colgadas infinitamente 
export const registrarPeticion = (req, res, next) => {
    const inicio = Date.now();
    // Escucha el evento 'finish' de la respuesta para conocer el statusCode real asignado por el controlador.
    res.on('finish', () => {
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`);
    });
    next();
};