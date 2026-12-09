import { useEffect, useState } from 'react';
import {
    actualizarTarea,
    crearTarea,
    eliminarTarea,
    suscribirTareasPorUsuario,
} from '../servicios/TareasServicios';
import type { NuevaTarea, Tarea } from '../tipos/tareas';

export function useTareas(usuarioId: string | undefined) {
    const [tareas, setTareas] = useState<Tarea[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!usuarioId) {
            setTareas([]);
            setCargando(false);
            return;
        }

        setCargando(true);
        setError(null);

        const cancelarSuscripcion = suscribirTareasPorUsuario(
            usuarioId,
            (listaTareas) => {
                setTareas(listaTareas);
                setCargando(false);
            },
            () => {
                setError('No se pudieron cargar las tareas. Intentá nuevamente.');
                setCargando(false);
            }
        );

        return () => {
            cancelarSuscripcion();
        };
    }, [usuarioId]);

    async function agregarTarea(datos: NuevaTarea) {
        if (!usuarioId) return;
        setError(null);
        try {
            await crearTarea(usuarioId, datos);
        } catch {
            setError('No se pudo crear la tarea.');
        }
    }

    async function alternarCompletada(tarea: Tarea) {
        setError(null);
        try {
            await actualizarTarea(tarea.id, { completada: !tarea.completada });
        } catch {
            setError('No se pudo actualizar el estado de la tarea.');
        }
    }

    async function editarTarea(tareaId: string, titulo: string, descripcion: string) {
        setError(null);
        try {
            await actualizarTarea(tareaId, {
                titulo: titulo.trim(),
                descripcion: descripcion.trim(),
            });
        } catch {
            setError('No se pudo guardar los cambios de la tarea.');
        }
    }

    async function borrarTarea(tareaId: string) {
        setError(null);
        try {
            await eliminarTarea(tareaId);
        } catch {
            setError('No se pudo eliminar la tarea.');
        }
    }

    return {
        tareas,
        cargando,
        error,
        agregarTarea,
        alternarCompletada,
        editarTarea,
        borrarTarea,
    };
}