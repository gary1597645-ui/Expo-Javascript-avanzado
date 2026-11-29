import { HttpInterceptorFn } from '@angular/common/http';

// Clona cada petición HTTP saliente e inyecta el header "Authorization: Bearer <token>"; verifica que localStorage exista para no romper el renderizado SSR en Node.js.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;

  if (token) {
    const authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next(authReq);
  }

  return next(req);
};