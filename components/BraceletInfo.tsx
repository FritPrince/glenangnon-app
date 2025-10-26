// app/components/BraceletInfo.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useTheme } from './ThemeContext';
import { getToken } from '../utils/storage';

interface BraceletData {
  id: number;
  numero_serie: string;
  date_activation: string;
  statut: string;
  agriculteur: {
    id: number;
    contact_urgence: string;
    antecedents_medi: string | null;
    user: {
      name: string;
      prenom: string;
      email: string;
      telephone: string | null;
      adresse: string | null;
      age: number | null;
      sexe: string;
    };
  };
}

const BraceletInfo = () => {
  const [bracelet, setBracelet] = useState<BraceletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const fetchBraceletData = async () => {
      try {
        const token = await getToken();
        if (!token) {
          setError('Non authentifié');
          return;
        }

        const response = await fetch('http://192.168.100.6:8000/api/mon-bracelet', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des données');
        }

        const data = await response.json();
        setBracelet(data.bracelet);
      } catch (err) {
        setError(err.message || 'Une erreur est survenue');
      } finally {
        setLoading(false);
      }
    };

    fetchBraceletData();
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

  if (!bracelet) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <Text style={{ color: theme.textColor }}>Aucun bracelet associé</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Informations du Bracelet</Text>
        <InfoRow label="Numéro de série" value={bracelet.numero_serie} theme={theme} />
        <InfoRow label="Date d'activation" value={new Date(bracelet.date_activation).toLocaleDateString()} theme={theme} />
        <InfoRow label="Statut" value={bracelet.statut} theme={theme} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.primaryColor }]}>Informations Agriculteur</Text>
        <InfoRow label="Nom complet" value={`${bracelet.agriculteur.user.prenom} ${bracelet.agriculteur.user.name}`} theme={theme} />
        <InfoRow label="Email" value={bracelet.agriculteur.user.email} theme={theme} />
        <InfoRow label="Téléphone" value={bracelet.agriculteur.user.telephone || 'Non renseigné'} theme={theme} />
        <InfoRow label="Contact urgence" value={bracelet.agriculteur.contact_urgence} theme={theme} />
        <InfoRow label="Antécédents médicaux" value={bracelet.agriculteur.antecedents_medi || 'Aucun'} theme={theme} />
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
});

export default BraceletInfo;