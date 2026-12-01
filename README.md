# Trilhas de Goiás

Aplicação web e API para explorar trilhas em **todo o estado de Goiás** (Chapada dos Veadeiros, Pirenópolis, Itiquira, Terra Ronca, Caldas Novas, Parque Nacional das Emas, Serra Dourada, Goiânia, Paraúna, Mambaí e Serra da Mesa) com **topografia 3D em Three.js**, **imagens reais de satélite (Google Maps / Google Earth / Esri Maxar)**, busca OSM em tempo real nos **246 municípios do IBGE**, gravação GPS `.gpx` e sistema SOS.

- **Aplicação Web ao Vivo:** https://wallisonws.github.io/trilhas-goias/
- **Modo Híbrido (Online + Local-First):** opera com APIs geográficas abertas sem necessidade de chave de API e com armazenamento local ou backend Node.js/Express/MongoDB.

---

## Funcionalidades & APIs Gratuitas Integradas

- **Hero Topográfico 3D (`Three.js`):** relevo procedural da Chapada e do Cerrado em WebGL com rota GPS luminosa animada e marcadores interativos.
- **Explorador 3D Estilo Google Earth (`/explorar`):** motor WebGL **MapLibre GL JS + AWS Terrarium DEM 3D**, giro 360°, câmera cinemática, camadas **Google Earth Híbrido**, **Google Satélite**, **Esri Maxar HD**, **OpenTopoMap** e painel intuitivo com **56+ trilhas curadas** de todo Goiás.
- **Catálogo em Tempo Real (`/trilhas`, `/trilhas/:id`, `/trilhas/:id/mapa`):** paginado com filtros por categoria, busca OSM via **Photon + Overpass** em todos os **246 municípios do IBGE** e fotos reais geotagueadas via **Wikimedia Commons**.
- **Clima, Altimetria DEM e Rota a Pé (`MET Norway + Open-Meteo + OSRM`):** temperatura, umidade e alertas de cabeça d’água/seca ao vivo, perfil de elevação real Copernicus DEM 90m e roteamento pedonal OSRM.
- **Gravador GPS (`/gravar`), Emergência SOS (`/emergencia`), Fórum (`/forum`) e Perfil (`/perfil`):** exportação `.gpx` offline, envio rápido de coordenadas SOS via WhatsApp (`193`, `192`, `190`, `ICMBio`) e relatos da comunidade.

---

## Como Rodar Localmente

### Frontend (React + Vite + Three.js + Leaflet)
```bash
cd frontend
npm install
npm run dev
```

### Backend (Node.js + Express + MongoDB + Socket.io)
```bash
cd backend
npm install
cp .env.example .env   # configure MONGODB_URI e JWT_SECRET
npm run dev
```

---

## Estrutura

```text
trilhas-goias/
├── backend/     # API REST Express + proxy /api/geo + Socket.io + MongoDB
├── frontend/    # Aplicação React + Vite + Three.js + Leaflet + Recharts
└── docs/        # Build estático publicado no GitHub Pages
```

Licença MIT — mantido por [@WallisonWS](https://github.com/WallisonWS).
