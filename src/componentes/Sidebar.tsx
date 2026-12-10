
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
    tema: 'claro' | 'oscuro';
    onCambiarTema: () => void;
    onCerrarSesion: () => void;
}

export function Sidebar({
    tema,
    onCambiarTema,
    onCerrarSesion,
}: SidebarProps) {
    const { usuario } = useAuth();

    const inicial = usuario?.email?.charAt(0).toUpperCase() ?? 'U';

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="sidebar-logo">F</div>
                <span>FocusFlow</span>
            </div>

            <div className="sidebar-section">
                <span className="sidebar-label">MENÚ PRINCIPAL</span>

                <nav className="sidebar-nav">
                    <a href="/tareas" className="sidebar-link active">
                        <span>▦</span>
                        Dashboard
                    </a>

                    <a href="/tareas" className="sidebar-link">
                        <span>✓</span>
                        Mis tareas
                    </a>
                </nav>
            </div>

            <div className="sidebar-bottom">
                <button
                    type="button"
                    className="sidebar-theme-button"
                    onClick={onCambiarTema}
                >
                    <span>{tema === 'claro' ? '☾' : '☀'}</span>
                    {tema === 'claro' ? 'Modo oscuro' : 'Modo claro'}
                </button>

                <div className="sidebar-profile">
                    <div className="profile-avatar">{inicial}</div>

                    <div className="profile-info">
                        <strong>Mi cuenta</strong>
                        <span>{usuario?.email}</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="sidebar-logout"
                    onClick={onCerrarSesion}
                >
                    Cerrar sesión
                </button>
            </div>
        </aside>
    );
}
