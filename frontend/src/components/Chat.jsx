import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { chatAPI } from '../services/api';
import { FaPaperPlane, FaWifi } from 'react-icons/fa';
import './Chat.css';

const DEFAULT_CHAT_SEED = [
  {
    _id: 'seed-chat-1',
    usuario_id: {
      _id: 'u-1',
      nome: 'Mariana Souza',
      foto_perfil: 'https://ui-avatars.com/api/?name=Mariana+Souza&background=2E7D32&color=fff'
    },
    mensagem: 'Alguém indo para Alto Paraíso ou São Jorge neste fim de semana?',
    createdAt: '2026-11-30T10:15:00.000Z'
  },
  {
    _id: 'seed-chat-2',
    usuario_id: {
      _id: 'u-2',
      nome: 'Lucas Mendes',
      foto_perfil: 'https://ui-avatars.com/api/?name=Lucas+Mendes&background=0277BD&color=fff'
    },
    mensagem: 'Estou saindo de Goiânia sexta cedo rumo aos Cânions. Lembrete: baixar GPX offline antes da estrada!',
    createdAt: '2026-11-30T10:22:00.000Z'
  }
];

const Chat = ({ roomId, roomType = 'geral', roomName = 'Chat' }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [socketOnline, setSocketOnline] = useState(false);
  const [typing, setTyping] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const { user, loginAsDemo } = useAuth();
  const currentUserId = user?._id || user?.id || 'demo-user-goias';

  useEffect(() => {
    loadMessages();

    const backendUrl = import.meta.env.VITE_API_URL?.replace('/api', '');
    if (!backendUrl) return undefined;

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
      newSocket.emit('leave-chat', roomId);
      newSocket.disconnect();
    };
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    try {
      const response = await chatAPI.getMessages(roomId);
      const list = response.data?.data || [];
      setMessages(list.length > 0 ? list : DEFAULT_CHAT_SEED);
    } catch {
      setMessages(DEFAULT_CHAT_SEED);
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
        <p>Carregando chat...</p>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div>
          <h3>{roomName}</h3>
          <small style={{ opacity: 0.85, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <FaWifi /> {socketOnline ? 'Conectado ao servidor em tempo real' : 'Modo local / offline ativo'}
          </small>
        </div>
        <span className="chat-room-type">{roomType}</span>
      </div>

      <div className="chat-messages">
        {messages.map((message) => {
          const msgUserId = message.usuario_id?._id || message.usuario_id?.id;
          const isOwn = Boolean(user && msgUserId === currentUserId);
          return (
            <div key={message._id} className={`message ${isOwn ? 'message-own' : 'message-other'}`}>
              <div className="message-avatar">
                <img
                  src={
                    message.usuario_id?.foto_perfil ||
                    'https://ui-avatars.com/api/?name=Trilheiro&background=2E7D32&color=fff'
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
        <div ref={messagesEndRef} />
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
            placeholder="Digite sua mensagem para a comunidade..."
            className="chat-input"
            maxLength={1000}
          />
          <div className="chat-actions">
            <button type="submit" className="btn btn-primary btn-send" disabled={!newMessage.trim()}>
              <FaPaperPlane />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Chat;
