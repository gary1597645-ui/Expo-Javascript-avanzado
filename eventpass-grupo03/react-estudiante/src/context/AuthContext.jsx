import { createContext, useState } from 'react';
import { esCorreoUTP } from '../core/validadores.js';

export const AuthContext = createContext();
const STORAGE_KEY = 'eventpass_user';
// Clave en localStorage donde se guarda el JWT; debe coincidir exactamente con la clave que lee el interceptor de inscripcionesAxios.js ('token').
const TOKEN_KEY = 'token';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        // Recupera la sesión guardada para mantenerla al recargar la página; si se borra, al refrescar el navegador se cerraría la sesión.
        const guardado = localStorage.getItem(STORAGE_KEY);
        return guardado ? JSON.parse(guardado) : null;
    });

    const login = async (correo, password) => {
        const correoNormalizado = correo.trim();
        // Reutiliza la validación de correo institucional de core-js antes de enviar la petición al servidor.
        if (!esCorreoUTP(correoNormalizado)) {
            return { ok: false, error: 'Ingresa un correo institucional (@utp.edu.pe).' };
        }

        try {
            // Envía correo y contraseña al endpoint real POST /auth/login de Express.
            const res = await fetch('http://localhost:3000/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ correo: correoNormalizado, password })
            });

            const data = await res.json();

            // Si Express devuelve 401 (credenciales inválidas) o 400 (datos faltantes), muestra el mensaje del backend.
            if (!res.ok) {
                return { ok: false, error: data.error || 'Correo o contraseña incorrectos.' };
            }

            // Verifica que el rol autenticado corresponda al portal de estudiantes; si un admin intenta entrar aquí, se rechaza sin guardar sesión.
            if (data.usuario?.rol !== 'estudiante') {
                return { ok: false, error: 'Este portal es exclusivo para estudiantes.' };
            }

            const { id, nombre, rol } = data.usuario;
            const sesion = { id, nombre, correo: data.usuario.correo, rol };
            setUser(sesion);

            // Guarda el perfil en STORAGE_KEY y el JWT en TOKEN_KEY; si se olvida guardar data.token, 
            // el interceptor de Axios no enviará Authorization y crear/cancelar inscripciones fallará con 401.
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sesion));
            localStorage.setItem(TOKEN_KEY, data.token);
            return { ok: true };
        } catch {
            return { ok: false, error: 'No hay conexión con el API Express (puerto 3000).' };
        }
    };

    const logout = () => {
        setUser(null);
        // Elimina tanto los datos del usuario como el token JWT al cerrar sesión para evitar peticiones residuales autenticadas.
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TOKEN_KEY);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};