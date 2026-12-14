import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { iniciarSesionConEmail, iniciarSesionConGoogle } from '../servicios/authServicio';
import { validarDatosAuth } from '../utilidades/validacionesAuth';
import { traducirErrorAuth } from '../utilidades/erroresAuth';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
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

        setEnviando(true);
        try {
            await iniciarSesionConEmail(email.trim(), password);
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
                <h1 className="auth-title">Iniciar sesión</h1>

                <form className="auth-form" onSubmit={manejarSubmit} noValidate>
                    <div className="form-group">
                        <label className="form-label" htmlFor="login-email">
                            Correo electrónico
                        </label>
                        <input
                            id="login-email"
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
                        <label className="form-label" htmlFor="login-password">
                            Contraseña
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            className="form-input"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={enviando}
                            autoComplete="current-password"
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
                        {enviando ? 'Ingresando...' : 'Ingresar'}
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
                    ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
                </p>
            </section>
        </main>
    );
}