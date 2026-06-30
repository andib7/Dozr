import React from 'react';
import { Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useApp } from '../state/AppContext';
import { colors } from '../theme/colors';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { LogSleepScreen } from '../screens/LogSleepScreen';
import { MorningRevealScreen } from '../screens/MorningRevealScreen';
import { OrbsScreen } from '../screens/OrbsScreen';
import { FriendsScreen } from '../screens/FriendsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{label}</Text>;
}

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.bgElevated, borderTopColor: colors.cardBorder },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textFaint,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="🌙" focused={focused} /> }}
      />
      <Tab.Screen
        name="Orbs"
        component={OrbsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="🔮" focused={focused} /> }}
      />
      <Tab.Screen
        name="Squad"
        component={FriendsScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="🏆" focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bgElevated, text: colors.text, border: colors.cardBorder, primary: colors.accent },
};

export function RootNavigator() {
  const { data, ready } = useApp();

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.bgElevated }, headerTintColor: colors.text }}>
        {!data.onboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="LogSleep" component={LogSleepScreen} options={{ title: 'Log Sleep', presentation: 'modal' }} />
            <Stack.Screen name="Reveal" component={MorningRevealScreen} options={{ headerShown: false, presentation: 'fullScreenModal' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
