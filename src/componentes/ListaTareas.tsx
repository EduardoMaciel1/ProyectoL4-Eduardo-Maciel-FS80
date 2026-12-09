import { useState } from 'react';
import type { Tarea } from '../tipos/tareas';

interface ListaTareasProps {
    tareas: Tarea[];
    onAlternarCompletada: (tarea: Tarea) => Promise<void>;
    onEditar: (tareaId: string, titulo: string, descripcion: string) => Promise<void>;
    onEliminar: (tareaId: string) => Promise<void>;
}

export function ListaTareas({
    tareas,
    onAlternarCompletada,
    onEditar,
    onEliminar,
}: ListaTareasProps) {
    const [editandoId, setEditandoId] = useState<string | null>(null);
    const [tituloEditado, setTituloEditado] = useState('');
    const [descripcionEditada, setDescripcionEditada] = useState('');
    const [guardandoId, setGuardandoId] = useState<string | null>(null);

    function iniciarEdicion(tarea: Tarea) {
        setEditandoId(tarea.id);
        setTituloEditado(tarea.titulo);
        setDescripcionEditada(tarea.descripcion);
    }

    function cancelarEdicion() {
        setEditandoId(null);
        setTituloEditado('');
        setDescripcionEditada('');
    }

    async function guardarEdicion(tareaId: string) {
        if (!tituloEditado.trim()) return;
        setGuardandoId(tareaId);
        try {
            await onEditar(tareaId, tituloEditado, descripcionEditada);
            cancelarEdicion();
        } finally {
            setGuardandoId(null);
        }
    }

    if (tareas.length === 0) {
        return <p>Todavía no tenés tareas cargadas.</p>;
    }

    return (
        <ul>
            {tareas.map((tarea) => {
                const estaEditando = editandoId === tarea.id;
                const estaGuardando = guardandoId === tarea.id;

                return (
                    <li key={tarea.id}>
                        {estaEditando ? (
                            <div>
                                <input
                                    type="text"
                                    value={tituloEditado}
                                    onChange={(e) => setTituloEditado(e.target.value)}
                                    disabled={estaGuardando}
                                />
                                <textarea
                                    value={descripcionEditada}
                                    onChange={(e) => setDescripcionEditada(e.target.value)}
                                    disabled={estaGuardando}
                                />
                                <button
                                    type="button"
                                    onClick={() => guardarEdicion(tarea.id)}
                                    disabled={estaGuardando || !tituloEditado.trim()}
                                >
                                    {estaGuardando ? 'Guardando...' : 'Guardar'}
                                </button>
                                <button
                                    type="button"
                                    onClick={cancelarEdicion}
                                    disabled={estaGuardando}
                                >
                                    Cancelar
                                </button>
                            </div>
                        ) : (
                            <div>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={tarea.completada}
                                        onChange={() => onAlternarCompletada(tarea)}
                                    />
                                    <span>{tarea.titulo}</span>
                                </label>

                                {tarea.descripcion && <p>{tarea.descripcion}</p>}

                                <button type="button" onClick={() => iniciarEdicion(tarea)}>
                                    Editar
                                </button>
                                <button type="button" onClick={() => onEliminar(tarea.id)}>
                                    Eliminar
                                </button>
                            </div>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}