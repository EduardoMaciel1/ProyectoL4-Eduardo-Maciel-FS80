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
            navigate('/tareas', { replace: true });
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
            navigate('/tareas', { replace: true });
        } catch (err) {
            setError(traducirErrorAuth(err));
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main>
            <h1>Iniciar sesión</h1>

            <form onSubmit={manejarSubmit} noValidate>
                <div>
                    <label htmlFor="login-email">Correo electrónico</label>
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={enviando}
                        autoComplete="email"
                    />
                </div>

                <div>
                    <label htmlFor="login-password">Contraseña</label>
                    <input
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={enviando}
                        autoComplete="current-password"
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={enviando}>
                    {enviando ? 'Ingresando...' : 'Ingresar'}
                </button>
            </form>

            <button type="button" onClick={manejarGoogle} disabled={enviando}>
                Continuar con Google
            </button>

            <p>
                ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
            </p>
        </main>
    );
}