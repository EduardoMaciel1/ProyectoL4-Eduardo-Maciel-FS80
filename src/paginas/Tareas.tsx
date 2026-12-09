import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTareas } from '../hooks/useTareas';
import { cerrarSesion } from '../servicios/authServicio';
import { FormularioTarea } from '../componentes/FormularioTarea';
import { ListaTareas } from '../componentes/ListaTareas';

export function Tareas() {
    const { usuario } = useAuth();
    const navigate = useNavigate();
    const {
        tareas,
        cargando,
        error,
        agregarTarea,
        alternarCompletada,
        editarTarea,
        borrarTarea,
    } = useTareas(usuario?.uid);

    async function manejarLogout() {
        await cerrarSesion();
        navigate('/login', { replace: true });
    }

    return (
        <main>
            <header>
                <h1>Mis tareas</h1>
                <div>
                    <span>{usuario?.email}</span>
                    <button type="button" onClick={manejarLogout}>
                        Cerrar sesión
                    </button>
                </div>
            </header>

            <section>
                <h2>Nueva tarea</h2>
                <FormularioTarea onCrear={agregarTarea} />
            </section>

            {error && <p role="alert">{error}</p>}

            <section>
                <h2>Listado de tareas</h2>
                {cargando ? (
                    <p>Cargando tareas...</p>
                ) : (
                    <ListaTareas
                        tareas={tareas}
                        onAlternarCompletada={alternarCompletada}
                        onEditar={editarTarea}
                        onEliminar={borrarTarea}
                    />
                )}
            </section>
        </main>
    );
}