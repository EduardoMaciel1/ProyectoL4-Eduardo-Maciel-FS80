export function validarDatosAuth(email: string, password: string): string | null {
    const emailLimpio = email.trim();

    if (!emailLimpio) {
        return 'Ingresá tu correo electrónico.';
    }

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(emailLimpio)) {
        return 'Ingresá un correo electrónico válido.';
    }

    if (!password) {
        return 'Ingresá tu contraseña.';
    }

    if (password.length < 6) {
        return 'La contraseña debe tener al menos 6 caracteres.';
    }

    return null;
}