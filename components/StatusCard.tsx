import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './ThemeContext';

interface StatusCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
  large?: boolean;
}

export default function StatusCard({ icon, value, label, color, large = false }: StatusCardProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.card, large ? styles.largeCard : styles.smallCard]}>
      <Ionicons name={icon as any} size={large ? 32 : 24} color={color} />
      <Text style={[styles.value, { color: theme.textColor, fontSize: large ? 20 : 16 }]}>
        {value}
      </Text>
      <Text style={[styles.label, { color: theme.textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallCard: {
    width: '30%',
    marginBottom: 10,
  },
  largeCard: {
    width: '30%',
    marginBottom: 15,
  },
  value: {
    fontWeight: 'bold',
    marginVertical: 5,
  },
  label: {
    fontSize: 12,
    textAlign: 'center',
  },
});