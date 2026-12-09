import { useEffect, useState, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { observarEstadoAuth } from '../../servicios/authServicio';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<User | null>(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const cancelarSuscripcion = observarEstadoAuth((usuarioActual) => {
            setUsuario(usuarioActual);
            setCargando(false);
        });

        return () => cancelarSuscripcion();
    }, []);

    return (
        <AuthContext.Provider value={{ usuario, cargando }}>
            {children}
        </AuthContext.Provider>
    );
}
