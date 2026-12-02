import React from 'react';
import { NavLink } from 'react-router-dom';
import { Backpack, Compass, Globe, Map as MapIcon, ShieldAlert } from 'lucide-react';
import './MobileBottomNav.css';

const MobileBottomNav = () => {
  return (
    <nav className="mobile-bottom-nav" aria-label="Navegação rápida celular">
      <NavLink to="/" end className="mbn-item">
        <Compass size={20} strokeWidth={2} />
        <span>Início</span>
      </NavLink>
      <NavLink to="/explorar" className="mbn-item mbn-featured">
        <Globe size={21} strokeWidth={2} />
        <span>3D Earth</span>
      </NavLink>
      <NavLink to="/trilhas" className="mbn-item">
        <MapIcon size={20} strokeWidth={2} />
        <span>Trilhas</span>
      </NavLink>
      <NavLink to="/planejar" className="mbn-item">
        <Backpack size={20} strokeWidth={2} />
        <span>Planejar</span>
      </NavLink>
      <NavLink to="/emergencia" className="mbn-item mbn-sos">
        <ShieldAlert size={20} strokeWidth={2} />
        <span>SOS</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
