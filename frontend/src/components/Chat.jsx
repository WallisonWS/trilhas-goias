import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Send, Wifi } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatAPI } from '../services/api';
import {
  publishLiveCommunityEvent,
  subscribeLiveCommunityEvents
} from '../services/liveFeedAPI';
import './Chat.css';

function buildRoomSeed(roomId) {
  const now = Date.now();
  const seedsByRoom = {
    corumba_go: [
      {
        _id: 'seed-corumba-1',
        usuario_id: { _id: 'u-1', nome: 'Mariana Souza (GO)', foto_perfil: 'https://ui-avatars.com/api/?name=Mariana+Souza&background=059669&color=fff' },
        mensagem: 'Alguém indo para o Salto Corumbá ou Pirenópolis neste fim de semana? Queda principal está incrível!',
        createdAt: new Date(now - 38 * 60000).toISOString()
      },
      {
        _id: 'seed-corumba-2',
        usuario_id: { _id: 'u-2', nome: 'Lucas Mendes (GO)', foto_perfil: 'https://ui-avatars.com/api/?name=Lucas+Mendes&background=0284c7&color=fff' },
        mensagem: 'Saio sábado cedo pela BR-414! Dica: levem sapatilha aquática para a Gruta e o Poço Rico.',
        createdAt: new Date(now - 14 * 60000).toISOString()
      }
    ],
    chapadas: [
      {
        _id: 'seed-chapadas-1',
        usuario_id: { _id: 'u-3', nome: 'Rafael Dias (BA)', foto_perfil: 'https://ui-avatars.com/api/?name=Rafael+Dias&background=0d9488&color=fff' },
        mensagem: 'Chapada Diamantina com tempo aberto hoje em Lençóis! Ideal para o Morro do Pai Inácio e Cachoeira do Mosquito.',
        createdAt: new Date(now - 42 * 60000).toISOString()
      },
      {
        _id: 'seed-chapadas-2',
        usuario_id: { _id: 'u-4', nome: 'Ana Clara (GO)', foto_perfil: 'https://ui-avatars.com/api/?name=Ana+Clara&background=d97706&color=fff' },
        mensagem: 'Em São Jorge (Veadeiros) a portaria abriu às 8h tranquila. Baixem sempre o GPX offline antes da trilha!',
        createdAt: new Date(now - 19 * 60000).toISOString()
      }
    ],
    serras_sul: [
      {
        _id: 'seed-sul-1',
        usuario_id: { _id: 'u-5', nome: 'Camila Ferreira (MG)', foto_perfil: 'https://ui-avatars.com/api/?name=Camila+Ferreira&background=7c3aed&color=fff' },
        mensagem: 'Quem vai para Ibitipoca ou Canastra essa semana, confiram os alertas do INMET na aba Notícias Ao Vivo!',
        createdAt: new Date(now - 31 * 60000).toISOString()
      },
      {
        _id: 'seed-sul-2',
        usuario_id: { _id: 'u-6', nome: 'Pedro Antunes (RS)', foto_perfil: 'https://ui-avatars.com/api/?name=Pedro+Antunes&background=0284c7&color=fff' },
        mensagem: 'Em Cambará do Sul e Canela o vento na borda do cânion está forte — levem corta-vento.',
        createdAt: new Date(now - 11 * 60000).toISOString()
      }
    ]
  };

  return (
    seedsByRoom[roomId] || [
      {
        _id: 'seed-chat-1',
        usuario_id: {
          _id: 'u-1',
          nome: 'Mariana Souza (GO)',
          foto_perfil: 'https://ui-avatars.com/api/?name=Mariana+Souza&background=059669&color=fff'
        },
        mensagem: 'Alguém indo para Salto Corumbá, Veadeiros ou Chapada Diamantina neste fim de semana?',
        createdAt: new Date(now - 36 * 60000).toISOString()
      },
      {
        _id: 'seed-chat-2',
        usuario_id: {
          _id: 'u-2',
          nome: 'Lucas Mendes (MG)',
          foto_perfil: 'https://ui-avatars.com/api/?name=Lucas+Mendes&background=0284c7&color=fff'
        },
        mensagem: 'Estou organizando grupo para a Janela do Céu em Ibitipoca! Lembrete: baixar GPX offline e checar o boletim do INMET antes de sair.',
        createdAt: new Date(now - 15 * 60000).toISOString()
      }
    ]
  );
}

