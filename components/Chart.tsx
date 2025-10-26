import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from './ThemeContext';

interface ChartProps {
  data: number[];
  color: string;
  labels?: string[];
}

export default function Chart({ data, color, labels }: ChartProps) {
  const { theme } = useTheme();
  const screenWidth = Dimensions.get('window').width - 40;

  return (
    <View style={styles.container}>
      <LineChart
        data={{
          labels: labels || [],
          datasets: [{ data }],
        }}
        width={screenWidth}
        height={200}
        chartConfig={{
          backgroundColor: theme.backgroundColor,
          backgroundGradientFrom: theme.backgroundColor,
          backgroundGradientTo: theme.backgroundColor,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(${hexToRgb(color)}, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(${hexToRgb(theme.textColor)}, ${opacity})`,
          style: {
            borderRadius: 16,
          },
          propsForDots: {
            r: '4',
            strokeWidth: '2',
            stroke: color,
          },
        }}
        bezier
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
      />
    </View>
  );
}

// Fonction utilitaire pour convertir hex en rgb
function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '0, 0, 0';
}

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
});