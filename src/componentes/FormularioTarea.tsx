import { useState, type FormEvent } from 'react';
import type { NuevaTarea } from '../tipos/tareas';

interface FormularioTareaProps {
    onCrear: (datos: NuevaTarea) => Promise<void>;
}

export function FormularioTarea({ onCrear }: FormularioTareaProps) {
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [errorLocal, setErrorLocal] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    async function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErrorLocal(null);

        if (!titulo.trim()) {
            setErrorLocal('El título de la tarea es obligatorio.');
            return;
        }

        setEnviando(true);
        try {
            await onCrear({ titulo, descripcion });
            setTitulo('');
            setDescripcion('');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={manejarSubmit} noValidate>
            <div>
                <label htmlFor="tarea-titulo">Título</label>
                <input
                    id="tarea-titulo"
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej: Revisar reportes diarios"
                    disabled={enviando}
                />
            </div>

            <div>
                <label htmlFor="tarea-descripcion">Descripción</label>
                <textarea
                    id="tarea-descripcion"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Detalles opcionales de la tarea..."
                    disabled={enviando}
                />
            </div>

            {errorLocal && <p role="alert">{errorLocal}</p>}

            <button type="submit" disabled={enviando}>
                {enviando ? 'Guardando...' : 'Agregar tarea'}
            </button>
        </form>
    );
}