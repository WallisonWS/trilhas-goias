import React from 'react';
import { Link } from 'react-router-dom';
import {
  Backpack,
  Globe,
  Map as MapIcon,
  MessageSquare,
  Phone,
  Radio,
  Satellite,
  ShieldAlert
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../context/LanguageContext';
import './Footer.css';

const REGION_LINKS = [
  { id: 'corumba', label: 'Salto Corumbá & Corumbá (GO)' },
  { id: 'veadeiros', label: 'Chapada dos Veadeiros (GO)' },
  { id: 'diamantina', label: 'Chapada Diamantina (BA)' },
  { id: 'canastra', label: 'Serra da Canastra & Capitólio (MG)' },
  { id: 'rj_serra', label: 'Serra dos Órgãos & Ilha Grande (RJ)' },
  { id: 'sul_canions', label: 'Cânions do Sul & Urubici (RS/SC)' },
  { id: 'iguacu', label: 'Cataratas do Iguaçu (PR)' },
  { id: 'jalapao', label: 'Jalapão & Lençóis (TO/MA)' }
];

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand-link">
            <BrandLogo size={46} animated />
            <div>
              <strong>Trilhas Brasil</strong>
              <span>{t('footer.brandSub')}</span>
            </div>
          </Link>
          <p className="footer-desc">{t('footer.desc')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem' }}>
            <div className="footer-apis-pill">
              <Satellite size={14} />
              <span>{t('footer.apisPill')}</span>
            </div>
            <LanguageSwitcher />
          </div>
        </div>

        <div className="footer-col">
          <h4>{t('footer.regionsTitle')}</h4>
          <ul>
            {REGION_LINKS.map((r) => (
              <li key={r.id}>
                <Link to={`/explorar?regiao=${r.id}`}>{r.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t('footer.toolsTitle')}</h4>
          <ul>
            <li>
              <Link to="/explorar">
                <Globe size={14} /> {t('footer.toolEarth')}
              </Link>
            </li>
            <li>
              <Link to="/trilhas">
                <MapIcon size={14} /> {t('footer.toolCatalog')}
              </Link>
            </li>
            <li>
              <Link to="/planejar">
                <Backpack size={14} /> {t('footer.toolPlanner')}
              </Link>
            </li>
            <li>
              <Link to="/gravar">
                <Radio size={14} /> {t('footer.toolRecord')}
              </Link>
            </li>
            <li>
              <Link to="/forum">
                <MessageSquare size={14} /> {t('footer.toolForum')}
              </Link>
            </li>
            <li>
              <Link to="/emergencia">
                <ShieldAlert size={14} /> {t('footer.toolSos')}
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>{t('footer.rescueTitle')}</h4>
          <div className="footer-sos-box">
            <a href="tel:193" className="footer-sos-row">
              <Phone size={14} />
              <span>{t('footer.fireDept')}</span>
              <strong className="mono">193</strong>
            </a>
            <a href="tel:192" className="footer-sos-row">
              <Phone size={14} />
              <span>{t('footer.samu')}</span>
              <strong className="mono">192</strong>
            </a>
            <a href="tel:190" className="footer-sos-row">
              <Phone size={14} />
              <span>{t('footer.police')}</span>
              <strong className="mono">190</strong>
            </a>
          </div>
          <p className="footer-note">{t('footer.gpxNote')}</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>{t('footer.copyright', { year: new Date().getFullYear() })}</span>
          <span>{t('footer.coverage')}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
