// components/SafeChart.tsx
import React from 'react';
import { View, Text } from 'react-native';

interface SafeChartProps {
  data: any[];
  color: string;
  labels: string[];
}

const SafeChart: React.FC<SafeChartProps> = ({ data, color, labels }) => {
  // Fonction de nettoyage des données
  const cleanData = (data: any[]) => {
    return data.map(item => {
      if (typeof item === 'number') return Math.max(0, item);
      if (typeof item === 'string') {
        const num = parseFloat(item.replace(/[^0-9.-]/g, ''));
        return isNaN(num) ? 0 : Math.max(0, num);
      }
      return 0;
    });
  };

  // Fonction de nettoyage des labels
  const cleanLabels = (labels: string[]) => {
    return labels.map(label => label || '');
  };

  try {
    const safeData = cleanData(data);
    const safeLabels = cleanLabels(labels);

    // Ici vous devriez utiliser votre vraie implémentation de Chart
    // Pour l'exemple, je montre juste un placeholder
    return (
      <View style={{ height: 200, backgroundColor: '#f5f5f5', padding: 10 }}>
        <Text>Graphique: {safeData.join(', ')}</Text>
        <Text>Couleur: {color}</Text>
        <Text>Labels: {safeLabels.join(', ')}</Text>
      </View>
    );
    
  } catch (error) {
    console.error('Erreur dans SafeChart:', error);
    return (
      <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Données indisponibles</Text>
      </View>
    );
  }
};

export default SafeChart;