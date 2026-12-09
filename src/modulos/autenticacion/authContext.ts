import { createContext } from 'react';
import type { User } from 'firebase/auth';

export interface AuthContextValue {
    usuario: User | null;
    cargando: boolean;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
