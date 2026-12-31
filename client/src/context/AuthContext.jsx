import React, { createContext, useContext, useEffect, useReducer } from 'react';
import api from '../api/axios.js';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  loading: true,
};

const getAuthBasePath = () => {
  const path = window.location.pathname;
  if (path.startsWith('/admin')) return '/auth';

  const storeMatch = path.match(/^\/store\/([^/]+)/);
  return storeMatch ? `/public/${storeMatch[1]}/auth` : '/store/auth';
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false };
    case 'CLEAR_USER':
      return { ...state, user: null, loading: false };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const loadMe = async () => {
      try {
        const { data } = await api.get(`${getAuthBasePath()}/me`);
        dispatch({ type: 'SET_USER', payload: data });
      } catch {
        dispatch({ type: 'CLEAR_USER' });
      }
    };
    loadMe();
  }, []);

  const register = async (name, email, password, basePath) => {
    const { data } = await api.post(`${basePath}/register`, { name, email, password });
    dispatch({ type: 'SET_USER', payload: data });
    return data;
  };

  const login = async (email, password, basePath = '/auth') => {
    const { data } = await api.post(`${basePath}/login`, { email, password });
    dispatch({ type: 'SET_USER', payload: data });
    return data;
  };

  const logout = async () => {
    await api.post(`${getAuthBasePath()}/logout`);
    dispatch({ type: 'CLEAR_USER' });
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put(`${getAuthBasePath()}/me`, payload);
    dispatch({ type: 'SET_USER', payload: data });
    return data;
  };

  return (
    <AuthContext.Provider value={{ ...state, register, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
