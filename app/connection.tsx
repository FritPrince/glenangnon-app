import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ThemeContext';
import * as Network from 'expo-network';

export default function ConnectionScreen() {
  const { theme } = useTheme();
  const [isConnecting, setIsConnecting] = useState(false);
  const [deviceFound, setDeviceFound] = useState(false);

   const scanForDevices = async () => {
    setIsConnecting(true);
    try {
      // Se connecter au WiFi de l'ESP32
      await Network.setWiFiEnabledAsync(true);
      // Note: Sur iOS, vous ne pouvez pas forcer la connexion à un réseau WiFi programmatiquement
      // Cette partie nécessiterait une configuration manuelle ou une solution native
      
      // Simulation de connexion (à remplacer par une vraie vérification)
      setTimeout(() => {
        setIsConnecting(false);
        setDeviceFound(true);
      }, 3000);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de se connecter au bracelet');
      setIsConnecting(false);
    }
  };

  const connectDevice = () => {
    // Ici, vous devriez vérifier la connexion avec l'endpoint /BRACELET
    fetch('http://192.168.4.1/BRACELET')
      .then(response => response.text())
      .then(text => {
        if (text.includes('BONJOUR BIENVENUE SUR BRACELET')) {
          Alert.alert('Succès', 'Bracelet connecté avec succès');
          router.back();
        } else {
          Alert.alert('Erreur', 'Réponse inattendue du bracelet');
        }
      })
      .catch(error => {
        Alert.alert('Erreur', 'Impossible de communiquer avec le bracelet');
      });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <Text style={[styles.title, { color: theme.textColor }]}>Connecter un Bracelet</Text>
      
      <Ionicons 
        name="watch" 
        size={100} 
        color={theme.primaryColor} 
        style={styles.icon} 
      />

      <Text style={[styles.instructions, { color: theme.textColor }]}>
        1. Assurez-vous que votre bracelet est allumé{'\n'}
        2. Connectez-vous au WiFi: BRACELET{'\n'}
        3. Mot de passe: BRACELET-88:13:BF{'\n'}
        4. Lancez la connexion
      </Text>

      {!deviceFound ? (
        <Pressable
          style={[styles.button, { backgroundColor: theme.primaryColor }]}
          onPress={scanForDevices}
          disabled={isConnecting}
        >
          {isConnecting ? (
            <Text style={styles.buttonText}>Connexion en cours...</Text>
          ) : (
            <Text style={styles.buttonText}>Se connecter au bracelet</Text>
          )}
        </Pressable>
      ) : (
        <>
          <Text style={[styles.foundText, { color: theme.primaryColor }]}>
            Bracelet ESP32-AGRICO trouvé
          </Text>
          <Pressable
            style={[styles.button, { backgroundColor: theme.primaryColor }]}
            onPress={connectDevice}
          >
            <Text style={styles.buttonText}>Finaliser la connexion</Text>
          </Pressable>
        </>
      )}

      <Link href="/login" style={[styles.link, { color: theme.primaryColor }]}>
        Retour à la connexion
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  icon: {
    marginBottom: 30,
  },
  instructions: {
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  button: {
    width: '100%',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  foundText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  link: {
    marginTop: 20,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});