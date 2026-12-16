import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    sendEmailVerification,
    type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

export async function registrarConEmail(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password);
}

export async function iniciarSesionConEmail(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password);
}

export async function iniciarSesionConGoogle() {
    return signInWithPopup(auth, googleProvider);
}

export async function cerrarSesion() {
    return signOut(auth);
}

export function observarEstadoAuth(callback: (usuario: User | null) => void) {
    return onAuthStateChanged(auth, callback);
}

export async function enviarVerificacionEmail(usuario: User): Promise<void> {
    await sendEmailVerification(usuario);
}

export async function recargarUsuarioActual(): Promise<User | null> {
    if (!auth.currentUser) return null;
    await auth.currentUser.reload();
    return auth.currentUser;
}