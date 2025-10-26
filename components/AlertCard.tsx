import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './ThemeContext';

interface AlertCardProps {
  type: string;
  message: string;
  time: string;
  read: boolean;
  fullWidth?: boolean;
}

export default function AlertCard({ type, message, time, read, fullWidth = false }: AlertCardProps) {
  const { theme } = useTheme();

  const getIcon = () => {
    switch (type) {
      case 'fatigue':
        return 'heart';
      case 'position':
        return 'body';
      case 'battery':
        return 'battery';
      default:
        return 'alert';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'fatigue':
        return '#FF5252';
      case 'position':
        return '#FF9800';
      case 'battery':
        return '#8BC34A';
      default:
        return '#9C27B0';
    }
  };

  return (
    <View
      style={[
        styles.card,
        { 
          backgroundColor: read ? theme.backgroundColor : 'rgba(255, 152, 0, 0.1)',
          borderColor: theme.borderColor,
          width: fullWidth ? '100%' : 'auto',
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name={getIcon() as any} size={20} color={getColor()} />
        </View>
        <Text style={[styles.time, { color: theme.textColor }]}>{time}</Text>
      </View>
      <Text style={[styles.message, { color: theme.textColor }]}>{message}</Text>
      {!read && <View style={[styles.unreadDot, { backgroundColor: getColor() }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  iconContainer: {
    marginRight: 10,
  },
  time: {
    fontSize: 12,
    opacity: 0.7,
  },
  message: {
    fontSize: 14,
  },
  unreadDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});