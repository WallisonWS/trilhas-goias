import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Backpack, Compass, Globe, Map as MapIcon, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './MobileBottomNav.css';

const DOCK_ITEMS = [
  { to: '/', labelKey: 'nav.home', icon: Compass, exact: true },
  { to: '/explorar', label: '3D Earth', icon: Globe, featured: true },
  { to: '/trilhas', labelKey: 'nav.trails', icon: MapIcon },
  { to: '/planejar', labelKey: 'nav.plan', icon: Backpack },
  { to: '/emergencia', labelKey: 'nav.sos', icon: ShieldAlert, sos: true }
];

const MobileBottomNav = () => {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  return (
    <nav className="mobile-bottom-nav" aria-label="Navegação rápida celular">
      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.to
          : pathname === item.to || pathname.startsWith(`${item.to}/`);

        return (
          <Link
            key={item.to}
            to={item.to}
            className={`mbn-item${isActive ? ' active' : ''}${item.featured ? ' mbn-featured' : ''}${item.sos ? ' mbn-sos' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            {isActive && (
              <motion.span
                layoutId="mbnActiveCapsule"
                className={`mbn-active-capsule${item.featured ? ' featured' : ''}${item.sos ? ' sos' : ''}`}
                transition={{ type: 'spring', stiffness: 430, damping: 32 }}
              />
            )}
            <motion.span
              className="mbn-icon-wrap"
              whileTap={{ scale: 0.84 }}
              animate={isActive ? { y: -2, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            >
              <Icon size={item.featured ? 20 : 19} strokeWidth={isActive ? 2.3 : 1.95} />
            </motion.span>
            <span className="mbn-label">{item.labelKey ? t(item.labelKey) : item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
