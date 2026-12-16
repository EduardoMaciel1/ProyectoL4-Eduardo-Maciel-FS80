import { describe, expect, it } from 'vitest';
import {
    obtenerFechaMaxima,
    obtenerFechaMinima,
    validarFechaVencimiento,
} from '../src/utilidades/validacionesFecha';

describe('validacionesFecha', () => {
    const referencia = new Date(2026, 11, 16); // 2026-12-16

    it('permite fecha vacía o null', () => {
        expect(validarFechaVencimiento(null, referencia)).toBeNull();
        expect(validarFechaVencimiento('', referencia)).toBeNull();
    });

    it('permite fechas dentro del rango válido (hoy hasta +5 años)', () => {
        expect(obtenerFechaMinima(referencia)).toBe('2026-12-16');
        expect(obtenerFechaMaxima(referencia)).toBe('2031-12-31');
        expect(validarFechaVencimiento('2026-12-16', referencia)).toBeNull();
        expect(validarFechaVencimiento('2031-12-31', referencia)).toBeNull();
    });

    it('rechaza años extremos como 1000 o 3000 y fechas pasadas', () => {
        expect(validarFechaVencimiento('1000-01-01', referencia)).toBe(
            'La fecha de vencimiento no puede ser anterior a hoy.'
        );
        expect(validarFechaVencimiento('2026-12-15', referencia)).toBe(
            'La fecha de vencimiento no puede ser anterior a hoy.'
        );
        expect(validarFechaVencimiento('3000-01-01', referencia)).toBe(
            'La fecha de vencimiento no puede superar el 31/12/2031.'
        );
    });

    it('rechaza fechas inexistentes en el calendario', () => {
        expect(validarFechaVencimiento('2026-02-31', referencia)).toBe(
            'La fecha de vencimiento no es válida.'
        );
    });
});
