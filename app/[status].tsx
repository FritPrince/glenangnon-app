import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../components/ThemeContext';
import StatusCard from '../components/StatusCard';
import SafeChart from '@/components/SafeChart';
import { useEffect, useState } from 'react';

export default function StatusScreen() {
  const { theme } = useTheme();
  const [detailedData, setDetailedData] = useState({
    heartRate: { 
      current: 0, 
      min: 0, 
      max: 0, 
      history: [] 
    },
    oxygen: { 
      current: 0, 
      min: 0, 
      max: 0, 
      history: [] 
    },
    movement: {
      current: 'Inconnu',
      activities: [
        { name: 'Debout', value: 0, unit: '%' },
        { name: 'Marché', value: 0, unit: '%' },
        { name: 'Penchée', value: 0, unit: '%' },
      ]
    },
    position: {
      current: 'Inconnu',
      lastAlert: 'Aucune',
      timeInPosition: {
        upright: '0h 00m',
        bent: '0h 00m',
      }
    },
    battery: {
      current: 0,
      remaining: '~0h 00m',
      lastCharge: 'Inconnue',
    },
    mpuData: {},
    networkInfo: {},
  });

  // Fonction ultra-sécurisée pour nettoyer les nombres
  const cleanNumberData = (value: any): number => {
    try {
      if (value === null || value === undefined || value === '') return 0;
      if (typeof value === 'number') return Math.max(0, value);
      
      const cleaned = String(value)
        .replace(',', '.')
        .replace(/[^0-9.-]/g, '');
      
      const num = parseFloat(cleaned);
      return isNaN(num) ? 0 : Math.max(0, parseFloat(num.toFixed(2)));
    } catch {
      return 0;
    }
  };

  const safeFormatNumber = (value: any, suffix: string = ''): string => {
    const num = cleanNumberData(value);
    return isNaN(num) ? `0${suffix}` : `${num}${suffix}`;
  };

  const incrementTime = (timeStr: string): string => {
    try {
      const [hoursStr, minsStr] = timeStr.split('h ');
      const hours = parseInt(hoursStr?.replace(/\D/g, '') || '0') || 0;
      const mins = parseInt(minsStr?.replace(/\D/g, '') || '0') || 0;
      const newMins = mins + 5;
      
      return newMins >= 60 
        ? `${hours + 1}h 00m` 
        : `${hours}h ${String(newMins).padStart(2, '0')}m`;
    } catch {
      return '0h 00m';
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responses = await Promise.all([
          fetch('http://192.168.10.4/MAX-READ').then(res => res.ok ? res.json() : {}),
          fetch('http://192.168.10.4/MPU-READ').then(res => res.ok ? res.json() : {})
        ]);

        const [maxData, mpuData] = responses;

        const cleanMpuData = {
          ACCEL_X: cleanNumberData(mpuData?.ACCEL_X),
          ACCEL_Y: cleanNumberData(mpuData?.ACCEL_Y),
          ACCEL_Z: cleanNumberData(mpuData?.ACCEL_Z),
          GYRO_X: cleanNumberData(mpuData?.GYRO_X),
          GYRO_Y: cleanNumberData(mpuData?.GYRO_Y),
          GYRO_Z: cleanNumberData(mpuData?.GYRO_Z),
          TEMP: cleanNumberData(mpuData?.TEMP)
        };

        // Déterminer la position
        let position = 'Inconnu';
        let positionConfidence = 0;
        if (cleanMpuData.ACCEL_Z > 8) {
          position = 'Debout';
          positionConfidence = Math.min(100, Math.round((cleanMpuData.ACCEL_Z - 8) * 20));
        } else if (cleanMpuData.ACCEL_Z < 5) {
          position = 'Penchée';
          positionConfidence = Math.min(100, Math.round((5 - cleanMpuData.ACCEL_Z) * 20));
        }

        setDetailedData(prev => {
          const newHeartRate = maxData?.VALID_HEART_RATE ? cleanNumberData(maxData.HEART_RATE) : 0;
          const newOxygen = maxData?.VALID_SPO2 ? cleanNumberData(maxData.SPO2) : 0;
          
          return {
            ...prev,
            heartRate: {
              current: newHeartRate,
              min: newHeartRate > 0 ? Math.min(prev.heartRate.min || Infinity, newHeartRate) : prev.heartRate.min,
              max: newHeartRate > 0 ? Math.max(prev.heartRate.max || -Infinity, newHeartRate) : prev.heartRate.max,
              history: [...prev.heartRate.history.slice(-5), newHeartRate].filter(v => v >= 0),
            },
            oxygen: {
              current: newOxygen,
              min: newOxygen > 0 ? Math.min(prev.oxygen.min || Infinity, newOxygen) : prev.oxygen.min,
              max: newOxygen > 0 ? Math.max(prev.oxygen.max || -Infinity, newOxygen) : prev.oxygen.max,
              history: [...prev.oxygen.history.slice(-5), newOxygen].filter(v => v >= 0),
            },
            movement: {
              ...prev.movement,
              current: Math.abs(cleanMpuData.ACCEL_X) > 0.5 || Math.abs(cleanMpuData.ACCEL_Y) > 0.5 ? 'Actif' : 'Inactif',
              activities: [
                { name: 'Debout', value: position === 'Debout' ? positionConfidence : 0, unit: '%' },
                { name: 'Marché', value: 0, unit: '%' },
                { name: 'Penchée', value: position === 'Penchée' ? positionConfidence : 0, unit: '%' },
              ]
            },
            position: {
              ...prev.position,
              current: position,
              timeInPosition: {
                upright: position === 'Debout' ? incrementTime(prev.position.timeInPosition.upright) : prev.position.timeInPosition.upright,
                bent: position === 'Penchée' ? incrementTime(prev.position.timeInPosition.bent) : prev.position.timeInPosition.bent,
              }
            },
            mpuData: cleanMpuData,
          };
        });
      } catch (error) {
        console.error('Fetch error:', error);
      }
    };

    const interval = setInterval(fetchData, 5000);
    fetchData();
    return () => clearInterval(interval);
  }, []);

  return (
    <ScrollView style={{ backgroundColor: theme.backgroundColor }}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: theme.textColor }]}>Statut Détaillé</Text>

        {/* Toutes les sections utilisent maintenant safeFormatNumber et SafeChart */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Rythme Cardiaque</Text>
          <View style={styles.row}>
            <StatusCard
              icon="heart"
              value={`${safeFormatNumber(detailedData.heartRate.current)} bpm`}
              label="Actuel"
              color="#FF5252"
              large
            />
            <StatusCard
              icon="trending-up"
              value={`${safeFormatNumber(detailedData.heartRate.max)} bpm`}
              label="Max"
              color="#FF5252"
              large
            />
            <StatusCard
              icon="trending-down"
              value={`${safeFormatNumber(detailedData.heartRate.min)} bpm`}
              label="Min"
              color="#FF5252"
              large
            />
          </View>
          <SafeChart
            data={detailedData.heartRate.history}
            color="#FF5252"
            labels={['-5h', '-4h', '-3h', '-2h', '-1h', 'Maintenant']}
          />
        </View>

         <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Oxygène Sanguin</Text>
          <View style={styles.row}>
            <StatusCard
              icon="water"
              value={`${safeFormatNumber(detailedData.oxygen.current, '%')}`}
              label="Actuel"
              color="#2196F3"
              large
            />
            <StatusCard
              icon="alert-circle"
              value={`${safeFormatNumber(detailedData.oxygen.min, '%')}`}
              label="Min (24h)"
              color="#2196F3"
              large
            />
          </View>
          <SafeChart
            data={detailedData.oxygen.history}
            color="#2196F3"
            labels={['-6h', '-5h', '-4h', '-3h', '-2h', '-1h', 'Maintenant']}
          />
        </View>

         <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Mouvements</Text>
          <View style={styles.row}>
            {detailedData.movement.activities.map((activity, index) => (
              <StatusCard
                key={index}
                icon="walk"
                value={`${safeFormatNumber(activity.value, activity.unit)}`}
                label={activity.name}
                color="#4CAF50"
                large
              />
            ))}
          </View>
        </View>
<View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Position</Text>
          <View style={styles.row}>
            <StatusCard
              icon="accessibility"
              value={detailedData.position.current}
              label="Actuelle"
              color="#FF9800"
              large
            />
            <StatusCard
              icon="alert"
              value={detailedData.position.lastAlert}
              label="Dernière alerte"
              color="#FF9800"
              large
            />
          </View>
          <View style={styles.row}>
            <StatusCard
              icon="time"
              value={detailedData.position.timeInPosition.upright}
              label="Debout"
              color="#FF9800"
              large
            />
            <StatusCard
              icon="time"
              value={detailedData.position.timeInPosition.bent}
              label="Penchée"
              color="#FF9800"
              large
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Batterie</Text>
          <View style={styles.row}>
            <StatusCard
              icon="battery-charging"
              value={`${safeFormatNumber(detailedData.battery.current, '%')}`}
              label="Niveau"
              color="#8BC34A"
              large
            />
            <StatusCard
              icon="clock"
              value={detailedData.battery.remaining}
              label="Autonomie"
              color="#8BC34A"
              large
            />
            <StatusCard
              icon="flash"
              value={detailedData.battery.lastCharge}
              label="Dernière charge"
              color="#8BC34A"
              large
            />
          </View></View>

        {/* Autres sections... */}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
});