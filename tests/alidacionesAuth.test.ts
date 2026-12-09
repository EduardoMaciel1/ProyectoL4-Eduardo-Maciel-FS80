import { describe, expect, it } from 'vitest';
import { validarDatosAuth } from '../src/utilidades/validacionesAuth';

describe('validarDatosAuth', () => {
    it('devuelve error si el email está vacío', () => {
        expect(validarDatosAuth('', '123456')).toBe('Ingresá tu correo electrónico.');
    });

    it('devuelve error si el formato del email no es válido', () => {
        expect(validarDatosAuth('correo-sin-arroba', '123456')).toBe(
            'Ingresá un correo electrónico válido.'
        );
    });

    it('devuelve error si la contraseña tiene menos de 6 caracteres', () => {
        expect(validarDatosAuth('usuario@correo.com', '123')).toBe(
            'La contraseña debe tener al menos 6 caracteres.'
        );
    });

    it('devuelve null cuando los datos son válidos', () => {
        expect(validarDatosAuth('usuario@correo.com', '123456')).toBeNull();
    });
});