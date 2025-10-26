import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bracelet"
        options={{
          title: 'Mon bracelet',
          tabBarIcon: ({ color }) => <Ionicons name="watch" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="MesureHandler"
        options={{
          title: 'Mon bracelet',
          tabBarIcon: ({ color }) => <Ionicons name="analytics" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}