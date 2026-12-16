import { useState } from 'react';
import type { User } from 'firebase/auth';
import { enviarVerificacionEmail } from '../servicios/authServicio';
import { traducirErrorAuth } from '../utilidades/erroresAuth';

interface BannerVerificacionEmailProps {
    usuario: User;
    onRecargarEstado: () => Promise<boolean>;
}

export function BannerVerificacionEmail({
    usuario,
    onRecargarEstado,
}: BannerVerificacionEmailProps) {
    const [enviando, setEnviando] = useState(false);
    const [comprobando, setComprobando] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [esError, setEsError] = useState(false);

    async function manejarEnviarVerificacion() {
        setEnviando(true);
        setMensaje('');
        setEsError(false);

        try {
            await enviarVerificacionEmail(usuario);
            setMensaje(
                'Te enviamos un enlace de verificación a tu correo. Revisá tu bandeja de entrada o spam.'
            );
        } catch (error) {
            setEsError(true);
            setMensaje(traducirErrorAuth(error));
        } finally {
            setEnviando(false);
        }
    }

    async function manejarComprobarVerificacion() {
        setComprobando(true);
        setMensaje('');
        setEsError(false);

        try {
            const verificado = await onRecargarEstado();
            if (!verificado) {
                setEsError(true);
                setMensaje(
                    'Tu correo todavía figura sin verificar. Abrí el enlace que te enviamos y volvé a comprobar.'
                );
            }
        } catch (error) {
            setEsError(true);
            setMensaje(traducirErrorAuth(error));
        } finally {
            setComprobando(false);
        }
    }

    const ocupado = enviando || comprobando;

    return (
        <section className="verification-banner" aria-label="Verificación de correo">
            <div className="verification-banner__content">
                <strong>Verificá tu correo electrónico</strong>
                <p>
                    Tu cuenta ({usuario.email}) aún no fue confirmada. Podés solicitar
                    el enlace de verificación o actualizar tu estado luego de confirmarlo.
                </p>

                {mensaje && (
                    <p
                        className={`verification-banner__status${esError ? ' verification-banner__status--error' : ''}`}
                        role={esError ? 'alert' : 'status'}
                    >
                        {mensaje}
                    </p>
                )}
            </div>

            <div className="verification-banner__actions">
                <button
                    type="button"
                    className="btn-secondary"
                    onClick={manejarEnviarVerificacion}
                    disabled={ocupado}
                    aria-busy={enviando}
                >
                    {enviando ? 'Enviando...' : 'Verificar email'}
                </button>

                <button
                    type="button"
                    className="btn-secondary"
                    onClick={manejarComprobarVerificacion}
                    disabled={ocupado}
                    aria-busy={comprobando}
                >
                    {comprobando ? 'Comprobando...' : 'Ya verifiqué'}
                </button>
            </div>
        </section>
    );
}
