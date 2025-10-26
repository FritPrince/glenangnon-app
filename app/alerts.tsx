import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useTheme } from '../components/ThemeContext';
import AlertCard from '../components/AlertCard';

const alertsData = [
  { id: 1, type: 'fatigue', message: 'Fatigue élevée: Pouls à 128', time: 'Aujourd\'hui, 10:45', read: false },
  { id: 2, type: 'position', message: 'Position de labour détectée (52°)', time: 'Aujourd\'hui, 09:30', read: true },
  { id: 3, type: 'fatigue', message: 'Fatigue modérée: Pouls à 118', time: 'Hier, 15:20', read: true },
  { id: 4, type: 'position', message: 'Position penchée détectée (48°)', time: 'Hier, 11:10', read: true },
  { id: 5, type: 'battery', message: 'Batterie faible (15%)', time: '11/05/2023, 16:45', read: true },
];

export default function AlertsScreen() {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <Text style={[styles.title, { color: theme.textColor }]}>Historique des Alertes</Text>
      
      <FlatList
        data={alertsData}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <AlertCard
            type={item.type}
            message={item.message}
            time={item.time}
            read={item.read}
            fullWidth
          />
        )}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
});