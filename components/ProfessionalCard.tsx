import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './ThemeContext';



export default function ProfessionalCard({ name, specialty, photo, onCall }) {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
      <Image source={photo} style={styles.photo} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.textColor }]}>{name}</Text>
        <Text style={styles.specialty}>{specialty}</Text>
      </View>
      <Pressable 
        style={[styles.callButton, { backgroundColor: theme.primaryColor }]}
        onPress={onCall}
      >
        <Ionicons name="call" size={18} color="white" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 160,
    padding: 12,
    borderRadius: 12,
    elevation: 2,
    gap: 12,
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignSelf: 'center',
  },
  info: {
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  specialty: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
  },
  callButton: {
    padding: 8,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,
  },
});