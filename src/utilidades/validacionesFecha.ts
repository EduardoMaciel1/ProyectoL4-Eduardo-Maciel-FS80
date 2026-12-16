const ANIOS_MAXIMOS_FUTUROS = 5;

function formatearFechaLocal(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

export function obtenerFechaMinima(referencia: Date = new Date()): string {
    return formatearFechaLocal(referencia);
}

export function obtenerFechaMaxima(referencia: Date = new Date()): string {
    const anioLimite = referencia.getFullYear() + ANIOS_MAXIMOS_FUTUROS;
    return `${anioLimite}-12-31`;
}

function esFechaCalendarioValida(fechaIso: string): boolean {
    const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaIso);
    if (!coincidencia) return false;

    const anio = Number(coincidencia[1]);
    const mes = Number(coincidencia[2]);
    const dia = Number(coincidencia[3]);

    const fecha = new Date(anio, mes - 1, dia);
    return (
        fecha.getFullYear() === anio
        && fecha.getMonth() === mes - 1
        && fecha.getDate() === dia
    );
}

export function validarFechaVencimiento(
    fechaIso: string | null,
    referencia: Date = new Date()
): string | null {
    if (!fechaIso) return null;

    if (!esFechaCalendarioValida(fechaIso)) {
        return 'La fecha de vencimiento no es válida.';
    }

    const minima = obtenerFechaMinima(referencia);
    const maxima = obtenerFechaMaxima(referencia);

    if (fechaIso < minima) {
        return 'La fecha de vencimiento no puede ser anterior a hoy.';
    }

    if (fechaIso > maxima) {
        const anioLimite = maxima.slice(0, 4);
        return `La fecha de vencimiento no puede superar el 31/12/${anioLimite}.`;
    }

    return null;
}
