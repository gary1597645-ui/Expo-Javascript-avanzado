import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { adminGuard } from './admin.guard';
import { Auth } from '../services/auth';

describe('adminGuard', () => {
  const usuarioActual = signal<{ rol: string } | null>(null);

  beforeEach(() => {
    usuarioActual.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: Auth, useValue: { usuarioActual } },
      ],
    });
  });

  const activarRuta = () => TestBed.runInInjectionContext(() =>
    adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
  );

  it('redirects users without an admin session to login', () => {
    expect(activarRuta()).toBeInstanceOf(UrlTree);
  });

  it('allows an authenticated administrator', () => {
    usuarioActual.set({ rol: 'admin' });
    expect(activarRuta()).toBe(true);
  });
});
