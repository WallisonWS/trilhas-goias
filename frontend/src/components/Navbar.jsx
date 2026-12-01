import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaHiking,
  FaMap,
  FaCompass,
  FaDotCircle,
  FaComments,
  FaExclamationTriangle,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes
} from 'react-icons/fa';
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
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <FaHiking className="brand-icon" />
          <span className="brand-text">Trilhas de Goiás</span>
        </Link>

        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <div className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <div className="navbar-links">
            <NavLink to="/explorar" className="nav-link" onClick={closeMenu}>
              <FaCompass /> Explorar Mapa
            </NavLink>
            <NavLink to="/trilhas" className="nav-link" onClick={closeMenu}>
              <FaMap /> Trilhas
            </NavLink>
            <NavLink to="/gravar" className="nav-link" onClick={closeMenu}>
              <FaDotCircle /> Gravar GPS
            </NavLink>
            <NavLink to="/forum" className="nav-link" onClick={closeMenu}>
              <FaComments /> Fórum
            </NavLink>
            <NavLink to="/emergencia" className="nav-link nav-sos" onClick={closeMenu}>
              <FaExclamationTriangle /> SOS
            </NavLink>
          </div>

          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                <Link to="/perfil" className="nav-link" onClick={closeMenu}>
                  <FaUser /> {user?.nome}
                </Link>
                <button onClick={handleLogout} className="btn btn-outline btn-sm">
                  <FaSignOutAlt /> Sair
                </button>
              </>
            ) : (
              <>
                <Link to="/perfil" className="nav-link" onClick={closeMenu}>
                  <FaUser /> Perfil
                </Link>
                <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu}>
                  Entrar
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
