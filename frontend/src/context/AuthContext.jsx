import { createContext, useContext, useState } from 'react';
import api from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('quickdine_user'));
    } catch {
      return null;
    }
  });

  const save = (data) => {
    localStorage.setItem('quickdine_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const login = async (email, password) => save((await api.post('/auth/login', { email, password })).data);

  // Registration is a two-step flow: the API returns a verification request
  // first, and only returns a logged-in user after the code is confirmed.
  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    return data.requiresVerification ? data : save(data);
  };

  const logout = () => {
    localStorage.removeItem('quickdine_user');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, save, login, register, logout }}>{children}</AuthContext.Provider>;
}
