import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

export function RutaPublica({ children }: { children: ReactNode }) {
    const { usuario, cargando } = useAuth();

    if (cargando) {
        return <p>Verificando sesión...</p>;
    }

    if (usuario) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
}