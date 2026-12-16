import { createContext } from 'react';
import type { User } from 'firebase/auth';

export interface AuthContextValue {
    usuario: User | null;
    emailVerificado: boolean;
    cargando: boolean;
    recargarEstadoUsuario: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
