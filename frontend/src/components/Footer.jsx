import React from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Globe,
  Map as MapIcon,
  MessageSquare,
  Phone,
  Radio,
  Satellite,
  ShieldAlert
} from 'lucide-react';
import './Footer.css';

const REGION_LINKS = [
  { id: 'veadeiros', label: 'Chapada dos Veadeiros' },
  { id: 'pireneus', label: 'Pirenópolis & Pireneus' },
  { id: 'itiquira', label: 'Formosa & Salto do Itiquira' },
  { id: 'terraronca', label: 'Parque de Terra Ronca' },
  { id: 'caldas', label: 'Serra de Caldas Novas' },
  { id: 'emas', label: 'Parque Nacional das Emas' }
];

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand-link">
            <span className="footer-brand-badge">
              <Compass size={20} strokeWidth={2.1} />
            </span>
            <div>
              <strong>Trilhas de Goiás</strong>
              <span>Cerrado Earth 3D &amp; Guia Aberto</span>
            </div>
          </Link>
          <p className="footer-desc">
            Plataforma aberta de ecoturismo e navegação para todo o estado de Goiás: trilhas reais, relevo 3D Copernicus/Terrarium, fotos verificadas e captura aérea de satélite.
          </p>
          <div className="footer-apis-pill">
            <Satellite size={14} />
            <span>Dados abertos: IBGE • OSM Overpass • MapLibre 3D • MET Norway</span>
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
                <Globe size={14} /> Google Earth 3D Goiás
              </Link>
            </li>
            <li>
              <Link to="/trilhas">
                <MapIcon size={14} /> Catálogo &amp; Busca Ao Vivo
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
          <h4>Resgate em Goiás</h4>
          <div className="footer-sos-box">
            <a href="tel:193" className="footer-sos-row">
              <Phone size={14} />
              <span>Bombeiros GO</span>
              <strong className="mono">193</strong>
            </a>
            <a href="tel:192" className="footer-sos-row">
              <Phone size={14} />
              <span>SAMU Emergência</span>
              <strong className="mono">192</strong>
            </a>
            <a href="tel:190" className="footer-sos-row">
              <Phone size={14} />
              <span>PM-GO</span>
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
          <span>© {new Date().getFullYear()} Trilhas de Goiás • Comunidade Aberta do Cerrado</span>
          <span>246 Municípios de Goiás cobertos via API IBGE &amp; OpenStreetMap</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
