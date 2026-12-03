import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import './AmbientSoundToggle.css';

const SOUND_LABELS = {
  pt: { on: 'Som: Cachoeira ON', off: 'Som da Natureza', muteTitle: 'Silenciar som ambiente da natureza', playTitle: 'Ativar som ambiente de cachoeira e pássaros' },
  en: { on: 'Waterfall Audio ON', off: 'Nature Sound', muteTitle: 'Mute nature ambient audio', playTitle: 'Play waterfall and birds ambience' },
  es: { on: 'Sonido: Cascada ON', off: 'Sonido Natural', muteTitle: 'Silenciar sonido natural', playTitle: 'Activar sonido de cascada y aves' }
};

// Shared singleton Web Audio synthesizer for gentle Cerrado waterfall & breeze ambience
let audioCtx = null;
let masterGain = null;
let chirpInterval = null;
let isPlayingGlobal = false;
const listeners = new Set();

function notifyAll() {
  listeners.forEach((cb) => cb(isPlayingGlobal));
}

function startCerradoAmbience() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();

      // Filtered pink-ish waterfall noise
      const bufferSize = audioCtx.sampleRate * 3;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
        b6 = white * 0.115926;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      // Low-pass warm waterfall filter
      const waterfallFilter = audioCtx.createBiquadFilter();
      waterfallFilter.type = 'lowpass';
      waterfallFilter.frequency.value = 680;
      waterfallFilter.Q.value = 0.7;

      // Soft breeze modulation (LFO)
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain);
      lfoGain.connect(waterfallFilter.frequency);
      lfo.start();

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;

      noise.connect(waterfallFilter);
      waterfallFilter.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      noise.start();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.32, now + 0.9);

    // Subtle harmonic Cerrado bird chirps every few seconds
    if (!chirpInterval) {
      chirpInterval = setInterval(() => {
        if (!isPlayingGlobal || !audioCtx || audioCtx.state !== 'running') return;
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();
        const baseFreq = 2400 + Math.random() * 900;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, t + 0.08);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, t + 0.17);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.018, t + 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
        osc.connect(env);
        env.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.21);
      }, 4200);
    }

    isPlayingGlobal = true;
    notifyAll();
    return true;
  } catch {
    return false;
  }
}

function stopCerradoAmbience() {
  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  }
  isPlayingGlobal = false;
  notifyAll();
}

const AmbientSoundToggle = ({ compact = false, className = '' }) => {
  const { lang } = useLanguage();
  const labels = SOUND_LABELS[lang] || SOUND_LABELS.pt;
  const [playing, setPlaying] = useState(isPlayingGlobal);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const handler = (state) => {
      if (mountedRef.current) setPlaying(state);
    };
    listeners.add(handler);
    return () => {
      mountedRef.current = false;
      listeners.delete(handler);
    };
  }, []);

  const handleToggle = () => {
    if (playing) {
      stopCerradoAmbience();
    } else {
      startCerradoAmbience();
    }
  };

  return (
    <button
      type="button"
      className={`ambient-sound-btn ${playing ? 'playing' : ''} ${compact ? 'compact' : ''} ${className}`}
      onClick={handleToggle}
      title={playing ? labels.muteTitle : labels.playTitle}
      aria-label={playing ? labels.muteTitle : labels.playTitle}
    >
      {playing ? <Volume2 size={15} /> : <VolumeX size={15} />}
      {!compact && <span>{playing ? labels.on : labels.off}</span>}
    </button>
  );
};

export default AmbientSoundToggle;
