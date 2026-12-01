# Trilhas de Goiás

Aplicação web e API para explorar trilhas de Goiás (Chapada dos Veadeiros, Pirenópolis, Terra Ronca, Serra Dourada e Formosa) com mapas interativos, gravação GPS com exportação `.gpx`, sistema de emergência SOS, fórum da comunidade e perfil de conquistas.

- **Aplicação Web ao Vivo:** https://wallisonws.github.io/trilhas-goias/
- **Modo Híbrido (Online + Local-First):** funciona conectado ao backend Node.js/Express/MongoDB ou diretamente no navegador via armazenamento local e base de 12 trilhas reais de Goiás.

---

## Funcionalidades

- **Catálogo & Explorador de Mapa (`/trilhas` e `/explorar`):** busca por nome, dificuldade, modalidade (`pedestre`, `ciclismo`, `mista`) e município, com mapa Leaflet interativo.
- **Mapa da Trilha em Tela Cheia (`/trilhas/:id/mapa`):** alternância entre **OpenTopoMap** (curvas de nível) e **OpenStreetMap**, traçado completo, pontos de apoio/água, GPS ao vivo, simulação de caminhada e download de arquivo `.gpx`.
- **Gravador GPS (`/gravar`):** rastreamento em tempo real com distância cumulativa (Haversine), tempo, ritmo e velocidade, pausa/retomada, modo demo e salvamento automático no perfil com exportação GPX.
- **Sistema de Emergência SOS (`/emergencia`):** captura automática de coordenadas GPS, cópia rápida de link do Google Maps, envio direto via **WhatsApp**, lista de contatos pessoais de segurança, telefones úteis de resgate em Goiás (`193`, `192`, `190`, `ICMBio`) e registro de ocorrências.
- **Comunidade (`/forum`) & Perfil (`/perfil`):** feed de relatos, alertas de cabeça d'água, dicas e dúvidas com curtidas e comentários, chat da comunidade e painel pessoal com conquistas do Cerrado e gravações salvas.

---

## Como Rodar Localmente

### Frontend (React + Vite)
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
├── backend/     # API REST Express + Socket.io + modelos Mongoose
├── frontend/    # Aplicação React + Vite + Leaflet + Recharts
└── docs/        # Build estático publicado no GitHub Pages
```

Licença MIT — mantido por [@WallisonWS](https://github.com/WallisonWS).
