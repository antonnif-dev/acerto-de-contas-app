import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useEffect, useState } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({ backgroundColor: '#ADD8E6' });

  const loadTheme = async () => {
    try {
      const savedThemeColor = await AsyncStorage.getItem('appThemeColor');
      if (savedThemeColor) {
        setTheme({ backgroundColor: savedThemeColor });
      }
    } catch (error) {
      console.error("Erro ao carregar o tema:", error);
    }
  };

  const changeTheme = async (color) => {
    try {
      setTheme({ backgroundColor: color });
      await AsyncStorage.setItem('appThemeColor', color);
    } catch (error) {
      console.error("Erro ao salvar o tema:", error);
    }
  };

  useEffect(() => {
    loadTheme();
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, changeTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
