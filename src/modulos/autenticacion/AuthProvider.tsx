import { useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { observarEstadoAuth, recargarUsuarioActual } from '../../servicios/authServicio';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<User | null>(null);
    const [emailVerificado, setEmailVerificado] = useState(false);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const cancelarSuscripcion = observarEstadoAuth((usuarioActual) => {
            setUsuario(usuarioActual);
            setEmailVerificado(Boolean(usuarioActual?.emailVerified));
            setCargando(false);
        });

        return () => cancelarSuscripcion();
    }, []);

    async function recargarEstadoUsuario(): Promise<boolean> {
        const usuarioActualizado = await recargarUsuarioActual();
        const verificado = Boolean(usuarioActualizado?.emailVerified);
        setUsuario(usuarioActualizado);
        setEmailVerificado(verificado);
        return verificado;
    }

    return (
        <AuthContext.Provider
            value={{ usuario, emailVerificado, cargando, recargarEstadoUsuario }}
        >
            {children}
        </AuthContext.Provider>
    );
}
