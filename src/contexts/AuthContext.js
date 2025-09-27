import { createContext, useEffect, useState } from 'react';
import { clearSession, loadSession, saveSession, saveUser, verifyUser } from '../services/StorageService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const sessionUser = await loadSession();
      if (sessionUser) {
        setUser(sessionUser);
      }
      setIsLoading(false);
    };
    checkSession();
  }, []);

  const authContextValue = {
    user,
    isLoading,
    login: async (username, password) => {
      const userData = await verifyUser(username, password);
      if (userData) {
        setUser(userData);
        await saveSession(userData);
        return { success: true, data: userData };
      }
      return { success: false, message: "Usuário ou senha inválidos" };
    },
    register: async (name, username, password) => {
      try {
        const success = await saveUser({ name, username, password });

        if (success) {
          const userData = { name, username };
          setUser(userData);
          await saveSession(userData);
          return { success: true, data: userData };
        } else {
          return { success: false, message: "Este nome de usuário já está em uso." };
        }
      } catch (error) {
        console.error('[AuthContext] ERRO CRÍTICO na função register:', error);
        return { success: false, message: "Ocorreu um erro inesperado." };
      }
    },
    logout: async () => {
      setUser(null);
      await clearSession();
    },
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};
