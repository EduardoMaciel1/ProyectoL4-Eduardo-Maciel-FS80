import { FirebaseError } from 'firebase/app';

export function traducirErrorAuth(error: unknown): string {
    if (!(error instanceof FirebaseError)) {
        return 'Ocurrió un error inesperado. Intentá nuevamente.';
    }

    switch (error.code) {
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'El correo o la contraseña son incorrectos.';
        case 'auth/email-already-in-use':
            return 'Ya existe una cuenta registrada con este correo.';
        case 'auth/weak-password':
            return 'La contraseña debe tener al menos 6 caracteres.';
        case 'auth/invalid-email':
            return 'El formato del correo electrónico no es válido.';
        case 'auth/popup-closed-by-user':
            return 'Se cerró la ventana de inicio de sesión con Google antes de completar el proceso.';
        case 'auth/too-many-requests':
            return 'Demasiados intentos fallidos. Esperá unos minutos e intentá de nuevo.';
        default:
            return 'No se pudo completar la autenticación. Revisá tus datos e intentá otra vez.';
    }
}