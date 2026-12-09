import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

export function RutaProtegida({ children }: { children: ReactNode }) {
    const { usuario, cargando } = useAuth();

    if (cargando) {
        return <p>Verificando sesión...</p>;
    }

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}