import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import BottomNav from './components/BottomNav';
import Login from './screens/Login';
import Leaderboard from './screens/Leaderboard';
import AddMatch from './screens/AddMatch';
import PendingMatches from './screens/PendingMatches';
import Profile from './screens/Profile';
import AdminSchools from './screens/AdminSchools';
import './App.css';

function AppShell() {
  const { currentUser } = useApp();

  if (!currentUser) {
    return (
      <Routes>
        <Route path="/admin/koolid" element={<AdminSchools />} />
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/edetabel" element={<Leaderboard />} />
        <Route path="/lisa-mang" element={<AddMatch />} />
        <Route path="/ootel" element={<PendingMatches />} />
        <Route path="/profiil" element={<Profile />} />
        <Route path="/admin/koolid" element={<AdminSchools />} />
        <Route path="*" element={<Navigate to="/edetabel" replace />} />
      </Routes>
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <div className="app-viewport">
          <div className="phone-frame">
            <AppShell />
          </div>
        </div>
      </HashRouter>
    </AppProvider>
  );
}
