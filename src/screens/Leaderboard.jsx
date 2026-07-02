import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';

export default function Leaderboard() {
  const { users, currentUser } = useApp();

  const schoolUsers = users
    .filter((u) => u.schoolId === currentUser.schoolId)
    .sort((a, b) => b.rating - a.rating);

  return (
    <div className="screen">
      <ScreenHeader title="Edetabel" />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="leaderboard-row leaderboard-head">
          <span>Koht</span>
          <span>Reiting</span>
          <span>Nimi</span>
        </div>
        {schoolUsers.map((u, idx) => (
          <div
            key={u.id}
            className="leaderboard-row"
            style={{ background: u.id === currentUser.id ? 'var(--accent)' : 'transparent' }}
          >
            <span style={{ fontWeight: 700 }}>{idx + 1}</span>
            <span style={{ fontWeight: 700 }}>{Math.round(u.rating)}</span>
            <span>
              {u.firstName} {u.lastName}
            </span>
          </div>
        ))}
        {schoolUsers.length === 0 && <p className="empty-state">Edetabel on tühi.</p>}
      </div>
    </div>
  );
}
