//centralizador de errores, si se borra un parámetro, los errores no controlados devuelven HTML en vez de JSON.
export const manejadorErrores = (err, req, res, next) => {
    console.error(err);
    res.status(err.status ?? 500).json({
        error: err.message ?? 'Error interno del servidor'
    });
};