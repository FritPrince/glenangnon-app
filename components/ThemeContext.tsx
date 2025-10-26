import React, { createContext, useContext, useState } from 'react';

type Theme = {
  backgroundColor: string;
  textColor: string;
  primaryColor: string;
  borderColor: string;
  placeholderColor: string;
};

const theme = {
  colors: {
    primary: '#4A6FA5',  // Bleu médical
    secondary: '#6B8C42', // Vert rassurant
    danger: '#D64045',   // Rouge pour les alertes
    background: '#F8F9FA',
    text: '#333333',
    card: '#FFFFFF',
  },
  spacing: {
    small: 8,
    medium: 16,
    large: 24,
  },
  borderRadius: 12,
};

const lightTheme: Theme = {
  backgroundColor: '#FFFFFF',
  textColor: '#333333',
  primaryColor: '#4CAF50',
  borderColor: '#E0E0E0',
  placeholderColor: '#9E9E9E',
};

const darkTheme: Theme = {
  backgroundColor: '#121212',
  textColor: '#FFFFFF',
  primaryColor: '#4CAF50',
  borderColor: '#333333',
  placeholderColor: '#757575',
};

type ThemeContextType = {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType>({
  theme: lightTheme,
  isDark: false,
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);