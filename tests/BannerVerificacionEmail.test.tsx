import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { User } from 'firebase/auth';
import { BannerVerificacionEmail } from '../src/componentes/BannerVerificacionEmail';
import { enviarVerificacionEmail } from '../src/servicios/authServicio';

vi.mock('../src/servicios/authServicio', () => ({
    enviarVerificacionEmail: vi.fn(),
}));

const usuarioMock = {
    uid: 'user-123',
    email: 'prueba@ejemplo.com',
    emailVerified: false,
} as User;

describe('BannerVerificacionEmail', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('envía el email de verificación al hacer clic en el botón', async () => {
        const user = userEvent.setup();
        vi.mocked(enviarVerificacionEmail).mockResolvedValueOnce(undefined);
        const onRecargarEstado = vi.fn().mockResolvedValue(false);

        render(
            <BannerVerificacionEmail
                usuario={usuarioMock}
                onRecargarEstado={onRecargarEstado}
            />
        );

        await user.click(screen.getByRole('button', { name: /verificar email/i }));

        expect(enviarVerificacionEmail).toHaveBeenCalledWith(usuarioMock);
        expect(screen.getByRole('status')).toHaveTextContent(
            'Te enviamos un enlace de verificación a tu correo.'
        );
    });

    it('muestra aviso si el correo sigue sin verificar al comprobar', async () => {
        const user = userEvent.setup();
        const onRecargarEstado = vi.fn().mockResolvedValue(false);

        render(
            <BannerVerificacionEmail
                usuario={usuarioMock}
                onRecargarEstado={onRecargarEstado}
            />
        );

        await user.click(screen.getByRole('button', { name: /ya verifiqué/i }));

        expect(onRecargarEstado).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Tu correo todavía figura sin verificar.'
        );
    });
});