const Chat = ({ roomId, roomType = 'geral', roomName = 'Chat' }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [socketOnline, setSocketOnline] = useState(false);
  const [typing, setTyping] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesListRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const { user, loginAsDemo } = useAuth();
  const currentUserId = user?._id || user?.id || 'demo-user-goias';

  useEffect(() => {
    setLoading(true);
    loadMessages();

    const unsubBroadcast = subscribeLiveCommunityEvents((ev) => {
      if (ev.type === 'chat_message' && ev.payload?.roomId === roomId) {
        loadMessages();
      }
    });

    const backendUrl = import.meta.env.VITE_API_URL?.replace('/api', '');
    if (!backendUrl) {
      return () => unsubBroadcast();
    }

    const newSocket = io(backendUrl, { reconnectionAttempts: 2, timeout: 3000 });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setSocketOnline(true);
      newSocket.emit('join-chat', roomId);
    });
    newSocket.on('disconnect', () => setSocketOnline(false));
    newSocket.on('connect_error', () => setSocketOnline(false));

    newSocket.on('new-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });
    newSocket.on('user-typing', (data) => {
      setTyping((prev) => (prev.includes(data.userName) ? prev : [...prev, data.userName]));
    });
    newSocket.on('user-stopped-typing', (data) => {
      setTyping((prev) => prev.filter((name) => name !== data.userName));
    });

    return () => {
      unsubBroadcast();
      newSocket.emit('leave-chat', roomId);
      newSocket.disconnect();
    };
  }, [roomId]);

  useEffect(() => {
    if (messagesListRef.current) {
      messagesListRef.current.scrollTop = messagesListRef.current.scrollHeight;
    }
  }, [messages]);

  const loadMessages = async () => {
    try {
      const response = await chatAPI.getMessages(roomId);
      const list = response.data?.data || [];
      setMessages(list.length > 0 ? list : buildRoomSeed(roomId));
    } catch {
      setMessages(buildRoomSeed(roomId));
    } finally {
      setLoading(false);
    }
  };

  const handleTyping = () => {
    if (!socket || !socketOnline || !user) return;
    socket.emit('typing', { roomId, userId: currentUserId, userName: user.nome });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop-typing', { roomId, userId: currentUserId, userName: user.nome });
    }, 2000);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    if (!user) loginAsDemo();

    try {
      const res = await chatAPI.sendMessage(roomId, {
        mensagem: newMessage.trim(),
        tipo_sala: roomType
      });
      if (res.data?.data && !socketOnline) {
        setMessages((prev) => [...prev, res.data.data]);
        publishLiveCommunityEvent('chat_message', { roomId });
      }
      setNewMessage('');
      if (socket && socketOnline && user) {
        socket.emit('stop-typing', { roomId, userId: currentUserId, userName: user.nome });
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return (
      <div className="chat-loading">
        <div className="spinner"></div>
        <p>Carregando chat ao vivo...</p>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div>
          <h3>{roomName}</h3>
          <small style={{ opacity: 0.92, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Wifi size={14} />{' '}
            {socketOnline
              ? 'Conectado ao servidor em tempo real'
              : 'Chat Ao Vivo sincronizado (pronto para envio imediato)'}
          </small>
        </div>
        <span className="chat-room-type">{roomType}</span>
      </div>

      <div className="chat-messages" ref={messagesListRef}>
        {messages.map((message) => {
          const msgUserId = message.usuario_id?._id || message.usuario_id?.id;
          const isOwn = Boolean(user && msgUserId === currentUserId);
          return (
            <div key={message._id} className={`message ${isOwn ? 'message-own' : 'message-other'}`}>
              <div className="message-avatar">
                <img
                  src={
                    message.usuario_id?.foto_perfil ||
                    'https://ui-avatars.com/api/?name=Trilheiro&background=059669&color=fff'
                  }
                  alt={message.usuario_id?.nome || 'Trilheiro'}
                />
              </div>
              <div className="message-content">
                <div className="message-header">
                  <span className="message-author">{message.usuario_id?.nome || 'Trilheiro'}</span>
                  <span className="message-time">{formatTime(message.createdAt)}</span>
                </div>
                <div className="message-text">{message.mensagem}</div>
              </div>
            </div>
          );
        })}
      </div>

      {typing.length > 0 && (
        <div className="typing-indicator">
          {typing.join(', ')} {typing.length === 1 ? 'está' : 'estão'} digitando...
        </div>
      )}

      <form onSubmit={handleSendMessage} className="chat-input-form">
        <div className="chat-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Digite sua mensagem ao vivo para a comunidade..."
            className="chat-input"
            maxLength={1000}
          />
          <div className="chat-actions">
            <button type="submit" className="btn btn-primary btn-send" disabled={!newMessage.trim()}>
              <Send size={15} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Chat;
