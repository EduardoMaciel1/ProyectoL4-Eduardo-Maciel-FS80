
import { useEffect, useMemo, useState } from 'react';

import {
    actualizarTarea,
    crearTarea,
    eliminarTarea,
    suscribirTareasPorUsuario,
} from '../servicios/TareasServicios';

import type {
    NuevaTarea,
    Prioridad,
    Tarea,
} from '../tipos/tareas';
import { validarFechaVencimiento } from '../utilidades/validacionesFecha';

export type FiltroTareas = 'todas' | 'pendientes' | 'completadas';

export type OrdenTareas = 'recientes' | 'prioridad' | 'vencimiento' | 'manual';

const valorPrioridad: Record<Prioridad, number> = {
    alta: 3,
    media: 2,
    baja: 1,
};

export function useTareas(usuarioId: string | undefined) {
    const [tareas, setTareas] = useState<Tarea[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [filtro, setFiltro] = useState<FiltroTareas>('todas');
    const [orden, setOrden] = useState<OrdenTareas>('recientes');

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

    const tareasFiltradas = useMemo(() => {
        let resultado = [...tareas];

        if (filtro === 'pendientes') {
            resultado = resultado.filter((tarea) => !tarea.completada);
        }

        if (filtro === 'completadas') {
            resultado = resultado.filter((tarea) => tarea.completada);
        }

        resultado.sort((a, b) => {
            switch (orden) {
                case 'prioridad':
                    return valorPrioridad[b.prioridad ?? 'media']
                        - valorPrioridad[a.prioridad ?? 'media'];

                case 'vencimiento':
                    if (!a.fechaVencimiento) return 1;
                    if (!b.fechaVencimiento) return -1;
                    return a.fechaVencimiento.localeCompare(b.fechaVencimiento);

                case 'manual':
                    return (a.orden ?? 0) - (b.orden ?? 0);

                case 'recientes':
                default:
                    return b.creadaEn - a.creadaEn;
            }
        });

        return resultado;
    }, [tareas, filtro, orden]);

    async function agregarTarea(datos: NuevaTarea) {
        if (!usuarioId) return;

        const errorFecha = validarFechaVencimiento(datos.fechaVencimiento);
        if (errorFecha) {
            setError(errorFecha);
            return;
        }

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
            await actualizarTarea(tarea.id, {
                completada: !tarea.completada,
            });
        } catch {
            setError('No se pudo actualizar el estado de la tarea.');
        }
    }

    async function editarTarea(
        tareaId: string,
        titulo: string,
        descripcion: string
    ) {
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

    async function actualizarPrioridad(
        tareaId: string,
        prioridad: Prioridad
    ) {
        setError(null);

        try {
            await actualizarTarea(tareaId, { prioridad });
        } catch {
            setError('No se pudo actualizar la prioridad.');
        }
    }

    async function actualizarFechaVencimiento(
        tareaId: string,
        fechaVencimiento: string | null
    ) {
        const errorFecha = validarFechaVencimiento(fechaVencimiento);
        if (errorFecha) {
            setError(errorFecha);
            return;
        }

        setError(null);

        try {
            await actualizarTarea(tareaId, { fechaVencimiento });
        } catch {
            setError('No se pudo actualizar la fecha.');
        }
    }

    async function reordenarTareas(tareasOrdenadas: Tarea[]) {
        setError(null);

        try {
            await Promise.all(
                tareasOrdenadas.map((tarea, indice) =>
                    actualizarTarea(tarea.id, { orden: indice })
                )
            );
        } catch {
            setError('No se pudo guardar el nuevo orden.');
        }
    }

    const estadisticas = useMemo(() => {
        const total = tareas.length;
        const completadas = tareas.filter((tarea) => tarea.completada).length;
        const pendientes = total - completadas;

        return {
            total,
            completadas,
            pendientes,
            porcentajeCompletado: total > 0
                ? Math.round((completadas / total) * 100)
                : 0,
        };
    }, [tareas]);

    return {
        tareas,
        tareasFiltradas,
        cargando,
        error,

        filtro,
        setFiltro,
        orden,
        setOrden,

        estadisticas,

        agregarTarea,
        alternarCompletada,
        editarTarea,
        borrarTarea,
        actualizarPrioridad,
        actualizarFechaVencimiento,
        reordenarTareas,
    };
}
