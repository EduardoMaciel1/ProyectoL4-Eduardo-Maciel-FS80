import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registrarConEmail, iniciarSesionConGoogle } from '../servicios/authServicio';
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
            await registrarConEmail(email.trim(), password);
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
            <h1>Crear cuenta</h1>

            <form onSubmit={manejarSubmit} noValidate>
                <div>
                    <label htmlFor="registro-email">Correo electrónico</label>
                    <input
                        id="registro-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={enviando}
                        autoComplete="email"
                    />
                </div>

                <div>
                    <label htmlFor="registro-password">Contraseña</label>
                    <input
                        id="registro-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={enviando}
                        autoComplete="new-password"
                    />
                </div>

                <div>
                    <label htmlFor="registro-confirmar-password">Confirmar contraseña</label>
                    <input
                        id="registro-confirmar-password"
                        type="password"
                        value={confirmarPassword}
                        onChange={(e) => setConfirmarPassword(e.target.value)}
                        disabled={enviando}
                        autoComplete="new-password"
                    />
                </div>

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={enviando}>
                    {enviando ? 'Creando cuenta...' : 'Registrarse'}
                </button>
            </form>

            <button type="button" onClick={manejarGoogle} disabled={enviando}>
                Continuar con Google
            </button>

            <p>
                ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
            </p>
        </main>
    );
}