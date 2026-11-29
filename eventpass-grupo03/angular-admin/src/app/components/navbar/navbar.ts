import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html'
})
export class Navbar {
  // Se inyecta Auth público para leer usuarioActual() desde la plantilla HTML y Router para redirigir al salir.
  authService = inject(Auth);
  private router = inject(Router);

  salir() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}