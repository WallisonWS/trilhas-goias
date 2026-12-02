import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Backpack,
  Compass,
  Crown,
  Globe,
  LogOut,
  Map as MapIcon,
  Menu,
  MessageSquare,
  Radio,
  ShieldAlert,
  User,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AmbientSoundToggle from './AmbientSoundToggle';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-badge">
            <Compass size={20} strokeWidth={2.1} />
          </span>
          <span className="brand-wordmark">
            <span className="brand-text">Trilhas Brasil</span>
            <span className="brand-sub">BRASIL EARTH 3D • 27 UFs</span>
          </span>
        </Link>

        <div className="mobile-header-controls">
          <AmbientSoundToggle compact />
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <nav className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`} aria-label="Navegação principal">
          <div className="navbar-links">
            <NavLink to="/explorar" className="nav-link" onClick={closeMenu}>
              <Globe size={16} strokeWidth={1.9} />
              <span>Explorar 3D</span>
            </NavLink>
            <NavLink to="/trilhas" className="nav-link" onClick={closeMenu}>
              <MapIcon size={16} strokeWidth={1.9} />
              <span>Trilhas</span>
            </NavLink>
            <NavLink to="/planejar" className="nav-link" onClick={closeMenu}>
              <Backpack size={16} strokeWidth={1.9} />
              <span>Planejar</span>
            </NavLink>
            <NavLink to="/gravar" className="nav-link" onClick={closeMenu}>
              <Radio size={16} strokeWidth={1.9} />
              <span>Gravar GPS</span>
            </NavLink>
            <NavLink to="/forum" className="nav-link" onClick={closeMenu}>
              <MessageSquare size={16} strokeWidth={1.9} />
              <span>Fórum</span>
              <span
                aria-hidden="true"
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 0 3px rgba(16,185,129,0.28)',
                  display: 'inline-block'
                }}
              />
            </NavLink>
            <NavLink to="/emergencia" className="nav-link nav-sos" onClick={closeMenu}>
              <ShieldAlert size={16} strokeWidth={2.1} />
              <span>SOS</span>
            </NavLink>
          </div>

          <div className="navbar-actions">
            <AmbientSoundToggle compact className="desktop-sound-toggle" />
            <NavLink to="/premium" className="nav-link nav-pro-link" onClick={closeMenu}>
              <Crown size={15} strokeWidth={2} />
              <span>PRO</span>
            </NavLink>

            {isAuthenticated ? (
              <>
                <Link to="/perfil" className="nav-link nav-user-link" onClick={closeMenu}>
                  <User size={16} />
                  <span>{user?.nome?.split(' ')[0] || 'Perfil'}</span>
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm nav-auth-btn">
                  <LogOut size={15} />
                  <span>Sair</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/perfil" className="nav-link" onClick={closeMenu}>
                  <User size={16} />
                  <span>Perfil</span>
                </Link>
                <Link to="/login" className="btn btn-outline btn-sm nav-auth-btn" onClick={closeMenu}>
                  Entrar
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
