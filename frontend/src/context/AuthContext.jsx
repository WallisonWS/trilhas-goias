import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      const response = await authAPI.getMe();
      setUser(response.data.data);
    } catch (error) {
      console.error('Error loading user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, senha) => {
    try {
      const response = await authAPI.login({ email, senha });
      const { token: newToken, user: userData } = response.data.data;

      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erro ao fazer login'
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      const { token: newToken, user: newUser } = response.data.data;

      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(newUser);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erro ao registrar'
      };
    }
  };

  const loginAsDemo = () => {
    const existing = (() => {
      try {
        return JSON.parse(localStorage.getItem('tg_demo_user') || 'null');
      } catch {
        return null;
      }
    })();
    const demoUser = existing || {
      _id: 'demo-user-goias',
      id: 'demo-user-goias',
      nome: 'Explorador do Cerrado',
      email: 'explorador@trilhasbrasil.app',
      nivel_experiencia: 'intermediario',
      cidade: 'Goiânia, GO',
      foto_perfil: 'https://ui-avatars.com/api/?name=Explorador+Cerrado&background=2E7D32&color=fff'
    };
    localStorage.setItem('tg_demo_user', JSON.stringify(demoUser));
    localStorage.setItem('token', 'demo-local-token');
    setToken('demo-local-token');
    setUser(demoUser);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      setUser(response.data.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erro ao atualizar perfil'
      };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    loginAsDemo,
    logout,
    updateProfile,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
