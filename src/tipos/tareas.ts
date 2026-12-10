
export type Prioridad = 'baja' | 'media' | 'alta';

export interface Tarea {
    id: string;
    usuarioId: string;
    titulo: string;
    descripcion: string;
    completada: boolean;
    creadaEn: number;

    prioridad?: Prioridad;
    fechaVencimiento?: string | null;
    orden?: number;
}

export type NuevaTarea = Pick<
    Tarea,
    'titulo' | 'descripcion'
> & {
    prioridad?: Prioridad;
    fechaVencimiento?: string | null;
};
