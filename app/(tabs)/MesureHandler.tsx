import { View } from 'react-native';
import BraceletInfo from '../../components/BraceletInfo';
import MesureHandler from '@/components/MesureHandler';

export default function BraceletScreen() {
  return (
    <View style={{ flex: 1 }}>
      <MesureHandler/>
    </View>
  );
}