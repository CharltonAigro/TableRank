import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function BottomNav() {
  const { matches, currentUser } = useApp();

  const pendingCount = currentUser
    ? matches.filter((m) => m.status === 'pending' && m.playerBId === currentUser.id).length
    : 0;

  return (
    <nav className="bottom-nav">
      <NavLink to="/edetabel" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="nav-icon">🏆</span>
        Edetabel
      </NavLink>
      <NavLink to="/lisa-mang" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="nav-icon">+</span>
        Lisa mäng
      </NavLink>
      <NavLink to="/ootel" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="nav-icon" style={{ position: 'relative' }}>
          ⏳
          {pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
        </span>
        Ootel
      </NavLink>
      <NavLink to="/profiil" className={({ isActive }) => (isActive ? 'active' : '')}>
        <span className="nav-icon">👤</span>
        Profiil
      </NavLink>
    </nav>
  );
}
