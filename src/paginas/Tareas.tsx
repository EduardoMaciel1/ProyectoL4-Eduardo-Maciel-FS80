import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTareas } from '../hooks/useTareas';
import { cerrarSesion } from '../servicios/authServicio';
import { FormularioTarea } from '../componentes/FormularioTarea';
import { ListaTareas } from '../componentes/ListaTareas';
import { Sidebar } from '../componentes/Sidebar';

export function Tareas() {
    const { usuario } = useAuth();
    const navigate = useNavigate();

    const [tema, setTema] = useState<'claro' | 'oscuro'>(() => {
        const temaGuardado = localStorage.getItem('focusflow-tema');
        return temaGuardado === 'oscuro' ? 'oscuro' : 'claro';
    });

    useEffect(() => {
        localStorage.setItem('focusflow-tema', tema);
    }, [tema]);

    const {
        tareasFiltradas,
        cargando,
        error,
        agregarTarea,
        alternarCompletada,
        editarTarea,
        borrarTarea,
        actualizarPrioridad,
        actualizarFechaVencimiento,
        reordenarTareas,
        filtro,
        setFiltro,
        orden,
        setOrden,
        estadisticas,
    } = useTareas(usuario?.uid);

    function cambiarTema() {
        setTema((temaActual) => (temaActual === 'claro' ? 'oscuro' : 'claro'));
    }

    async function manejarReordenar(tareasOrdenadas: typeof tareasFiltradas) {
        setOrden('manual');
        await reordenarTareas(tareasOrdenadas);
    }

    async function manejarLogout() {
        await cerrarSesion();
        navigate('/login', { replace: true });
    }

    const nombreUsuario =
        usuario?.displayName?.trim() ||
        usuario?.email?.split('@')[0] ||
        'tu espacio';

    return (
        <div className="app-layout" data-theme={tema}>
            <Sidebar
                tema={tema}
                onCambiarTema={cambiarTema}
                onCerrarSesion={manejarLogout}
            />

            <main className="app-shell">
                <header className="app-header">
                    <div>
                        <h1>Hola, {nombreUsuario}</h1>
                        <p>Organizá tus tareas, prioridades y avances del día.</p>
                    </div>

                    <div className="header-badge">
                        <span>{estadisticas.completadas} de {estadisticas.total} completadas</span>
                    </div>
                </header>

                <section className="dashboard-stats" aria-label="Resumen de tareas">
                    <article className="stat-card stat-card--total">
                        <span>Total de tareas</span>
                        <strong>{estadisticas.total}</strong>
                    </article>

                    <article className="stat-card stat-card--pending">
                        <span>Pendientes</span>
                        <strong>{estadisticas.pendientes}</strong>
                    </article>

                    <article className="stat-card stat-card--done">
                        <span>Completadas</span>
                        <strong>{estadisticas.completadas}</strong>
                    </article>

                    <article className="stat-card stat-card--progress">
                        <span>Progreso</span>
                        <strong>{estadisticas.porcentajeCompletado}%</strong>
                        <div className="progress-track" aria-hidden="true">
                            <div
                                className="progress-fill"
                                style={{ width: `${estadisticas.porcentajeCompletado}%` }}
                            />
                        </div>
                    </article>
                </section>

                <section className="task-form-card">
                    <h2>Nueva tarea</h2>
                    <FormularioTarea onCrear={agregarTarea} />
                </section>

                {error && (
                    <div className="alert-error" role="alert">
                        {error}
                    </div>
                )}

                <section className="task-list-section">
                    <div className="task-list-header">
                        <h2>Mis tareas</h2>

                        <div className="task-filters">
                            <select
                                aria-label="Filtrar tareas por estado"
                                className="form-input"
                                value={filtro}
                                onChange={(e) =>
                                    setFiltro(e.target.value as typeof filtro)
                                }
                            >
                                <option value="todas">Todas</option>
                                <option value="pendientes">Pendientes</option>
                                <option value="completadas">Completadas</option>
                            </select>

                            <select
                                aria-label="Ordenar tareas"
                                className="form-input"
                                value={orden}
                                onChange={(e) =>
                                    setOrden(e.target.value as typeof orden)
                                }
                            >
                                <option value="recientes">Más recientes</option>
                                <option value="prioridad">Por prioridad</option>
                                <option value="vencimiento">Por vencimiento</option>
                                <option value="manual">Orden manual</option>
                            </select>
                        </div>
                    </div>

                    {cargando ? (
                        <div className="task-empty">
                            <p>Cargando tareas...</p>
                            <span>Sincronizando con tu cuenta.</span>
                        </div>
                    ) : (
                        <ListaTareas
                            tareas={tareasFiltradas}
                            onAlternarCompletada={alternarCompletada}
                            onEditar={editarTarea}
                            onEliminar={borrarTarea}
                            onActualizarPrioridad={actualizarPrioridad}
                            onActualizarFechaVencimiento={actualizarFechaVencimiento}
                            onReordenar={manejarReordenar}
                        />
                    )}
                </section>
            </main>
        </div>
    );
}