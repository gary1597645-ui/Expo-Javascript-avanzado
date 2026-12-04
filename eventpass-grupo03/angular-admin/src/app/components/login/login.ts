import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private authService = inject(Auth);
  private router = inject(Router);

  correo = '';
  password = '';
  mostrarPassword = false;
  // Signals para que Angular actualice la vista inmediatamente sin depender de Zone.js
  error = signal('');
  cargando = signal(false);

  // Ejecuta el inicio de sesión contra Express y redirige a /eventos si las credenciales son válidas y el rol es admin.
  iniciarSesion() {
    this.error.set('');
    this.cargando.set(true);

    this.authService.login(this.correo.trim(), this.password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/eventos']);
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(
          err.error?.error || err.message || 'No se pudo conectar con Express (puerto 3000).'
        );
      }
    });
  }
}