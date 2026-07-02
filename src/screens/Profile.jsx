import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import ScreenHeader from '../components/ScreenHeader';

function formatSets(sets) {
  return sets.map((s) => `${s.a}:${s.b}`).join(', ');
}

export default function Profile() {
  const { currentUser, users, matches, schools, logout } = useApp();

  const school = schools.find((s) => s.id === currentUser.schoolId);

  const history = matches
    .filter(
      (m) =>
        m.status === 'confirmed' &&
        (m.playerAId === currentUser.id || m.playerBId === currentUser.id)
    )
    .sort((a, b) => new Date(b.confirmedAt) - new Date(a.confirmedAt));

  return (
    <div className="screen">
      <ScreenHeader title="Profiil" />

      <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <Avatar firstName={currentUser.firstName} lastName={currentUser.lastName} size={84} />
        <div style={{ fontSize: 18, fontWeight: 700 }}>
          {currentUser.firstName} {currentUser.lastName}
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>{school?.name}</div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>{Math.round(currentUser.rating)}</div>
        <div style={{ color: 'var(--muted)', fontSize: 12 }}>Reiting</div>
        <button type="button" className="pill-button secondary" style={{ width: '100%', marginTop: 8 }} onClick={logout}>
          Logi välja
        </button>
      </div>

      <p style={{ fontWeight: 700, marginBottom: 10 }}>Mänguajalugu</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {history.length === 0 && <p className="empty-state">Kinnitatud mänge veel pole.</p>}
        {history.map((m) => {
          const opponentId = m.playerAId === currentUser.id ? m.playerBId : m.playerAId;
          const opponent = users.find((u) => u.id === opponentId);
          const won = m.winnerId === currentUser.id;
          return (
            <div key={m.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar firstName={opponent.firstName} lastName={opponent.lastName} size={36} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>
                  vs {opponent.firstName} {opponent.lastName}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>Seis: {formatSets(m.sets)}</div>
              </div>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 13,
                  color: won ? '#3a9a3a' : 'var(--danger)',
                }}
              >
                {won ? 'VÕIT' : 'KAOTUS'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
