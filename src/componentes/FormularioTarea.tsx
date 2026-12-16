
import { useState, type FormEvent } from 'react';
import type { NuevaTarea, Prioridad } from '../tipos/tareas';
import {
    obtenerFechaMaxima,
    obtenerFechaMinima,
    validarFechaVencimiento,
} from '../utilidades/validacionesFecha';

interface FormularioTareaProps {
    onCrear: (datos: NuevaTarea) => Promise<void>;
}

export function FormularioTarea({ onCrear }: FormularioTareaProps) {
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [prioridad, setPrioridad] = useState<Prioridad>('media');
    const [fechaVencimiento, setFechaVencimiento] = useState('');
    const [errorLocal, setErrorLocal] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    async function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErrorLocal(null);

        if (!titulo.trim()) {
            setErrorLocal('El título de la tarea es obligatorio.');
            return;
        }

        const errorFecha = validarFechaVencimiento(fechaVencimiento || null);
        if (errorFecha) {
            setErrorLocal(errorFecha);
            return;
        }

        setEnviando(true);

        try {
            await onCrear({
                titulo,
                descripcion,
                prioridad,
                fechaVencimiento: fechaVencimiento || null,
            });

            setTitulo('');
            setDescripcion('');
            setPrioridad('media');
            setFechaVencimiento('');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={manejarSubmit} noValidate className="task-form">
            <div className="form-group">
                <label htmlFor="tarea-titulo" className="form-label">
                    Título
                </label>

                <input
                    id="tarea-titulo"
                    className="form-input"
                    type="text"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej: Terminar proyecto React"
                    disabled={enviando}
                />
            </div>

            <div className="form-group">
                <label htmlFor="tarea-descripcion" className="form-label">
                    Descripción
                </label>

                <textarea
                    id="tarea-descripcion"
                    className="form-input task-textarea"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Detalles de la tarea..."
                    disabled={enviando}
                />
            </div>

            <div className="task-form-row">
                <div className="form-group">
                    <label htmlFor="tarea-prioridad" className="form-label">
                        Prioridad
                    </label>

                    <select
                        id="tarea-prioridad"
                        className="form-input"
                        value={prioridad}
                        onChange={(e) => setPrioridad(e.target.value as Prioridad)}
                        disabled={enviando}
                    >
                        <option value="baja">Baja</option>
                        <option value="media">Media</option>
                        <option value="alta">Alta</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="tarea-vencimiento" className="form-label">
                        Fecha de vencimiento
                    </label>

                    <input
                        id="tarea-vencimiento"
                        className="form-input"
                        type="date"
                        min={obtenerFechaMinima()}
                        max={obtenerFechaMaxima()}
                        value={fechaVencimiento}
                        onChange={(e) => setFechaVencimiento(e.target.value)}
                        disabled={enviando}
                    />
                </div>
            </div>

            {errorLocal && <p role="alert">{errorLocal}</p>}

            <button
                type="submit"
                className="btn-primary"
                disabled={enviando}
            >
                {enviando ? 'Guardando...' : 'Agregar tarea'}
            </button>
        </form>
    );
}
