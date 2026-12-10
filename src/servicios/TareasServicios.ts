
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    updateDoc,
    where,
    type FirestoreError,
} from 'firebase/firestore';

import { db } from './firebase';
import type { NuevaTarea, Tarea } from '../tipos/tareas';

const COLECCION_TAREAS = 'tareas';

export function suscribirTareasPorUsuario(
    usuarioId: string,
    onDatos: (tareas: Tarea[]) => void,
    onError: (error: FirestoreError) => void
) {
    const consulta = query(
        collection(db, COLECCION_TAREAS),
        where('usuarioId', '==', usuarioId)
    );

    return onSnapshot(
        consulta,
        (snapshot) => {
            const tareas: Tarea[] = snapshot.docs.map((documento) => {
                const datos = documento.data();

                return {
                    id: documento.id,
                    usuarioId: String(datos.usuarioId ?? usuarioId),
                    titulo: String(datos.titulo ?? ''),
                    descripcion: String(datos.descripcion ?? ''),
                    completada: Boolean(datos.completada),
                    creadaEn: Number(datos.creadaEn ?? 0),


                    prioridad: datos.prioridad ?? 'media',
                    fechaVencimiento: datos.fechaVencimiento ?? null,
                    orden: Number(datos.orden ?? 0),
                };
            });


            tareas.sort((a, b) => b.creadaEn - a.creadaEn);

            onDatos(tareas);
        },
        onError
    );
}

export async function crearTarea(
    usuarioId: string,
    nuevaTarea: NuevaTarea
): Promise<void> {
    await addDoc(collection(db, COLECCION_TAREAS), {
        usuarioId,
        titulo: nuevaTarea.titulo.trim(),
        descripcion: nuevaTarea.descripcion.trim(),
        completada: false,
        creadaEn: Date.now(),

        prioridad: nuevaTarea.prioridad ?? 'media',
        fechaVencimiento: nuevaTarea.fechaVencimiento ?? null,
        orden: Date.now(),
    });
}

export async function actualizarTarea(
    tareaId: string,
    cambios: Partial<
        Pick<
            Tarea,
            | 'titulo'
            | 'descripcion'
            | 'completada'
            | 'prioridad'
            | 'fechaVencimiento'
            | 'orden'
        >
    >
): Promise<void> {
    const referencia = doc(db, COLECCION_TAREAS, tareaId);

    await updateDoc(referencia, cambios);
}

export async function eliminarTarea(
    tareaId: string
): Promise<void> {
    const referencia = doc(db, COLECCION_TAREAS, tareaId);

    await deleteDoc(referencia);
}
