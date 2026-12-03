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
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand-link">
            <BrandLogo size={46} animated />
            <div>
              <strong>Trilhas Brasil</strong>
              <span>Guia 3D Nacional de Ecoturismo</span>
            </div>
          </Link>
          <p className="footer-desc">
            Guia independente de ecoturismo e navegação 3D para os 27 estados do Brasil: trilhas reais, cachoeiras, hospedagens próximas, altimetria de satélite e relatos da comunidade.
          </p>
          <div className="footer-apis-pill">
            <Satellite size={14} />
            <span>Mapas abertos IBGE • OpenStreetMap • Relevo 3D HD • INMET</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Regiões no Mapa 3D</h4>
          <ul>
            {REGION_LINKS.map((r) => (
              <li key={r.id}>
                <Link to={`/explorar?regiao=${r.id}`}>{r.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Ferramentas</h4>
          <ul>
            <li>
              <Link to="/explorar">
                <Globe size={14} /> Brasil Earth 3D (Satélite HD)
              </Link>
            </li>
            <li>
              <Link to="/trilhas">
                <MapIcon size={14} /> Catálogo &amp; Busca Ao Vivo
              </Link>
            </li>
            <li>
              <Link to="/planejar">
                <Backpack size={14} /> Planejador de Expedição
              </Link>
            </li>
            <li>
              <Link to="/gravar">
                <Radio size={14} /> Gravador GPS &amp; GPX
              </Link>
            </li>
            <li>
              <Link to="/forum">
                <MessageSquare size={14} /> Comunidade &amp; Chat
              </Link>
            </li>
            <li>
              <Link to="/emergencia">
                <ShieldAlert size={14} /> Central SOS Trilhas
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Resgate no Brasil</h4>
          <div className="footer-sos-box">
            <a href="tel:193" className="footer-sos-row">
              <Phone size={14} />
              <span>Corpo de Bombeiros</span>
              <strong className="mono">193</strong>
            </a>
            <a href="tel:192" className="footer-sos-row">
              <Phone size={14} />
              <span>SAMU Emergência</span>
              <strong className="mono">192</strong>
            </a>
            <a href="tel:190" className="footer-sos-row">
              <Phone size={14} />
              <span>Polícia Militar</span>
              <strong className="mono">190</strong>
            </a>
          </div>
          <p className="footer-note">
            Baixe sempre o arquivo <code>.gpx</code> antes de entrar em trechos sem sinal de celular.
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {new Date().getFullYear()} Trilhas Brasil • Comunidade Aberta de Ecoturismo</span>
          <span>27 Estados &amp; 5.570 Municípios do Brasil via OpenStreetMap &amp; IBGE</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
