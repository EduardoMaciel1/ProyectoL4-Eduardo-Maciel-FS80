
import { NavLink } from 'react-router-dom';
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
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) =>
                            `sidebar-link${isActive ? ' active' : ''}`
                        }
                    >
                        <span>▦</span>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/tareas"
                        className={({ isActive }) =>
                            `sidebar-link${isActive ? ' active' : ''}`
                        }
                    >
                        <span>✓</span>
                        Mis tareas
                    </NavLink>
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
