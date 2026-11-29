import { Routes } from '@angular/router';
import { EventoLista } from './components/evento-lista/evento-lista';
import { EventoFormulario } from './components/evento-formulario/evento-formulario';
import { EventoDetalle } from './components/evento-detalle/evento-detalle';
import { InscripcionLista } from './components/inscripcion-lista/inscripcion-lista';
import { Login } from './components/login/login';

export const routes: Routes = [
    { path: 'login', component: Login },
    { path: 'eventos', component: EventoLista },
    { path: 'eventos/nuevo', component: EventoFormulario },
    { path: 'eventos/:id/editar', component: EventoFormulario },
    { path: 'eventos/:id', component: EventoDetalle },
    { path: 'inscripciones', component: InscripcionLista },
    { path: '', redirectTo: '/eventos', pathMatch: 'full' }
];