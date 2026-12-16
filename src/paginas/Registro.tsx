import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    registrarConEmail,
    iniciarSesionConGoogle,
    enviarVerificacionEmail,
} from '../servicios/authServicio';
import { validarDatosAuth } from '../utilidades/validacionesAuth';
import { traducirErrorAuth } from '../utilidades/erroresAuth';

export function Registro() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);
    const navigate = useNavigate();

    async function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setError(null);

        const errorValidacion = validarDatosAuth(email, password);
        if (errorValidacion) {
            setError(errorValidacion);
            return;
        }

        if (password !== confirmarPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        setEnviando(true);
        try {
            const credencial = await registrarConEmail(email.trim(), password);
            try {
                await enviarVerificacionEmail(credencial.user);
            } catch {
                // El usuario puede reenviar la verificación desde el panel principal
            }
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(traducirErrorAuth(err));
        } finally {
            setEnviando(false);
        }
    }

    async function manejarGoogle() {
        setError(null);
        setEnviando(true);
        try {
            await iniciarSesionConGoogle();
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(traducirErrorAuth(err));
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <div className="auth-brand">MateCode</div>
                <h1 className="auth-title">Crear cuenta</h1>

                <form className="auth-form" onSubmit={manejarSubmit} noValidate>
                    <div className="form-group">
                        <label className="form-label" htmlFor="registro-email">
                            Correo electrónico
                        </label>
                        <input
                            id="registro-email"
                            type="email"
                            className="form-input"
                            placeholder="tu@correo.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={enviando}
                            autoComplete="email"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="registro-password">
                            Contraseña
                        </label>
                        <input
                            id="registro-password"
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={enviando}
                            autoComplete="new-password"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="registro-confirmar-password">
                            Confirmar contraseña
                        </label>
                        <input
                            id="registro-confirmar-password"
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={confirmarPassword}
                            onChange={(e) => setConfirmarPassword(e.target.value)}
                            disabled={enviando}
                            autoComplete="new-password"
                        />
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={enviando}
                    >
                        {enviando ? 'Creando cuenta...' : 'Registrarse'}
                    </button>
                </form>

                <div className="auth-divider">
                    <span>o</span>
                </div>

                <button
                    type="button"
                    className="btn-secondary auth-google-btn"
                    onClick={manejarGoogle}
                    disabled={enviando}
                >
                    Continuar con Google
                </button>

                <p className="auth-footer">
                    ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
                </p>
            </section>
        </main>
    );
}