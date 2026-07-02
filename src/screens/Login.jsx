import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import ScreenHeader from '../components/ScreenHeader';

export default function Login() {
  const { schools, users, createUser, login } = useApp();
  const [schoolId, setSchoolId] = useState('');
  const [mode, setMode] = useState('select');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const schoolUsers = users.filter((u) => u.schoolId === schoolId);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !schoolId) return;
    createUser({ firstName, lastName, schoolId });
  };

  return (
    <div className="screen" style={{ paddingBottom: 24 }}>
      <ScreenHeader title="Tere tulemast" />

      <div className="card" style={{ marginBottom: 16 }}>
        <p style={{ fontWeight: 700, marginBottom: 10 }}>Vali oma kool</p>
        <select
          className="text-input"
          value={schoolId}
          onChange={(e) => {
            setSchoolId(e.target.value);
            setMode('select');
          }}
        >
          <option value="">-- vali kool --</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {schoolId && (
        <div className="card" style={{ marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={mode === 'select' ? 'pill-button' : 'pill-button secondary'}
              style={{ flex: 1 }}
              onClick={() => setMode('select')}
            >
              Minu konto
            </button>
            <button
              type="button"
              className={mode === 'create' ? 'pill-button' : 'pill-button secondary'}
              style={{ flex: 1 }}
              onClick={() => setMode('create')}
            >
              Uus konto
            </button>
          </div>

          {mode === 'select' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {schoolUsers.length === 0 && (
                <p className="empty-state" style={{ padding: 12 }}>
                  Selles koolis pole veel õpilasi. Loo uus konto.
                </p>
              )}
              {schoolUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => login(u.id)}
                  className="picker-row"
                >
                  <Avatar firstName={u.firstName} lastName={u.lastName} size={40} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 600 }}>
                      {u.firstName} {u.lastName}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>Reiting {Math.round(u.rating)}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {mode === 'create' && (
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                className="text-input"
                placeholder="Eesnimi"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <input
                className="text-input"
                placeholder="Perekonnanimi"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              <button type="submit" className="pill-button">
                Loo konto
              </button>
            </form>
          )}
        </div>
      )}

      <Link
        to="/admin/koolid"
        style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13, marginTop: 'auto', paddingTop: 20 }}
      >
        Halda koole (admin)
      </Link>
    </div>
  );
}
