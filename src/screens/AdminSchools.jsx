import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';

export default function AdminSchools() {
  const { schools, users, addSchool } = useApp();
  const [name, setName] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSchool(name);
    setName('');
  };

  return (
    <div className="screen">
      <ScreenHeader title="Koolide haldus" />

      <form onSubmit={handleAdd} className="card" style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          className="text-input"
          placeholder="Uue kooli nimi"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="pill-button">
          Lisa
        </button>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {schools.map((s) => (
          <div key={s.id} className="card" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 600 }}>{s.name}</span>
            <span style={{ color: 'var(--muted)' }}>
              {users.filter((u) => u.schoolId === s.id).length} õpilast
            </span>
          </div>
        ))}
      </div>

      <Link to="/" style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13, marginTop: 24 }}>
        ← Tagasi
      </Link>
    </div>
  );
}
