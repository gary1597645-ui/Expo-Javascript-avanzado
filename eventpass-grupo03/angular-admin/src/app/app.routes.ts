import { Routes } from '@angular/router';
import { EventoLista } from './components/evento-lista/evento-lista';
import { EventoFormulario } from './components/evento-formulario/evento-formulario';
import { EventoDetalle } from './components/evento-detalle/evento-detalle';
import { InscripcionLista } from './components/inscripcion-lista/inscripcion-lista';
import { Login } from './components/login/login';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
    { path: 'login', component: Login },
    { path: 'eventos', component: EventoLista, canActivate: [adminGuard] },
    { path: 'eventos/nuevo', component: EventoFormulario, canActivate: [adminGuard] },
    { path: 'eventos/:id/editar', component: EventoFormulario, canActivate: [adminGuard] },
    { path: 'eventos/:id', component: EventoDetalle, canActivate: [adminGuard] },
    { path: 'inscripciones', component: InscripcionLista, canActivate: [adminGuard] },
    { path: '', redirectTo: '/eventos', pathMatch: 'full' }
];