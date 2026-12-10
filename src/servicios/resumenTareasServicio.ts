export async function enviarResumenTareas(idToken: string): Promise<void> {
    const respuesta = await fetch('/api/enviar-resumen', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${idToken}`,
        },
    });

    let resultado: unknown;
    try {
        resultado = JSON.parse(await respuesta.text()) as unknown;
    } catch {
        throw new Error(
            'El endpoint de correo no devolvió una respuesta válida. '
            + 'Para probarlo en local, ejecuta npx vercel dev desde la carpeta task-manager.'
        );
    }

    const mensajeError =
        typeof resultado === 'object'
        && resultado !== null
        && 'error' in resultado
        && typeof resultado.error === 'string'
            ? resultado.error
            : 'No se pudo enviar el resumen. Inténtalo nuevamente.';

    if (!respuesta.ok) {
        throw new Error(mensajeError);
    }
}
