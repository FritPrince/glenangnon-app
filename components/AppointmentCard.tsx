import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './ThemeContext';

export default function AppointmentCard({ date, time, professional, location }) {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
      <View style={styles.dateContainer}>
        <Text style={[styles.date, { color: theme.primaryColor }]}>{date}</Text>
        <Text style={[styles.time, { color: theme.textColor }]}>{time}</Text>
      </View>
      <View style={styles.details}>
        <Text style={[styles.professional, { color: theme.textColor }]}>
          {professional}
        </Text>
        <View style={styles.location}>
          <Ionicons name="location" size={14} color="#757575" />
          <Text style={styles.locationText}>{location}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    elevation: 1,
    gap: 16,
  },
  dateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  date: {
    fontSize: 14,
    fontWeight: '700',
  },
  time: {
    fontSize: 16,
    fontWeight: '600',
  },
  details: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  professional: {
    fontSize: 15,
    fontWeight: '600',
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: '#757575',
  },
});