import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import ScreenHeader from '../components/ScreenHeader';

function formatSets(sets) {
  return sets.map((s) => `${s.a}:${s.b}`).join(', ');
}

export default function PendingMatches() {
  const { matches, users, currentUser, confirmMatch, rejectMatch } = useApp();

  const getUser = (id) => users.find((u) => u.id === id);

  const awaitingMyConfirmation = matches.filter(
    (m) => m.status === 'pending' && m.playerBId === currentUser.id
  );
  const awaitingOpponent = matches.filter(
    (m) => m.status === 'pending' && m.playerAId === currentUser.id
  );

  return (
    <div className="screen">
      <ScreenHeader title="Ootel" />

      <p style={{ fontWeight: 700, marginBottom: 10 }}>Sinu kinnitust ootavad</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        {awaitingMyConfirmation.length === 0 && (
          <p className="empty-state" style={{ padding: 12 }}>
            Ühtegi kinnitamist ootavat mängu ei ole.
          </p>
        )}
        {awaitingMyConfirmation.map((m) => {
          const opponent = getUser(m.playerAId);
          return (
            <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar firstName={opponent.firstName} lastName={opponent.lastName} size={40} />
                <div>
                  <div style={{ fontWeight: 600 }}>
                    {opponent.firstName} {opponent.lastName} lisas mängu
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--muted)' }}>Seis: {formatSets(m.sets)}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="pill-button" style={{ flex: 1 }} onClick={() => confirmMatch(m.id)}>
                  Kinnita
                </button>
                <button
                  type="button"
                  className="pill-button secondary"
                  style={{ flex: 1 }}
                  onClick={() => rejectMatch(m.id)}
                >
                  Lükka tagasi
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ fontWeight: 700, marginBottom: 10 }}>Sinu lisatud, ootab vastase kinnitust</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {awaitingOpponent.length === 0 && (
          <p className="empty-state" style={{ padding: 12 }}>
            Ei oota kellegi kinnitust.
          </p>
        )}
        {awaitingOpponent.map((m) => {
          const opponent = getUser(m.playerBId);
          return (
            <div
              key={m.id}
              className="card"
              style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: 0.8 }}
            >
              <Avatar firstName={opponent.firstName} lastName={opponent.lastName} size={40} />
              <div>
                <div style={{ fontWeight: 600 }}>
                  vs {opponent.firstName} {opponent.lastName}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>Seis: {formatSets(m.sets)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
