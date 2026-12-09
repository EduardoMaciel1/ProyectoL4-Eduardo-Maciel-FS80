export interface Tarea {
    id: string;
    usuarioId: string;
    titulo: string;
    descripcion: string;
    completada: boolean;
    creadaEn: number;
}

export type NuevaTarea = Pick<Tarea, "titulo" | "descripcion">;