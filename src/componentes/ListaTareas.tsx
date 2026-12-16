
import { useState, type FormEvent } from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';

import {
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

import type { Prioridad, Tarea } from '../tipos/tareas';
import {
    obtenerFechaMaxima,
    obtenerFechaMinima,
} from '../utilidades/validacionesFecha';

interface ListaTareasProps {
    tareas: Tarea[];
    onAlternarCompletada: (tarea: Tarea) => Promise<void>;
    onEditar: (
        tareaId: string,
        titulo: string,
        descripcion: string
    ) => Promise<void>;
    onEliminar: (tareaId: string) => Promise<void>;
    onActualizarPrioridad: (
        tareaId: string,
        prioridad: Prioridad
    ) => Promise<void>;
    onActualizarFechaVencimiento: (
        tareaId: string,
        fecha: string | null
    ) => Promise<void>;
    onReordenar: (tareas: Tarea[]) => Promise<void>;
}

interface TareaOrdenableProps {
    tarea: Tarea;
    onAlternarCompletada: (tarea: Tarea) => Promise<void>;
    onEditar: (
        tareaId: string,
        titulo: string,
        descripcion: string
    ) => Promise<void>;
    onEliminar: (tareaId: string) => Promise<void>;
    onActualizarPrioridad: (
        tareaId: string,
        prioridad: Prioridad
    ) => Promise<void>;
    onActualizarFechaVencimiento: (
        tareaId: string,
        fecha: string | null
    ) => Promise<void>;
}

function TareaOrdenable({
    tarea,
    onAlternarCompletada,
    onEditar,
    onEliminar,
    onActualizarPrioridad,
    onActualizarFechaVencimiento,
}: TareaOrdenableProps) {
    const [tareaEditando, setTareaEditando] = useState(false);
    const [titulo, setTitulo] = useState(tarea.titulo);
    const [descripcion, setDescripcion] = useState(tarea.descripcion);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: tarea.id });

    const estilo = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    function comenzarEdicion() {
        setTitulo(tarea.titulo);
        setDescripcion(tarea.descripcion);
        setTareaEditando(true);
    }

    function cancelarEdicion() {
        setTareaEditando(false);
        setTitulo(tarea.titulo);
        setDescripcion(tarea.descripcion);
    }

    async function guardarEdicion(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!titulo.trim()) return;

        await onEditar(tarea.id, titulo, descripcion);
        setTareaEditando(false);
    }

    return (
        <article
            ref={setNodeRef}
            style={estilo}
            className={`task-item ${tarea.completada ? 'task-item--completed' : ''}`}
        >
            {tareaEditando ? (
                <form className="task-edit-form" onSubmit={guardarEdicion}>
                    <div className="form-group">
                        <label className="form-label">Título</label>
                        <input
                            className="form-input"
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Descripción</label>
                        <textarea
                            className="form-input"
                            value={descripcion}
                            onChange={(e) => setDescripcion(e.target.value)}
                        />
                    </div>

                    <div className="task-actions">
                        <button type="submit" className="btn-primary">
                            Guardar
                        </button>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={cancelarEdicion}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    <div className="task-drag-handle" {...attributes} {...listeners}>
                        ⠿
                    </div>

                    <div className="task-item-main">
                        <label className="task-checkbox">
                            <input
                                type="checkbox"
                                checked={tarea.completada}
                                onChange={() => onAlternarCompletada(tarea)}
                            />

                            <span className="task-title">{tarea.titulo}</span>
                        </label>

                        {tarea.descripcion && (
                            <p className="task-description">
                                {tarea.descripcion}
                            </p>
                        )}
                    </div>

                    <div className="task-metadata">
                        <div className="form-group">
                            <label className="form-label">Prioridad</label>

                            <select
                                className={`form-input priority-${tarea.prioridad ?? 'media'}`}
                                value={tarea.prioridad ?? 'media'}
                                onChange={(e) =>
                                    onActualizarPrioridad(
                                        tarea.id,
                                        e.target.value as Prioridad
                                    )
                                }
                                disabled={tarea.completada}
                            >
                                <option value="baja">Baja</option>
                                <option value="media">Media</option>
                                <option value="alta">Alta</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Vencimiento</label>

                            <input
                                className="form-input"
                                type="date"
                                min={obtenerFechaMinima()}
                                max={obtenerFechaMaxima()}
                                value={tarea.fechaVencimiento ?? ''}
                                onChange={(e) =>
                                    onActualizarFechaVencimiento(
                                        tarea.id,
                                        e.target.value || null
                                    )
                                }
                                disabled={tarea.completada}
                            />
                        </div>
                    </div>

                    <div className="task-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={comenzarEdicion}
                        >
                            Editar
                        </button>

                        <button
                            type="button"
                            className="btn-danger-soft"
                            onClick={() => onEliminar(tarea.id)}
                        >
                            Eliminar
                        </button>
                    </div>
                </>
            )}
        </article>
    );
}

export function ListaTareas({
    tareas,
    onAlternarCompletada,
    onEditar,
    onEliminar,
    onActualizarPrioridad,
    onActualizarFechaVencimiento,
    onReordenar,
}: ListaTareasProps) {
    const sensores = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    async function manejarArrastre(evento: DragEndEvent) {
        const { active, over } = evento;

        if (!over || active.id === over.id) return;

        const indiceAnterior = tareas.findIndex(
            (tarea) => tarea.id === active.id
        );

        const indiceNuevo = tareas.findIndex(
            (tarea) => tarea.id === over.id
        );

        if (indiceAnterior === -1 || indiceNuevo === -1) return;

        const nuevasTareas = [...tareas];

        const [tareaMovida] = nuevasTareas.splice(indiceAnterior, 1);

        nuevasTareas.splice(indiceNuevo, 0, tareaMovida);

        await onReordenar(nuevasTareas);
    }

    if (tareas.length === 0) {
        return (
            <div className="task-empty">
                <p>No hay tareas para mostrar.</p>
                <span>Cuando agregues una tarea, aparecerá aquí.</span>
            </div>
        );
    }

    return (
        <DndContext
            sensors={sensores}
            collisionDetection={closestCenter}
            onDragEnd={manejarArrastre}
        >
            <SortableContext
                items={tareas.map((tarea) => tarea.id)}
                strategy={verticalListSortingStrategy}
            >
                <div className="task-list">
                    {tareas.map((tarea) => (
                        <TareaOrdenable
                            key={tarea.id}
                            tarea={tarea}
                            onAlternarCompletada={onAlternarCompletada}
                            onEditar={onEditar}
                            onEliminar={onEliminar}
                            onActualizarPrioridad={onActualizarPrioridad}
                            onActualizarFechaVencimiento={onActualizarFechaVencimiento}
                        />
                    ))}
                </div>
            </SortableContext>
        </DndContext>
    );
}
