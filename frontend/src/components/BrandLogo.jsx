import React, { useId } from 'react';
import './BrandLogo.css';

/**
 * Official Trilhas Brasil Vector Crest Emblem
 * Features layered Chapada plateau & Serra peaks, animated cascading turquoise waterfall,
 * warm Brazilian sunrise halo, winding golden trail, and precision 4-point North compass star.
 */
const BrandLogo = ({ size = 40, animated = true, className = '' }) => {
  const uid = useId().replace(/:/g, '');

  return (
    <span
      className={`tb-brand-logo ${animated ? 'tb-logo-animated' : ''} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" width={size} height={size} fill="none" className="tb-logo-svg">
        <defs>
          <radialGradient id={`${uid}-sky`} cx="50%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#f59e0b" stopOpacity="0.74" />
            <stop offset="68%" stopColor="#0b3b24" />
            <stop offset="100%" stopColor="#05190f" />
          </radialGradient>
          <linearGradient id={`${uid}-ring`} x1="12" y1="10" x2="108" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id={`${uid}-left`} x1="20" y1="44" x2="62" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="55%" stopColor="#0a3d25" />
            <stop offset="100%" stopColor="#051f12" />
          </linearGradient>
          <linearGradient id={`${uid}-right`} x1="96" y1="36" x2="58" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="52%" stopColor="#047857" />
            <stop offset="100%" stopColor="#062818" />
          </linearGradient>
          <linearGradient id={`${uid}-water`} x1="60" y1="54" x2="60" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ecfeff" />
            <stop offset="35%" stopColor="#5eead4" />
            <stop offset="75%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
          <linearGradient id={`${uid}-trail`} x1="34" y1="104" x2="80" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <clipPath id={`${uid}-clip`}>
            <circle cx="60" cy="60" r="50" />
          </clipPath>
        </defs>

        <circle cx="60" cy="60" r="57" fill="#04140c" />
        <circle cx="60" cy="60" r="54.5" stroke={`url(#${uid}-ring)`} strokeWidth="2.4" />
        <circle cx="60" cy="60" r="50.5" stroke="rgba(167,243,208,0.28)" strokeWidth="1" />

        <path d="M60 4V9M60 111V116M4 60H9M111 60H116" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" />

        <g clipPath={`url(#${uid}-clip)`}>
          <rect x="8" y="8" width="104" height="104" fill={`url(#${uid}-sky)`} />

          <circle cx="60" cy="39" r="14" fill="#fef3c7" opacity="0.92" className="tb-logo-sun" />
          <circle cx="60" cy="39" r="22" fill="#f59e0b" opacity="0.24" />

          <path d="M8 66 L28 50 L44 56 L60 44 L79 54 L96 46 L114 64 L114 112 L8 112 Z" fill="#0c4a30" opacity="0.72" />

          <path d="M8 58 L38 56 L51 62 L54 90 L8 96 Z" fill={`url(#${uid}-left)`} />
          <path d="M12 58 L38 56 L50 61" stroke="#6ee7b7" strokeWidth="1.3" opacity="0.55" />

          <path d="M114 66 L87 43 L68 58 L65 92 L114 96 Z" fill={`url(#${uid}-right)`} />
          <path d="M87 43 L74 54" stroke="#a7f3d0" strokeWidth="1.5" opacity="0.65" />

          <path d="M55 57 C57 65 55 76 54 89 L66 89 C65 76 63 65 65 57 Z" fill={`url(#${uid}-water)`} />
          <path
            d="M58 58 L57.5 87 M62 58 L62.5 87"
            stroke="#ffffff"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray="6 5"
            className="tb-logo-falls"
          />

          <ellipse cx="60" cy="91" rx="22" ry="7.5" fill="#14b8a6" opacity="0.88" />
          <ellipse cx="60" cy="89.5" rx="13" ry="3.4" fill="#ccfbf1" opacity="0.74" className="tb-logo-mist" />

          <path d="M8 86 Q28 82 46 93 Q36 105 8 112 Z" fill="#041f12" />
          <path d="M114 85 Q92 82 74 93 Q86 106 114 112 Z" fill="#03190f" />
          <path d="M8 99 Q60 92 114 100 L114 114 L8 114 Z" fill="#03160d" />

          <path
            d="M35 111 C42 100 50 98 59 95 C67 92 73 89 79 84"
            stroke={`url(#${uid}-trail)`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M35 111 C42 100 50 98 59 95 C67 92 73 89 79 84"
            stroke="#fef9c3"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeDasharray="3 4"
            opacity="0.92"
          />
        </g>

        <path
          d="M60 12 L62.4 19.6 L70 22 L62.4 24.4 L60 32 L57.6 24.4 L50 22 L57.6 19.6 Z"
          fill="#fef08a"
          stroke="#b45309"
          strokeWidth="0.7"
          className="tb-logo-star"
        />
      </svg>
    </span>
  );
};

export default BrandLogo;
