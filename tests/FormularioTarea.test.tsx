import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormularioTarea } from '../src/componentes/FormularioTarea';

describe('FormularioTarea', () => {
    it('muestra error y no llama a onCrear si el título está vacío', async () => {
        const user = userEvent.setup();
        const onCrear = vi.fn().mockResolvedValue(undefined);

        render(<FormularioTarea onCrear={onCrear} />);
        await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(
            'El título de la tarea es obligatorio.'
        );
        expect(onCrear).not.toHaveBeenCalled();
    });

    it('envía los datos y limpia los campos al crear una tarea', async () => {
        const user = userEvent.setup();
        const onCrear = vi.fn().mockResolvedValue(undefined);

        render(<FormularioTarea onCrear={onCrear} />);

        const inputTitulo = screen.getByLabelText(/título/i);
        const inputDescripcion = screen.getByLabelText(/descripción/i);

        await user.type(inputTitulo, 'Estudiar TypeScript');
        await user.type(inputDescripcion, 'Repasar generics');
        await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

        expect(onCrear).toHaveBeenCalledWith({
            titulo: 'Estudiar TypeScript',
            descripcion: 'Repasar generics',
            prioridad: 'media',
            fechaVencimiento: null,
        });
        expect(inputTitulo).toHaveValue('');
        expect(inputDescripcion).toHaveValue('');
    });

    it('rechaza fechas fuera de rango como año 3000 y no llama a onCrear', async () => {
        const user = userEvent.setup();
        const onCrear = vi.fn().mockResolvedValue(undefined);

        render(<FormularioTarea onCrear={onCrear} />);

        await user.type(screen.getByLabelText(/título/i), 'Tarea con fecha inválida');
        await user.type(screen.getByLabelText(/fecha de vencimiento/i), '3000-01-01');
        await user.click(screen.getByRole('button', { name: /agregar tarea/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(
            'La fecha de vencimiento no puede superar el'
        );
        expect(onCrear).not.toHaveBeenCalled();
    });
});