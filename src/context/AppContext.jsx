import { createContext, useContext, useEffect, useState } from 'react';
import { applyMatchResult, GLICKO2_DEFAULTS } from '../glicko2';

const STORAGE_KEY = 'pingnigger_state_v1';

const seedState = () => ({
  schools: [
    { id: 'kool-1', name: 'Tallinna Reaalkool' },
    { id: 'kool-2', name: "Tartu Descartes'i Kool" },
  ],
  users: [],
  matches: [],
  currentUserId: null,
});

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    return { ...seedState(), ...parsed };
  } catch {
    return seedState();
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addSchool = (name) => {
    const school = { id: crypto.randomUUID(), name: name.trim() };
    setState((s) => ({ ...s, schools: [...s.schools, school] }));
    return school;
  };

  const createUser = ({ firstName, lastName, schoolId }) => {
    const user = {
      id: crypto.randomUUID(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      schoolId,
      rating: GLICKO2_DEFAULTS.rating,
      rd: GLICKO2_DEFAULTS.rd,
      volatility: GLICKO2_DEFAULTS.volatility,
    };
    setState((s) => ({ ...s, users: [...s.users, user], currentUserId: user.id }));
    return user;
  };

  const login = (userId) => setState((s) => ({ ...s, currentUserId: userId }));
  const logout = () => setState((s) => ({ ...s, currentUserId: null }));

  const submitMatch = ({ opponentId, sets, setsToWin }) => {
    const submitter = state.users.find((u) => u.id === state.currentUserId);
    if (!submitter) return null;
    const match = {
      id: crypto.randomUUID(),
      schoolId: submitter.schoolId,
      playerAId: submitter.id,
      playerBId: opponentId,
      sets,
      setsToWin,
      status: 'pending',
      createdBy: submitter.id,
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      winnerId: null,
    };
    setState((s) => ({ ...s, matches: [...s.matches, match] }));
    return match;
  };

  const confirmMatch = (matchId) => {
    setState((s) => {
      const match = s.matches.find((m) => m.id === matchId);
      if (!match || match.status !== 'pending') return s;

      const playerA = s.users.find((u) => u.id === match.playerAId);
      const playerB = s.users.find((u) => u.id === match.playerBId);
      if (!playerA || !playerB) return s;

      const setsWonA = match.sets.filter((set) => set.a > set.b).length;
      const setsWonB = match.sets.filter((set) => set.b > set.a).length;
      const outcome = setsWonA > setsWonB ? 'A' : 'B';
      const winnerId = outcome === 'A' ? playerA.id : playerB.id;

      const { a: updatedA, b: updatedB } = applyMatchResult(playerA, playerB, outcome);

      const users = s.users.map((u) => {
        if (u.id === playerA.id) return { ...u, ...updatedA };
        if (u.id === playerB.id) return { ...u, ...updatedB };
        return u;
      });

      const matches = s.matches.map((m) =>
        m.id === matchId
          ? { ...m, status: 'confirmed', winnerId, confirmedAt: new Date().toISOString() }
          : m
      );

      return { ...s, users, matches };
    });
  };

  const rejectMatch = (matchId) => {
    setState((s) => ({
      ...s,
      matches: s.matches.map((m) => (m.id === matchId ? { ...m, status: 'rejected' } : m)),
    }));
  };

  const currentUser = state.users.find((u) => u.id === state.currentUserId) || null;

  const value = {
    ...state,
    currentUser,
    addSchool,
    createUser,
    login,
    logout,
    submitMatch,
    confirmMatch,
    rejectMatch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
