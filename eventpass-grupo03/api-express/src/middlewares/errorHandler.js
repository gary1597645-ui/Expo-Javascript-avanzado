// Devuelve errores no controlados como JSON con su estado HTTP correspondiente.
export const manejadorErrores = (err, req, res, next) => {
    console.error(err);
    res.status(err.status ?? 500).json({
        error: err.message ?? 'Error interno del servidor'
    });
};