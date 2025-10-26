// app/components/MesureHandler.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useTheme } from './ThemeContext';
import { getToken } from '../utils/storage';

interface Mesure {
  id: number;
  bracelet_id: number;
  temperature_corp: number;
  rythme_cardiaque: number;
  niveau_hydratation: number;
  date_heure_mesure: string;
}

interface RapportData {
  agriculteur: {
    id: number;
    nom_complet: string;
    contact_urgence: string;
  };
  bracelet: {
    id: number;
    numero_serie: string;
    statut: string;
  };
  mesures: {
    data: Mesure[];
    current_page: number;
    last_page: number;
  };
  statistiques: {
    temperature_moyenne: number;
    rythme_card_moyen: number;
    hydratation_moyenne: number;
    total_mesures: number;
  };
}

interface BraceletData {
  heartRate: number;
  oxygen: number;
  movement: string;
  position: string;
  battery: number;
  sensorState: string;
  mpuState: string;
}

const MesureHandler = () => {
  const [rapport, setRapport] = useState<RapportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();
  const [realtimeData, setRealtimeData] = useState<Mesure[]>([]);
  const [braceletData, setBraceletData] = useState<BraceletData | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fonction pour récupérer les données du bracelet
  const fetchBraceletData = async () => {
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
      
      // Déterminer la position
      let position = 'Inconnu';
      if (mpuData.ACCEL_Z > 8) position = 'Debout';
      else if (mpuData.ACCEL_Z < 5) position = 'Penchée';
      
      const newData = {
        heartRate: maxData.VALID_HEART_RATE ? maxData.HEART_RATE : -999,
        oxygen: maxData.VALID_SPO2 ? maxData.SPO2 : -999,
        movement: mpuState === 'ON' ? 'Actif' : 'Inactif',
        position,
        battery: 85,
        sensorState,
        mpuState,
      };
      
      setBraceletData(newData);
      return newData;
    } catch (error) {
      console.error('Erreur de connexion bracelet:', error);
      throw error;
    }
  };

  // Fonction pour envoyer les mesures au backend
  const sendMesure = async (mesureData: Omit<Mesure, 'id'>) => {
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Non authentifié');
      }

      const response = await fetch('http://192.168.100.6:8000/api/mesures', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(mesureData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'enregistrement');
      }

      return await response.json();
    } catch (err) {
      console.error('Erreur envoi mesure:', err);
      throw err;
    }
  };

  // Fonction pour récupérer le rapport
  const fetchRapport = async () => {
    try {
      const token = await getToken();
      if (!token) {
        setError('Non authentifié');
        return;
      }

      const response = await fetch('http://192.168.100.6:8000/api/mesures/rapport', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération du rapport');
      }

      const data = await response.json();
      setRapport(data.data);
    } catch (err) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les mesures en temps réel
  const fetchRealtimeMesures = async () => {
    try {
      const token = await getToken();
      if (!token) return;

      const response = await fetch('http://192.168.100.6:8000/api/mesures/temps-reel', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setRealtimeData(data.data);
      }
    } catch (err) {
      console.error('Erreur mesures temps réel:', err);
    }
  };

  // Fonction pour enregistrer manuellement les mesures
  const handleSaveMesure = async () => {
    if (!rapport || !braceletData) return;
    
    setIsSaving(true);
    try {
      // Récupérer les dernières données du bracelet
      const latestData = await fetchBraceletData();
      
      // Préparer les données à envoyer
      const mesureData = {
        bracelet_id: rapport.bracelet.id,
        temperature_corp: 36.5 + Math.random() * 2, // À remplacer par la vraie valeur si disponible
        rythme_cardiaque: latestData.heartRate !== -999 ? latestData.heartRate : 70,
        niveau_hydratation: latestData.oxygen !== -999 ? latestData.oxygen : 95,
        date_heure_mesure: new Date().toISOString(),
      };

      // Envoyer la mesure
      await sendMesure(mesureData);
      
      // Rafraîchir les données
      await fetchRealtimeMesures();
      await fetchRapport();
      
      Alert.alert('Succès', 'Mesure enregistrée avec succès');
    } catch (err) {
      Alert.alert('Erreur', `Échec de l'enregistrement: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchRapport();
    fetchRealtimeMesures();
    fetchBraceletData();

    // Set up interval for bracelet data
    const braceletInterval = setInterval(fetchBraceletData, 5000);
    
    return () => {
      clearInterval(braceletInterval);
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <ActivityIndicator size="large" color={theme.primaryColor} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <Text style={[styles.errorText, { color: theme.errorColor }]}>{error}</Text>
      </View>
    );
  }

  if (!rapport) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <Text style={{ color: theme.textColor }}>Aucun rapport disponible</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      {/* Bouton d'enregistrement */}
      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: theme.primaryColor }]}
        onPress={handleSaveMesure}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.saveButtonText}>Enregistrer les mesures</Text>
        )}
      </TouchableOpacity>

      {/* Données actuelles du bracelet */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Données actuelles</Text>
        {braceletData && (
          <>
            <InfoRow 
              label="Rythme cardiaque" 
              value={braceletData.heartRate !== -999 ? `${braceletData.heartRate} bpm` : '--'} 
              theme={theme} 
            />
            <InfoRow 
              label="Oxygénation" 
              value={braceletData.oxygen !== -999 ? `${braceletData.oxygen}%` : '--'} 
              theme={theme} 
            />
            <InfoRow 
              label="Mouvement" 
              value={braceletData.movement} 
              theme={theme} 
            />
            <InfoRow 
              label="Position" 
              value={braceletData.position} 
              theme={theme} 
            />
          </>
        )}
      </View>

      {/* Section Informations Agriculteur */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Informations Agriculteur</Text>
        <InfoRow label="Nom complet" value={rapport.agriculteur.nom_complet} theme={theme} />
        <InfoRow label="Contact urgence" value={rapport.agriculteur.contact_urgence} theme={theme} />
      </View>

      {/* Section Bracelet */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Informations Bracelet</Text>
        <InfoRow label="Numéro de série" value={rapport.bracelet.numero_serie} theme={theme} />
        <InfoRow label="Statut" value={rapport.bracelet.statut} theme={theme} />
      </View>

      {/* Statistiques */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Statistiques</Text>
        <InfoRow 
          label="Température moyenne" 
          value={`${rapport.statistiques.temperature_moyenne} °C`} 
          theme={theme} 
        />
        <InfoRow 
          label="Rythme cardiaque moyen" 
          value={`${rapport.statistiques.rythme_card_moyen} bpm`} 
          theme={theme} 
        />
        <InfoRow 
          label="Hydratation moyenne" 
          value={`${rapport.statistiques.hydratation_moyenne}%`} 
          theme={theme} 
        />
        <InfoRow 
          label="Total mesures" 
          value={rapport.statistiques.total_mesures.toString()} 
          theme={theme} 
        />
      </View>

      {/* Mesures en temps réel */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Dernières Mesures</Text>
        {realtimeData.map((mesure) => (
          <View key={mesure.id} style={styles.mesureCard}>
            <Text style={[styles.mesureText, { color: theme.textColor }]}>
              {new Date(mesure.date_heure_mesure).toLocaleTimeString()}
            </Text>
            <View style={styles.mesureDetails}>
              <Text style={[styles.mesureText, { color: theme.textColor }]}>
                Temp: {mesure.temperature_corp.toFixed(1)}°C
              </Text>
              <Text style={[styles.mesureText, { color: theme.textColor }]}>
                Coeur: {mesure.rythme_cardiaque}bpm
              </Text>
              <Text style={[styles.mesureText, { color: theme.textColor }]}>
                Hydrat: {mesure.niveau_hydratation}%
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const InfoRow = ({ label, value, theme }: { label: string; value: string; theme: any }) => (
  <View style={styles.infoRow}>
    <Text style={[styles.label, { color: theme.textColor }]}>{label}:</Text>
    <Text style={[styles.value, { color: theme.textColor }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  saveButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    borderBottomWidth: 1,
    paddingBottom: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  label: {
    fontWeight: '600',
    flex: 1,
  },
  value: {
    flex: 2,
    textAlign: 'right',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  mesureCard: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  mesureText: {
    fontSize: 14,
    marginBottom: 4,
  },
  mesureDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
});

export default MesureHandler;