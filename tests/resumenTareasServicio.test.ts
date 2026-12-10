import { afterEach, describe, expect, it, vi } from 'vitest';
import { enviarResumenTareas } from '../src/servicios/resumenTareasServicio';

describe('enviarResumenTareas', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('envía el token de Firebase al endpoint de resumen', async () => {
        const respuesta = new Response(
            JSON.stringify({ message: 'Resumen enviado correctamente.' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
        const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta);

        await enviarResumenTareas('token-firebase');

        expect(fetchMock).toHaveBeenCalledWith('/api/enviar-resumen', {
            method: 'POST',
            headers: { Authorization: 'Bearer token-firebase' },
        });
    });

    it('muestra el error que devuelve la función backend', async () => {
        const respuesta = new Response(
            JSON.stringify({ error: 'La sesión no es válida.' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta);

        await expect(enviarResumenTareas('token-expirado'))
            .rejects.toThrow('La sesión no es válida.');
    });

    it('explica cómo iniciar la API local cuando la respuesta no es JSON', async () => {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response('', { status: 404 })
        );

        await expect(enviarResumenTareas('token-firebase'))
            .rejects.toThrow('ejecuta npx vercel dev desde la carpeta task-manager');
    });
});
