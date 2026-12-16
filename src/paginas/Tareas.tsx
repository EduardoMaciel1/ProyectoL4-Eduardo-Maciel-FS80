import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTareas } from '../hooks/useTareas';
import { cerrarSesion } from '../servicios/authServicio';
import { enviarResumenTareas } from '../servicios/resumenTareasServicio';
import { FormularioTarea } from '../componentes/FormularioTarea';
import { ListaTareas } from '../componentes/ListaTareas';
import { Sidebar } from '../componentes/Sidebar';
import { BannerVerificacionEmail } from '../componentes/BannerVerificacionEmail';

interface TareasProps {
    vista?: 'dashboard' | 'tareas';
}

export function Tareas({ vista = 'dashboard' }: TareasProps) {
    const esSoloTareas = vista === 'tareas';
    const { usuario, emailVerificado, recargarEstadoUsuario } = useAuth();
    const navigate = useNavigate();

    const [tema, setTema] = useState<'claro' | 'oscuro'>(() => {
        const temaGuardado = localStorage.getItem('focusflow-tema');
        return temaGuardado === 'oscuro' ? 'oscuro' : 'claro';
    });
    const [enviandoResumen, setEnviandoResumen] = useState(false);
    const [mensajeResumen, setMensajeResumen] = useState('');
    const [errorResumen, setErrorResumen] = useState(false);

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

    async function manejarEnviarResumen() {
        if (!usuario) return;

        setEnviandoResumen(true);
        setMensajeResumen('');
        setErrorResumen(false);

        try {
            const idToken = await usuario.getIdToken();
            await enviarResumenTareas(idToken);
            setMensajeResumen('Te enviamos el resumen a tu correo.');
        } catch (error) {
            setErrorResumen(true);
            setMensajeResumen(
                error instanceof Error
                    ? error.message
                    : 'No se pudo enviar el resumen. Inténtalo nuevamente.'
            );
        } finally {
            setEnviandoResumen(false);
        }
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
                        <h1>{esSoloTareas ? 'Mis tareas' : `Hola, ${nombreUsuario}`}</h1>
                        <p>
                            {esSoloTareas
                                ? 'Consultá, filtrá y gestioná tus tareas pendientes y completadas.'
                                : 'Organizá tus tareas, prioridades y avances del día.'}
                        </p>
                    </div>

                    <div className="header-actions">
                        <button
                            className="btn-secondary"
                            type="button"
                            onClick={manejarEnviarResumen}
                            disabled={enviandoResumen || cargando || !usuario?.email}
                            aria-busy={enviandoResumen}
                        >
                            {enviandoResumen ? 'Enviando resumen...' : 'Enviar resumen por email'}
                        </button>
                        <div className="header-badge">
                            <span>{estadisticas.completadas} de {estadisticas.total} completadas</span>
                        </div>
                    </div>
                </header>

                {mensajeResumen && (
                    <p
                        className={`email-status${errorResumen ? ' email-status--error' : ''}`}
                        role={errorResumen ? 'alert' : 'status'}
                    >
                        {mensajeResumen}
                    </p>
                )}

                {usuario && !emailVerificado && (
                    <BannerVerificacionEmail
                        usuario={usuario}
                        onRecargarEstado={recargarEstadoUsuario}
                    />
                )}

                {!esSoloTareas && (
                    <>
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
                    </>
                )}

                {error && (
                    <div className="alert-error" role="alert">
                        {error}
                    </div>
                )}

                <section className="task-list-section">
                    <div className="task-list-header">
                        <h2>{esSoloTareas ? 'Listado de tareas' : 'Mis tareas'}</h2>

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