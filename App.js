import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { View, StyleSheet, TouchableOpacity, Text, StatusBar } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Clock, ListMusic } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { PanResponder, Animated } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import PlaylistsScreen from './src/screens/PlaylistsScreen';
import Player from './src/components/Player';
import { PlayerProvider } from './src/utils/PlayerContext';
import { Theme } from './src/utils/Theme';

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AlbumDetailScreen from './src/screens/AlbumDetailScreen';
import SectionDetailScreen from './src/screens/SectionDetailScreen';

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();

function GlassTabBar({ state, descriptors, navigation, insets, position }) {
  // ... existing GlassTabBar implementation ...
  const [tabWidth, setTabWidth] = React.useState(0);
  const currentIndexRef = React.useRef(state.index);
  const startIndexRef = React.useRef(state.index);

  React.useEffect(() => {
    currentIndexRef.current = state.index;
  }, [state.index]);

  const translateX = position.interpolate({
    inputRange: state.routes.map((_, i) => i),
    outputRange: state.routes.map((_, i) => i * tabWidth)
  });

  const panResponder = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (evt, gestureState) => Math.abs(gestureState.dx) > 10,
    onPanResponderGrant: () => {
      startIndexRef.current = currentIndexRef.current;
    },
    onPanResponderMove: (evt, gestureState) => {
      if (tabWidth === 0) return;
      const offset = gestureState.dx / tabWidth;
      const targetIndex = Math.round(startIndexRef.current + offset);
      const boundedIndex = Math.max(0, Math.min(targetIndex, state.routes.length - 1));
      if (boundedIndex !== currentIndexRef.current) {
        const routeName = state.routes[boundedIndex].name;
        navigation.navigate({ name: routeName, merge: true });
      }
    }
  }), [tabWidth, state.routes, navigation]);

  return (
    <View style={{
      position: 'absolute', bottom: insets.bottom + 20, left: 16, right: 16,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'transparent',
      elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.5, shadowRadius: 24
    }}>
      <View
        {...panResponder.panHandlers}
        onLayout={(e) => setTabWidth(e.nativeEvent.layout.width / state.routes.length)}
        style={{
          flex: 1, height: 72, borderRadius: 36, overflow: 'hidden',
          backgroundColor: Theme.colors.surface,
          borderWidth: 1.5, borderColor: Theme.colors.border
        }}
      >
        <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />

        {tabWidth > 0 && (
          <Animated.View style={{
            position: 'absolute',
            width: tabWidth - 12,
            height: 60,
            backgroundColor: Theme.colors.glassHighlight,
            borderRadius: 30,
            top: 6,
            left: 6,
            transform: [{ translateX }],
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.1)'
          }} />
        )}

        <View style={{ flexDirection: 'row', flex: 1, alignItems: 'center' }}>
          {state.routes.map((route, index) => {
            const isFocused = state.index === index;
            const { options } = descriptors[route.key];
            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) navigation.navigate({ name: route.name, merge: true });
            };

            const color = isFocused ? Theme.colors.primary : Theme.colors.textMuted;
            const glowStyle = isFocused ? {
              textShadowColor: Theme.colors.primary,
              textShadowOffset: { width: 0, height: 0 },
              textShadowRadius: 8
            } : {};

            return (
              <TouchableOpacity
                key={route.key} onPress={onPress}
                activeOpacity={1}
                style={{
                  flex: 1, alignItems: 'center', justifyContent: 'center',
                  height: 60, borderRadius: 30, backgroundColor: 'transparent'
                }}
              >
                {options.tabBarIcon && options.tabBarIcon({ color, size: 22 })}
                <Text style={[{ color, fontSize: 10, marginTop: 4, fontWeight: isFocused ? '800' : '500' }, glowStyle]}>
                  {route.name.toUpperCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      tabBarPosition="bottom"
      swipeEnabled={true}
      tabBar={(props) => <GlassTabBar {...props} insets={insets} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color }) => <Home color={color} size={22} /> }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ tabBarIcon: ({ color }) => <Clock color={color} size={22} /> }}
      />
      <Tab.Screen
        name="Playlists"
        component={PlaylistsScreen}
        options={{ tabBarIcon: ({ color }) => <ListMusic color={color} size={22} /> }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ tabBarIcon: ({ color }) => <Search color={color} size={22} /> }}
      />
    </Tab.Navigator>
  );
}

const customDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Theme.colors.background,
    card: Theme.colors.background,
    text: Theme.colors.text,
    border: Theme.colors.border,
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PlayerProvider>
        <StatusBar barStyle="light-content" />
        <NavigationContainer theme={customDarkTheme}>
          <View style={{ flex: 1, backgroundColor: Theme.colors.background }}>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen name="AlbumDetail" component={AlbumDetailScreen} />
              <Stack.Screen name="SectionDetail" component={SectionDetailScreen} />
            </Stack.Navigator>
            <Player />
          </View>
        </NavigationContainer>
      </PlayerProvider>
    </SafeAreaProvider>
  );
}
