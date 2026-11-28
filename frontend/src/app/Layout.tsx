import { NavLink, Outlet } from 'react-router';
import { Logo } from '../components/Logo';
import './Layout.css';

export function Layout({ conNavegacion = true }: { conNavegacion?: boolean }) {
  return (
    <>
      <header className="cabecera">
        <Logo />
      </header>
      <main className={conNavegacion ? 'contenido contenido--con-nav' : 'contenido'}>
        <Outlet />
      </main>
      {conNavegacion && (
        <nav className="navegacion" aria-label="Principal">
          <NavLink to="/" end>
            Recibir
          </NavLink>
          <NavLink to="/lotes">Lotes</NavLink>
        </nav>
      )}
    </>
  );
}
