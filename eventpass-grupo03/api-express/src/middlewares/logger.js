// Mide la duración y registra método, ruta y estado de cada petición.
export const registrarPeticion = (req, res, next) => {
    const inicio = Date.now();
    // Al terminar la respuesta, registra el estado HTTP que asignó Express.
    res.on('finish', () => {
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`);
    });
    next();
};