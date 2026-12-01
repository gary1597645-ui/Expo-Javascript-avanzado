// Importa el componente de navegación interna sin recargar toda la aplicación y la función 404 de Next.js.
import Link from 'next/link';
import { notFound } from 'next/navigation';

async function getEventoDetalle(id) {
    // Consulta en paralelo el evento por ID y todas sus inscripciones desde el servidor sin caché (SSR puro).
    const [resEv, resIns] = await Promise.all([
        fetch(`http://localhost:3000/eventos/${id}`, { cache: 'no-store' }),
        fetch(`http://localhost:3000/inscripciones?eventoId=${id}`, { cache: 'no-store' }),
    ]);

    // Si el evento no existe en el backend (404), retorna null para disparar notFound().
    if (!resEv.ok) return null;

    // Convierte las respuestas JSON y normaliza el arreglo de inscripciones para soportar api-mock y api-express.
    const evento = await resEv.json();
    const rawIns = resIns.ok ? await resIns.json() : [];
    const inscripciones = Array.isArray(rawIns) ? rawIns : (rawIns.data || []);

    // Filtra únicamente las inscripciones cuyo estado ya fue aprobado o confirmado.
    const aprobadas = inscripciones.filter((i) =>
        ['confirmada', 'aprobada'].includes(String(i.estado).toLowerCase())
    );

    // Calcula el rango de lunes a domingo de la semana actual para mostrar una etiqueta informativa de fecha.
    const fechaEvento = new Date(`${evento.fecha}T00:00:00`);
    const inicioSemana = new Date();
    inicioSemana.setHours(0, 0, 0, 0);
    inicioSemana.setDate(inicioSemana.getDate() - ((inicioSemana.getDay() + 6) % 7));
    const finSemana = new Date(inicioSemana);
    finSemana.setDate(finSemana.getDate() + 7);
    const eventoEstaSemana = fechaEvento >= inicioSemana && fechaEvento < finSemana;

    // Retorna el objeto completo con los datos del evento y el total real de inscripciones aprobadas.
    return { evento, aprobadas, eventoEstaSemana };
}

export async function generateMetadata({ params }) {
    // Obtiene el parámetro dinámico [id] de la URL y consulta el evento en el servidor para construir el SEO.
    const { id } = await params;
    const data = await getEventoDetalle(id);

    // Define el título de la pestaña si el evento no existe.
    if (!data) {
        return { title: 'Evento no encontrado | EventPass' };
    }

    // Inyecta el título y descripción dinámicos en el HTML inicial enviado por el servidor.
    return {
        title: `${data.evento.nombre} | EventPass Público`,
        description: `Detalle y aforo confirmado del evento ${data.evento.nombre} en ${data.evento.lugar}.`,
    };
}

export default async function EventoDetalleSSRPage({ params }) {
    // Resuelve el ID de la ruta dinámica y obtiene los datos frescos desde el servidor.
    const { id } = await params;
    const data = await getEventoDetalle(id);

    // Si el evento no fue encontrado, renderiza automáticamente la página personalizada not-found.js (HTTP 404).
    if (!data) notFound();

    const { evento, aprobadas, eventoEstaSemana } = data;

    return (
        <div>
            {/* Botón de retorno hacia el catálogo público SSR (/eventos). */}
            <Link href="/eventos" className="btn btn-outline-secondary btn-sm mb-3">
                ← Volver al catálogo
            </Link>

            {/* Tarjeta principal con la información del evento y el conteo actualizado de cupos confirmados. */}
            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <h2>{evento.nombre}</h2>
                    <p className="text-muted">{evento.descripcion}</p>
                    <p className="mb-1"><strong>Lugar:</strong> {evento.lugar}</p>
                    <p className="mb-1"><strong>Fecha:</strong> {evento.fecha}</p>
                    <p className="mb-0">
                        <strong>Cupos confirmados:</strong> {aprobadas.length} / {evento.capacidadMax}
                    </p>
                </div>
            </div>

            {/* Encabezado de sección y nota informativa si el evento está programado fuera de la semana en curso. */}
            <h4>Inscripciones aprobadas / confirmadas</h4>
            {!eventoEstaSemana && (
                <p className="text-muted small">
                    Nota: Este evento está programado para una fecha próxima ({evento.fecha}).
                </p>
            )}

            {/* Renderizado condicional: muestra alerta si no hay aprobados o lista cada inscripción confirmada. */}
            {aprobadas.length === 0 ? (
                <div className="alert alert-info">Aún no hay inscripciones aprobadas para este evento.</div>
            ) : (
                <ul className="list-group">
                    {aprobadas.map((ins) => (
                        <li key={ins.id} className="list-group-item d-flex justify-content-between align-items-center">
                            <span>
                                <strong>{ins.codigo}</strong> — {ins.estudianteNombre || `Estudiante #${ins.estudianteId}`}
                            </span>
                            <span className="badge bg-success">{ins.estado}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}