<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import GrillaDisponibilidad from './components/GrillaDisponibilidad.vue';
import { construirGrillaDisponibilidad, obtenerLugaresUnicos } from './core/estadisticas.js';

const eventos = ref([]);
const inscripciones = ref([]);
const lugarSeleccionado = ref('');
const fechaSeleccionada = ref(new Date().toISOString().slice(0, 10));
const celdaActiva = ref(null);
const cargando = ref(true);
const error = ref('');
const ultimaActualizacion = ref('');
let intervalo = null;

const cargarDatos = async () => {
  try {
    error.value = '';
    // Consulta eventos e inscripciones en paralelo desde el API REST.
    const [resEv, resIns] = await Promise.all([
      fetch('http://localhost:3000/eventos'),
      fetch('http://localhost:3000/inscripciones'),
    ]);
    if (!resEv.ok || !resIns.ok) throw new Error('Error al consultar el API REST');

    eventos.value = await resEv.json();
    inscripciones.value = await resIns.json();
    const fechas = [...new Set(eventos.value.map((evento) => evento.fecha))].sort();
    if (!fechas.includes(fechaSeleccionada.value)) {
      const hoy = new Date().toISOString().slice(0, 10);
      fechaSeleccionada.value = fechas.find((fecha) => fecha >= hoy) || fechas[0] || hoy;
    }
    ultimaActualizacion.value = new Date().toLocaleTimeString();
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
};

onMounted(() => {
  cargarDatos();
  // Refresca la disponibilidad cada 30 segundos mientras la vista está activa.
  intervalo = setInterval(cargarDatos, 30000);
});

onUnmounted(() => {
  // Detiene el refresco al salir de la vista.
  if (intervalo) clearInterval(intervalo);
});

const lugares = computed(() => obtenerLugaresUnicos(eventos.value));
const fechasDisponibles = computed(() =>
  [...new Set(eventos.value.map((evento) => evento.fecha))].sort()
);

const eventosFiltrados = computed(() =>
  eventos.value.filter((evento) =>
    evento.fecha === fechaSeleccionada.value &&
    (!lugarSeleccionado.value || evento.lugar === lugarSeleccionado.value)
  )
);

const grilla = computed(() =>
  // Usa la lógica compartida de core-js para calcular las celdas disponibles.
  construirGrillaDisponibilidad(eventosFiltrados.value, inscripciones.value, 7, 22)
);
</script>

<template>
  <div class="ep-shell">
    <header class="ep-topbar">
      <a class="ep-brand" href="/" aria-label="EventPass, inicio">
        <img class="ep-brand-mark" src="/eventpass-mark.svg" alt="" aria-hidden="true">
        <span class="ep-brand-copy">
          <strong>EventPass</strong>
          <small>Kiosko del campus</small>
        </span>
      </a>
      <span class="ep-live-indicator"><i></i> Disponibilidad en vivo</span>
    </header>

    <main class="ep-dashboard">
      <section class="ep-page-heading">
        <div>
          <span class="ep-eyebrow">Agenda del campus</span>
          <h1>Disponibilidad de eventos</h1>
          <p>Consulta los horarios y el aforo antes de elegir una actividad.</p>
        </div>
        <div class="ep-refresh">
          <span>Actualización automática cada 30 s</span>
          <strong>Última consulta: {{ ultimaActualizacion || 'cargando' }}</strong>
        </div>
      </section>

      <section class="ep-filter-panel">
        <div class="ep-filter-field">
          <label for="fecha-eventos" class="form-label">Fecha</label>
          <!-- v-model mantiene los filtros sincronizados con el estado de Vue. -->
          <select id="fecha-eventos" v-model="fechaSeleccionada" class="form-select">
            <option v-for="fecha in fechasDisponibles" :key="fecha" :value="fecha">{{ fecha }}</option>
          </select>
        </div>
        <div class="ep-filter-field">
          <label for="lugar-eventos" class="form-label">Lugar</label>
          <select id="lugar-eventos" v-model="lugarSeleccionado" class="form-select">
            <option value="">Todos los lugares</option>
            <option v-for="lugar in lugares" :key="lugar" :value="lugar">
              {{ lugar }}
            </option>
          </select>
        </div>
      </section>

    <div v-if="cargando" class="alert alert-info">Cargando disponibilidad del campus...</div>
    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

    <!-- El evento del componente permite abrir el detalle de una celda. -->
    <GrillaDisponibilidad
      v-else
      :horas="grilla.horas"
      :filas="grilla.filas"
      @ver-detalle="(celda) => (celdaActiva = celda)"
    />

    <!-- Panel de detalle al hacer @click en una celda -->
    <div v-if="celdaActiva" class="card ep-detail-card mt-4">
      <div class="card-body d-flex justify-content-between align-items-center">
        <div>
          <h5 class="card-title mb-1">
            {{ celdaActiva.eventoNombre }} — Franja {{ celdaActiva.hora }}
          </h5>
          <p class="mb-0">
            <strong>Lugar:</strong> {{ celdaActiva.lugar }} |
            <strong>Fecha:</strong> {{ celdaActiva.fecha }} |
            <strong>Aforo:</strong> {{ celdaActiva.inscritos }} / {{ celdaActiva.capacidadMax }} |
            <strong>Estado:</strong> <span class="text-uppercase fw-bold">{{ celdaActiva.estado }}</span>
          </p>
        </div>
        <button class="btn btn-outline-secondary btn-sm" @click="celdaActiva = null">
          Cerrar
        </button>
      </div>
    </div>
    </main>
  </div>
</template>