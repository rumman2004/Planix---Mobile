import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import * as Network from 'expo-network';
import { WifiOff } from 'lucide-react-native';
import { theme } from '../constants/theme';

export default function ConnectivityManager() {
  const [isConnected, setIsConnected] = useState(true);
  const translateY = useState(new Animated.Value(-100))[0];

  useEffect(() => {
    let interval;
    const checkConnection = async () => {
      const status = await Network.getNetworkStateAsync();
      const connected = status.isConnected && status.isInternetReachable !== false;
      
      if (connected !== isConnected) {
        setIsConnected(connected);
        Animated.spring(translateY, {
          toValue: connected ? -100 : 0,
          useNativeDriver: true,
          tension: 20,
          friction: 7,
        }).start();
      }
    };

    // Polling is often more reliable than event listeners in some Expo versions
    interval = setInterval(checkConnection, 3000);
    checkConnection();

    return () => clearInterval(interval);
  }, [isConnected]);

  return (
    <Animated.View style={[styles.banner, { transform: [{ translateY }] }]}>
      <WifiOff size={16} color="#fff" />
      <Text style={styles.text}>No internet connection. Using cached data.</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 40, // Below potential notches
    left: 20,
    right: 20,
    backgroundColor: theme.colors.error,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  text: {
    fontFamily: theme.typography.bodyBold,
    color: '#fff',
    fontSize: 12,
    marginLeft: 8,
  },
});
