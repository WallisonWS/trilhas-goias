import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Compass,
  Crown,
  Download,
  Map as MapIcon,
  Radio,
  Star,
  TrendingUp,
  User
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './Premium.css';

const Premium = () => {
  const [selectedPlan, setSelectedPlan] = useState('annual');
  const [subNotice, setSubNotice] = useState('');

  const features = [
    {
      icon: <MapIcon size={22} />,
      title: 'Navegação ao ar livre',
      description: 'Guie-se por trilhas em todo Goiás com camadas topográficas e satélite offline'
    },
    {
      icon: <Download size={22} />,
      title: 'Mapas & GPX ilimitados',
      description: 'Baixe trilhas completas com elevação para usar sem sinal de celular'
    },
    {
      icon: <TrendingUp size={22} />,
      title: 'Estatísticas avançadas',
      description: 'Análise detalhada de altimetria Copernicus DEM, velocidade e distâncias'
    },
    {
      icon: <Star size={22} />,
      title: 'Apoio à comunidade',
      description: 'Ajude a manter os levantamentos e alertas de segurança em Goiás'
    }
  ];

  const plans = [
    {
      id: 'annual',
      name: '1 Ano',
      price: 3.49,
      originalPrice: 41.90,
      totalPrice: 41.90,
      savings: '50%',
      popular: true,
      billingCycle: '/mês'
    },
    {
      id: 'quarterly',
      name: '3 meses',
      price: 6.97,
      originalPrice: 20.90,
      totalPrice: 20.90,
      savings: null,
      popular: false,
      billingCycle: '/mês'
    }
  ];

  return (
    <div className="premium-page">
      <div className="premium-container">
        <motion.div
          className="premium-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="premium-icon">
            <Crown size={46} />
          </div>
          <h1 className="premium-title">Trilhas de Goiás PRO</h1>
        </motion.div>

        <motion.div
          className="premium-illustration"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <svg viewBox="0 0 400 300" className="navigation-illustration">
            <path d="M0 200 L100 150 L200 180 L300 140 L400 170 L400 300 L0 300 Z" fill="#d1fae5" opacity="0.6" />
            <path d="M50 220 L150 170 L250 200 L350 160 L400 190 L400 300 L0 300 Z" fill="#a7f3d0" opacity="0.6" />
            <path d="M50 250 Q150 200 250 220 T350 200" stroke="#f59e0b" strokeWidth="4" fill="none" strokeDasharray="10,5" />
            <g transform="translate(200, 150)">
              <circle cx="0" cy="0" r="30" fill="#0ea5e9" opacity="0.28" />
              <path d="M0 -15 L10 10 L0 5 L-10 10 Z" fill="#0284c7" />
            </g>
            <circle cx="100" cy="230" r="8" fill="#059669" />
            <circle cx="200" cy="210" r="8" fill="#059669" />
            <circle cx="300" cy="190" r="8" fill="#059669" />
          </svg>
        </motion.div>

        <motion.div
          className="main-feature"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h2>Navegação completa em Goiás</h2>
          <p>Todos os recursos de busca 3D, satélite e GPX já são abertos na comunidade — planos PRO apoiam o projeto</p>
        </motion.div>

        <motion.div
          className="plans-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="plans-grid">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`plan-card ${selectedPlan === plan.id ? 'selected' : ''} ${plan.popular ? 'popular' : ''}`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                {plan.savings && (
                  <div className="savings-badge">
                    ECONOMIZE {plan.savings}
                  </div>
                )}
                {plan.popular && (
                  <div className="popular-badge">
                    Mais Popular
                  </div>
                )}

                <div className="plan-header">
                  <h3>{plan.name}</h3>
                </div>

                <div className="plan-pricing">
                  <div className="price-main">
                    <span className="currency">R$</span>
                    <span className="amount">{plan.price.toFixed(2).replace('.', ',')}</span>
                    <span className="billing">{plan.billingCycle}</span>
                  </div>
                  <div className="price-total">
                    R$ {plan.totalPrice.toFixed(2).replace('.', ',')} faturados
                  </div>
                </div>

                <div className="plan-select">
                  <div className={`radio ${selectedPlan === plan.id ? 'checked' : ''}`}>
                    {selectedPlan === plan.id && <div className="radio-dot"></div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="features-list"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3>Benefícios incluídos:</h3>
          {features.map((feature, index) => (
            <div key={index} className="feature-item">
              <div className="feature-icon">{feature.icon}</div>
              <div className="feature-content">
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
              <Check size={18} className="check-icon" />
            </div>
          ))}
        </motion.div>

        <motion.div
          className="subscribe-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <button
            type="button"
            className="subscribe-btn"
            onClick={() => setSubNotice('Acesso completo ao Google Earth 3D e GPX já liberado gratuitamente!')}
          >
            <Crown size={18} /> Apoiar Projeto / Plano PRO
          </button>
          {subNotice && <p className="alert alert-success" style={{ marginTop: '0.85rem' }}>{subNotice}</p>}
          <p className="terms">
            Recursos geoespaciais abertos sem barreiras para toda a comunidade goiana.
          </p>
        </motion.div>
      </div>

      <div className="bottom-nav-premium">
        <Link to="/explorar" className="nav-item">
          <Compass size={20} />
          <span>Explorar 3D</span>
        </Link>
        <Link to="/gravar" className="nav-item">
          <Radio size={20} />
          <span>Gravar trilha</span>
        </Link>
        <Link to="/perfil" className="nav-item">
          <User size={20} />
          <span>Perfil</span>
        </Link>
        <div className="nav-item active">
          <Crown size={20} />
          <span>PRO</span>
        </div>
      </div>
    </div>
  );
};

export default Premium;
