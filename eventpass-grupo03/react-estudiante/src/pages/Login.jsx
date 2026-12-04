import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'Iniciar sesión - EventPass';
    }, []);

    const manejarLogin = async (e) => {
        e.preventDefault();
        setError('');
        setCargando(true);

        const resultado = await login(correo, password);
        setCargando(false);

        if (resultado.ok) {
            navigate('/catalogo');
        } else {
            setError(resultado.error);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-card card">
                <div className="card-body">
                    <span className="eyebrow">Portal del estudiante</span>
                    <h1 className="auth-title">Bienvenido a EventPass</h1>
                    <p className="auth-description">Ingresa para descubrir eventos y administrar tus inscripciones.</p>
                    {error && <div className="alert alert-danger" role="alert">{error}</div>}
                    <form onSubmit={manejarLogin}>
                        <div className="mb-3">
                            <label className="form-label" htmlFor="correo-login">Correo institucional</label>
                            <input
                                id="correo-login"
                                type="email"
                                className="form-control"
                                autoComplete="username"
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className="form-label" htmlFor="password-login">Contraseña</label>
                            <div className="input-group">
                                <input
                                    id="password-login"
                                    type={mostrarPassword ? 'text' : 'password'}
                                    className="form-control"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    className="btn btn-outline-secondary password-toggle"
                                    type="button"
                                    onClick={() => setMostrarPassword((visible) => !visible)}
                                    aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                >
                                    {mostrarPassword ? 'Ocultar' : 'Mostrar'}
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary w-100" disabled={cargando}>
                            {cargando ? 'Verificando...' : 'Ingresar'}
                        </button>
                    </form>
                    <div className="demo-hint">
                        <strong>Acceso de demostración</strong>
                        <span>ana.torres@utp.edu.pe · est123</span>
                    </div>
                </div>
            </div>
        </section>
    );
}