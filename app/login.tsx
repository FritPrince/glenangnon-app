import { View, Text, TextInput, Pressable, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../components/ThemeContext';
import { saveToken, storeUserData } from '../utils/storage';
import { useState } from 'react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const { theme } = useTheme();

  const handleLogin = async () => {
  try {
    const response = await fetch('http://192.168.100.6:8000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password
      }),
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || 'Erreur de connexion');

    await saveToken(data.access_token); // Sauvegarde le token reçu
    router.replace('/(tabs)'); // Redirection vers l'onglet principal
  } catch (error) {
    Alert.alert('Erreur', error.message);
  }
};

  const handleQRScan = () => {
    setIsScanning(true);
    // Simulation de scan QR
    setTimeout(() => {
      setIsScanning(false);
      router.replace('/(tabs)');
    }, 2000);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <Text style={[styles.title, { color: theme.textColor }]}>Connexion Agriculteur</Text>
      
      <View style={styles.form}>
        <TextInput
          style={[styles.input, { borderColor: theme.primaryColor }]}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={theme.placeholderColor}
        />
        <TextInput
          style={[styles.input, { borderColor: theme.primaryColor }]}
          placeholder="Mot de passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholderTextColor={theme.placeholderColor}
        />
        <Pressable
          style={[styles.button, { backgroundColor: theme.primaryColor }]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Se connecter</Text>
          )}
        </Pressable>
      </View>

      <Text style={[styles.orText, { color: theme.textColor }]}>OU</Text>

      <Pressable
        style={[styles.qrButton, { borderColor: theme.primaryColor }]}
        onPress={handleQRScan}
        disabled={isScanning}
      >
        {isScanning ? (
          <ActivityIndicator color={theme.primaryColor} />
        ) : (
          <>
            <Ionicons name="qr-code" size={24} color={theme.primaryColor} />
            <Text style={[styles.qrButtonText, { color: theme.primaryColor }]}>
              Scanner QR Code
            </Text>
          </>
        )}
      </Pressable>

      <Link href="/connection" style={[styles.link, { color: theme.primaryColor }]}>
        Connecter un nouveau bracelet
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
    marginBottom: 40,
  },
  form: {
    width: '100%',
    marginBottom: 20,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orText: {
    marginVertical: 20,
    fontSize: 16,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  qrButtonText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});