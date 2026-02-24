import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Search, Clock, ListMusic } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { PanResponder, Animated, Easing } from 'react-native';

import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import PlaylistsScreen from './src/screens/PlaylistsScreen';
import Player from './src/components/Player';
import { PlayerProvider } from './src/utils/PlayerContext';

const Tab = createMaterialTopTabNavigator();

function GlassTabBar({ state, descriptors, navigation, insets, position }) {
  // Animation values for the liquid glass pill
  const [tabWidth, setTabWidth] = React.useState(0);

  // Fix pan responder state staleness
  const currentIndexRef = React.useRef(state.index);
  const startIndexRef = React.useRef(state.index);

  React.useEffect(() => {
    currentIndexRef.current = state.index;
  }, [state.index]);

  // Instead of an effect-based spring jump, we sync the highlight directly to the screen swipe position
  const translateX = position.interpolate({
    inputRange: state.routes.map((_, i) => i),
    outputRange: state.routes.map((_, i) => i * tabWidth)
  });

  // Handle swiping across the tabs pill to change screens
  const panResponder = React.useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (evt, gestureState) => Math.abs(gestureState.dx) > 10,
    onPanResponderGrant: () => {
      // Store the index where the drag started
      startIndexRef.current = currentIndexRef.current;
    },
    onPanResponderMove: (evt, gestureState) => {
      if (tabWidth === 0) return;

      // Calculate how many tabs worth of distance we dragged
      const offset = gestureState.dx / tabWidth;
      const targetIndex = Math.round(startIndexRef.current + offset);
      const boundedIndex = Math.max(0, Math.min(targetIndex, state.routes.length - 1));

      // If we dragged far enough to hit a different tab, navigate
      if (boundedIndex !== currentIndexRef.current) {
        const routeName = state.routes[boundedIndex].name;
        navigation.navigate({ name: routeName, merge: true });
      }
    }
  }), [tabWidth, state.routes, navigation]);

  return (
    <View style={{
      position: 'absolute', bottom: insets.bottom + 20, left: 20, right: 20,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'transparent',
      elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20
    }}>
      {/* Main Tabs Pill */}
      <View
        {...panResponder.panHandlers}
        onLayout={(e) => setTabWidth(e.nativeEvent.layout.width / state.routes.length)}
        style={{
          flex: 1, height: 70, borderRadius: 35, overflow: 'hidden',
          backgroundColor: 'rgba(255, 255, 255, 0.75)',
          borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.4)'
        }}
      >
        <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />

        {/* Liquid Glass Highlight Animated Pill synced to scroll position */}
        {tabWidth > 0 && (
          <Animated.View style={{
            position: 'absolute',
            width: tabWidth,
            height: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.6)',
            borderRadius: 35,
            transform: [{ translateX }]
          }} />
        )}

        <View style={{ flexDirection: 'row', flex: 1, paddingHorizontal: 0, alignItems: 'center' }}>
          {state.routes.map((route, index) => {
            const isFocused = state.index === index;
            const { options } = descriptors[route.key];

            const onPress = () => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!isFocused && !event.defaultPrevented) navigation.navigate({ name: route.name, merge: true });
            };

            const color = isFocused ? '#F43F5E' : '#52525B';

            return (
              <TouchableOpacity
                key={route.key} onPress={onPress}
                activeOpacity={1} // Prevent highlight flash since we have the liquid animator
                style={{
                  flex: 1, alignItems: 'center', justifyContent: 'center',
                  height: 60, borderRadius: 30, backgroundColor: 'transparent'
                }}
              >
                {options.tabBarIcon && options.tabBarIcon({ color, size: 24 })}
                <Text style={{ color, fontSize: 10, marginTop: 4, fontWeight: isFocused ? '600' : '400' }}>{route.name}</Text>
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
        options={{ tabBarIcon: ({ color }) => <Home color={color} size={24} /> }}
      />

      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ tabBarIcon: ({ color }) => <Clock color={color} size={24} /> }}
      />
      <Tab.Screen
        name="Playlists"
        component={PlaylistsScreen}
        options={{ tabBarIcon: ({ color }) => <ListMusic color={color} size={24} /> }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ tabBarIcon: ({ color }) => <Search color={color} size={24} /> }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PlayerProvider>
        <NavigationContainer theme={DarkTheme}>
          <View style={{ flex: 1 }}>
            <MainTabs />
            <Player />
          </View>
        </NavigationContainer>
      </PlayerProvider>
    </SafeAreaProvider>
  );
}
