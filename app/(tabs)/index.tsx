import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert, TouchableOpacity  } from 'react-native';
import { Link, router } from 'expo-router';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../components/ThemeContext';
import StatusCard from '../../components/StatusCard';
import AlertCard from '../../components/AlertCard';
import { useAuth } from '../../hooks/useAuth';

// Données simulées
const mockData = {
  heartRate: 72,
  oxygen: 98,
  movement: 'Normal',
  position: 'Debout',
  battery: 85,
  lastAlert: 'Aucune alerte récente',
  alerts: [
    { id: 1, type: 'fatigue', message: 'Fatigue élevée: Pouls à 128', time: '10:45', read: false },
    { id: 2, type: 'position', message: 'Position de labour détectée (52°)', time: '09:30', read: true },
  ],
};


export default function HomeScreen() {
  const { theme } = useTheme();
  const [data, setData] = useState({
    heartRate: -999,
    oxygen: -999,
    movement: 'Inconnu',
    position: 'Inconnu',
    battery: 0,
    sensorState: 'OFF',
    mpuState: 'OFF',
    lastAlert: 'Aucune alerte récente',
    alerts: [],
  });
  const [isConnected, setIsConnected] = useState(false);
const { logout } = useAuth();

const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        { 
          text: 'Se déconnecter', 
          onPress: async () => {
            await logout();
            // Redirection gérée par votre RootLayout automatiquement
             if (success) {
              router.replace('/login'); // Redirection vers l'écran de login
            }
          }
        }
      ]
    );
  };
   const fetchData = async () => {
    try {
      // Vérifier l'état du capteur
      const sensorRes = await fetch('http://192.168.10.4/SENSOR-STATE');
      const sensorState = await sensorRes.text();
      
      // Vérifier l'état du MPU
      const mpuRes = await fetch('http://192.168.10.4/MPU-STATE');
      const mpuState = await mpuRes.text();
      
      // Récupérer les données MAX-READ (SPO2 et rythme cardiaque)
      const maxRes = await fetch('http://192.168.10.4/MAX-READ');
      const maxData = await maxRes.json();
      
      // Récupérer les données MPU (accéléromètre)
      const mpuDataRes = await fetch('http://192.168.10.4/MPU-READ');
      const mpuData = await mpuDataRes.json();
      
      // Déterminer la position en fonction des données d'accéléromètre
      let position = 'Inconnu';
      if (mpuData.ACCEL_Z > 8) position = 'Debout';
      else if (mpuData.ACCEL_Z < 5) position = 'Penchée';
      
      setData({
        heartRate: maxData.VALID_HEART_RATE ? maxData.HEART_RATE : -999,
        oxygen: maxData.VALID_SPO2 ? maxData.SPO2 : -999,
        movement: mpuState === 'ON' ? 'Actif' : 'Inactif',
        position,
        battery: 85, // À remplacer par une vraie valeur si disponible
        sensorState,
        mpuState,
        lastAlert: data.lastAlert,
        alerts: data.alerts,
      });
      
      setIsConnected(true);
    } catch (error) {
      console.error('Erreur de connexion:', error);
      setIsConnected(false);
    }
  };


  // Simulation de mise à jour des données
  useEffect(() => {
    const interval = setInterval(fetchData, 5000); // Mise à jour toutes les 5 secondes
    fetchData(); // Première récupération
    
    return () => clearInterval(interval);
  }, []);

   return (
    <ScrollView style={{ backgroundColor: theme.backgroundColor }}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textColor }]}>
            BRACELET MONITOR
          </Text>
          <View style={[styles.connectionStatus, { backgroundColor: isConnected ? '#4CAF50' : '#F44336' }]}>
            <Text style={styles.connectionText}>
              {isConnected ? 'Connecté' : 'off'}
            </Text>
             
          </View>

          <TouchableOpacity 
                onPress={handleLogout}
                style={[
                  styles.logoutButton, 
                  { backgroundColor: theme.cardBackground }
                ]}
              >
                <MaterialIcons 
                  name="logout" 
                  size={20} 
                  color={theme.error} 
                />
              </TouchableOpacity>
        </View>

        <View style={styles.statusGrid}>
          <StatusCard
            icon="heart"
            value={data.heartRate !== -999 ? `${data.heartRate} bpm` : '--'}
            label="Rythme cardiaque"
            color="#FF5252"
          />
          <StatusCard
            icon="water"
            value={data.oxygen !== -999 ? `${data.oxygen}%` : '--'}
            label="Oxygène sanguin"
            color="#2196F3"
          />
          <StatusCard
            icon="walk"
            value={data.movement}
            label="Mouvement"
            color="#4CAF50"
          />
          <StatusCard
            icon="accessibility"
            value={data.position}
            label="Position"
            color="#FF9800"
          />
          <StatusCard
            icon="battery-charging"
            value={`${data.battery}%`}
            label="Batterie"
            color="#8BC34A"
          />
        </View>

        <View style={styles.sensorStatus}>
          <Text style={[styles.statusText, { color: theme.textColor }]}>
            Capteur: <Text style={{ color: data.sensorState === 'ON' ? '#4CAF50' : '#F44336' }}>
              {data.sensorState === 'ON' ? 'ACTIF' : 'INACTIF'}
            </Text>
          </Text>
          <Text style={[styles.statusText, { color: theme.textColor }]}>
            Accéléromètre: <Text style={{ color: data.mpuState === 'ON' ? '#4CAF50' : '#F44336' }}>
              {data.mpuState === 'ON' ? 'ACTIF' : 'INACTIF'}
            </Text>
          </Text>
        </View>

        <Link href="/[status]" as="/detailed" style={styles.detailsLink}>
          <Text style={{ color: theme.primaryColor }}>Voir les détails complets →</Text>
        </Link>

        <View style={styles.alertsSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>
              Dernières Alertes
            </Text>
            <Link href="/alerts">
              <Text style={{ color: theme.primaryColor }}>Voir tout</Text>
            </Link>
          </View>

          {data.alerts.slice(0, 2).map(alert => (
            <AlertCard
              key={alert.id}
              type={alert.type}
              message={alert.message}
              time={alert.time}
              read={alert.read}
            />
          ))}
        </View>

        <Pressable
          style={[styles.emergencyButton, { backgroundColor: theme.primaryColor }]}
          onPress={() => Alert.alert('Alerte', 'Aide demandée')}
        >
          <Ionicons name="alert-circle" size={24} color="white" />
          <Text style={styles.emergencyText}>Alerte Urgence</Text>
        </Pressable>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
   sensorStatus: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  statusText: {
    fontSize: 16,
    marginBottom: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  connectionStatus: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  connectionText: {
    color: 'white',
    fontSize: 12,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailsLink: {
    marginBottom: 25,
    alignSelf: 'flex-end',
  },
  alertsSection: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emergencyButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  emergencyText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 10,
  },
}); 
