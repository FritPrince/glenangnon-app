import api from '@/utils/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAuth = () => {
  // ... autres fonctions comme login, register
  const logout = async () => {
    try {
      await api.post('/logout'); // API Laravel
    } catch (error) {
      console.log("Erreur lors de la déconnexion :", error);
    } finally {
      await AsyncStorage.removeItem('token');
    }
  };

  return { logout};
};
