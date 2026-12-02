# Trilhas Brasil — Google Earth 3D HD, Cachoeiras & Hospedagens

Plataforma web e mobile-first para explorar **trilhas, cachoeiras, parques nacionais, cavernas e pousadas em todos os 27 estados do Brasil** (com curadoria aprofundada em **Goiás / Salto Corumbá / Chapada dos Veadeiros** + **Chapada Diamantina**, **Serra da Canastra**, **Capitólio**, **Serra dos Órgãos**, **Ilha Grande**, **Mantiqueira**, **Caparaó**, **Cânions do Sul**, **Cataratas do Iguaçu**, **Jalapão**, **Lençóis Maranhenses**, **Bonito**, **Fernando de Noronha** e **Amazônia**).

- **Aplicação Web ao Vivo:** https://wallisonws.github.io/trilhas-goias/
- **Modo Híbrido (Online + Local-First):** opera 100% no navegador com APIs geográficas abertas sem necessidade de chave de API, além de backend opcional Node.js/Express/MongoDB.

---

## Principais Recursos & Tecnologia 3D

- **Gráficos 3D Realistas (`Three.js` PBR + ACESFilmic + Sky Dome GLSL):** terreno procedural suave de alta resolução com estratos rochosos, floresta instanciada (240+ árvores nativas), rio reflexivo com correnteza independente, cachoeira dupla volumétrica com espuma de poço, aves planando, nuvens, sol/lua dinâmicos (`Amanhecer` / `Pôr do Sol` / `Noite`) e **Som da Natureza** (Web Audio API).
- **Central Ao Vivo & Fórum Diário (`/forum`):** notícias reais atualizadas no dia a dia (**AltaMontanha**, **((o))eco** e **Agência Brasil**), **alertas meteorológicos oficiais do INMET** em tempo real, **boletim climático e risco de cabeça d'água em 12 polos do Brasil** (Open-Meteo), comunidade com botão *"Debater no Fórum"* e chat multi-salas sincronizado ao vivo.
- **Explorador 3D Estilo Google Earth (`/explorar`):** motor WebGL **MapLibre GL JS v6 + AWS Terrarium DEM 3D + Hillshade Sombreado**, tiles **Google Satélite Retina HD (`scale=2`)**, **Esri Maxar HD**, exagero altimétrico `1x/2x/3x`, **Modo Cinema**, **Tour Aéreo 3D Narrado (10 paradas pelo Brasil)**, filtro por Estado (27 UFs) e perfil altimétrico DEM instantâneo.
- **Super Imersivo para Celular:** dock flutuante nativo (`MobileBottomNav`), bottom-sheet expansível no mapa 3D, carrosséis touch-snap horizontais, `100dvh` + `safe-area-inset` e controles compactos por ícones.
- **Hospedagens Perto de Cada Cachoeira + Parceiros:** pousadas, chalés, hotéis fazenda e eco-campings curados por destino + descoberta ao vivo via **OpenStreetMap Overpass** em um raio de 20 km + fluxo **"Anuncie sua Hospedagem"** para atrair negócios locais.
- **Planejador de Expedição (`/planejar`):** gerador de roteiros multi-dia pelo Brasil, calculadora de tempo/água/calorias (**Regra de Naismith**) e checklist de mochila salvo automaticamente.
- **Catálogo Nacional (`/trilhas`) & Passaporte (`/perfil`):** **228+ trilhas curadas nos 27 estados** com fotos reais verificadas, comparador lado a lado (até 3 trilhas), busca OSM ao vivo nos **5.570 municípios do Brasil**, check-in no **Passaporte Trilhas Brasil**, gravador GPS `.gpx` e Central **SOS**.

---

## Como Rodar Localmente

### Frontend (React + Vite + Three.js + MapLibre GL v6 + Leaflet)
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
├── frontend/    # Aplicação React + Vite + Three.js + MapLibre 3D + Leaflet
└── docs/        # Build estático publicado no GitHub Pages
```

Licença MIT — mantido por [@WallisonWS](https://github.com/WallisonWS).
