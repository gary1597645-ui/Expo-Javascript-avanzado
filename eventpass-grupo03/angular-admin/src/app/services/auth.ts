import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class Auth {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/auth/login';

    // Signal reactivo con el administrador logueado; actualiza el navbar automáticamente sin recargar la página.
    usuarioActual = signal<any>(this.obtenerUsuarioGuardado());

    private obtenerUsuarioGuardado() {
        if (typeof localStorage === 'undefined') return null;
        const data = localStorage.getItem('usuario_admin');
        return data ? JSON.parse(data) : null;
    }

    // Envía correo y contraseña a Express (POST /auth/login) y guarda el JWT en localStorage bajo 'token' para que auth.interceptor.ts lo envíe.
    login(correo: string, password: string) {
        return this.http.post<{ token: string; usuario: any }>(this.apiUrl, { correo, password }).pipe(
            tap((res) => {
                if (res.usuario?.rol !== 'admin') {
                    throw new Error('Acceso exclusivo para administradores.');
                }
                localStorage.setItem('token', res.token);
                localStorage.setItem('usuario_admin', JSON.stringify(res.usuario));
                this.usuarioActual.set(res.usuario);
            })
        );
    }

    // Elimina el token y los datos de sesión al salir; si se borra removeItem('token'), el interceptor seguiría enviando el JWT anterior.
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario_admin');
        this.usuarioActual.set(null);
    }
}