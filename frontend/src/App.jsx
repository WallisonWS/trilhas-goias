import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import ScrollToTopButton from './components/ScrollToTopButton';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TrailCatalog from './pages/TrailCatalog';
import TrailDetailsAdvanced from './pages/TrailDetailsAdvanced';
import TrailMap from './pages/TrailMap';
import Profile from './pages/Profile';
import Forum from './pages/Forum';
import Emergency from './pages/Emergency';
import Explore from './pages/Explore';
import Record from './pages/Record';
import Premium from './pages/Premium';
import ExpeditionPlanner from './pages/ExpeditionPlanner';
import './App.css';

function AppShell() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);
  const hideFooter =
    location.pathname === '/explorar' ||
    location.pathname === '/gravar' ||
    location.pathname.endsWith('/mapa');
  const hideMobileDock =
    location.pathname === '/gravar' ||
    location.pathname.endsWith('/mapa');

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/trilhas" element={<TrailCatalog />} />
          <Route path="/trilhas/:id" element={<TrailDetailsAdvanced />} />
          <Route path="/trilhas/:id/mapa" element={<TrailMap />} />
          <Route path="/explorar" element={<Explore />} />
          <Route path="/planejar" element={<ExpeditionPlanner />} />
          <Route path="/gravar" element={<Record />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/emergencia" element={<Emergency />} />
          <Route path="/premium" element={<Premium />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideFooter && <Footer />}
      <ScrollToTopButton hidden={hideFooter} />
      {!hideMobileDock && <MobileBottomNav />}
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <AppShell />
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
