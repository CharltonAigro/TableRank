import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import ScreenHeader from '../components/ScreenHeader';

function isValidSet(set) {
  const a = Number(set.a);
  const b = Number(set.b);
  if (Number.isNaN(a) || Number.isNaN(b) || a === b) return false;
  return Math.max(a, b) >= 11 && Math.abs(a - b) >= 2;
}

function PlayerColumn({ user, placeholder, onPick }) {
  if (!user) {
    return (
      <div className="player-col">
        <span className="player-rating">—</span>
        <button type="button" className="avatar avatar-add" onClick={onPick}>
          +
        </button>
        <span className="player-name">{placeholder}</span>
      </div>
    );
  }
  return (
    <div className="player-col">
      <span className="player-rating">{Math.round(user.rating)}</span>
      <Avatar firstName={user.firstName} lastName={user.lastName} size={76} />
      <span className="player-name">{user.firstName}</span>
    </div>
  );
}

export default function AddMatch() {
  const { currentUser, users, submitMatch } = useApp();
  const navigate = useNavigate();

  const [opponentId, setOpponentId] = useState('');
  const [setsToWin, setSetsToWin] = useState(2);
  const [sets, setSets] = useState([{ a: '', b: '' }]);
  const [showPicker, setShowPicker] = useState(false);

  const opponent = users.find((u) => u.id === opponentId) || null;
  const opponentOptions = users.filter(
    (u) => u.schoolId === currentUser.schoolId && u.id !== currentUser.id
  );

  const updateSet = (index, side, value) => {
    setSets((prev) => prev.map((s, i) => (i === index ? { ...s, [side]: value } : s)));
  };

  const addSetRow = () => setSets((prev) => [...prev, { a: '', b: '' }]);
  const removeSetRow = (index) => setSets((prev) => prev.filter((_, i) => i !== index));

  const filledSets = sets.filter((s) => s.a !== '' || s.b !== '');
  const allValid = filledSets.length > 0 && filledSets.every(isValidSet);
  const setsWonA = filledSets.filter((s) => isValidSet(s) && Number(s.a) > Number(s.b)).length;
  const setsWonB = filledSets.filter((s) => isValidSet(s) && Number(s.b) > Number(s.a)).length;
  const matchDecided = setsWonA >= setsToWin || setsWonB >= setsToWin;

  const canConfirm = Boolean(opponent) && allValid && matchDecided;

  const handleConfirm = () => {
    if (!canConfirm) return;
    const cleanSets = filledSets.map((s) => ({ a: Number(s.a), b: Number(s.b) }));
    submitMatch({ opponentId, sets: cleanSets, setsToWin });
    setOpponentId('');
    setSets([{ a: '', b: '' }]);
    setSetsToWin(2);
    navigate('/ootel');
  };

  return (
    <div className="screen">
      <ScreenHeader title="Lisa mäng" />

      <div className="score-panel">
        <div className="score-panel-label">Seis</div>

        <div className="sets-toggle">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              className={setsToWin === n ? 'toggle-chip active' : 'toggle-chip'}
              onClick={() => setSetsToWin(n)}
            >
              {n} setti võiduks
            </button>
          ))}
        </div>

        {sets.map((s, i) => (
          <div className="set-row" key={i}>
            <span className="set-index">{i + 1}.</span>
            <input
              type="number"
              className="set-input"
              value={s.a}
              onChange={(e) => updateSet(i, 'a', e.target.value)}
              placeholder="11"
            />
            <span>:</span>
            <input
              type="number"
              className="set-input"
              value={s.b}
              onChange={(e) => updateSet(i, 'b', e.target.value)}
              placeholder="9"
            />
            {sets.length > 1 && (
              <button type="button" className="set-remove" onClick={() => removeSetRow(i)}>
                ×
              </button>
            )}
          </div>
        ))}

        <button type="button" className="add-set-btn" onClick={addSetRow}>
          + Lisa sett
        </button>
      </div>

      <div className="players-row">
        <PlayerColumn user={currentUser} placeholder="Sina" />
        <span className="vs-label">VS</span>
        <PlayerColumn user={opponent} placeholder="Vali vastane" onPick={() => setShowPicker(true)} />
      </div>

      <button type="button" className="sharp-button confirm-button" disabled={!canConfirm} onClick={handleConfirm}>
        Kinnita
      </button>

      {showPicker && (
        <div className="modal-overlay" onClick={() => setShowPicker(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <p style={{ fontWeight: 700, marginBottom: 12 }}>Vali vastane</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
              {opponentOptions.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="picker-row"
                  onClick={() => {
                    setOpponentId(u.id);
                    setShowPicker(false);
                  }}
                >
                  <Avatar firstName={u.firstName} lastName={u.lastName} size={36} />
                  <span style={{ textAlign: 'left' }}>
                    {u.firstName} {u.lastName}
                  </span>
                  <span style={{ marginLeft: 'auto', color: 'var(--muted)' }}>{Math.round(u.rating)}</span>
                </button>
              ))}
              {opponentOptions.length === 0 && <p className="empty-state">Teisi õpilasi pole veel.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
