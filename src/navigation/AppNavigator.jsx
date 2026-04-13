// ✅ ADDED useContext to the React import
import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Modal,
  Animated,
  Easing,
  useWindowDimensions // ✅ Imported dynamic dimensions hook
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import { LayoutDashboard, Calendar as CalendarIcon, Bell, Plus, LogOut, User } from 'lucide-react-native';

import Dashboard from '../screens/Dashboard';
import Calendar from '../screens/Calendar';
import Reminders from '../screens/Reminders';
import Profile from '../screens/Profile';
import AddEvent from '../screens/AddEvent';
import AddReminder from '../screens/AddReminder';

import { AuthContext } from '../context/AuthContext';
import { theme } from '../constants/theme';

// Fallback Colors to ensure the Modal always looks perfect
const FALLBACK_COLORS = {
  surfaceLowest: '#ffffff',
  error: '#e11d48',
  errorBg: 'rgba(225, 29, 72, 0.1)',
  onSurface: '#2d2f2c',
  onSurfaceVariant: '#5a5c58',
};

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// --- Custom Floating Action Button (FAB) for the Center ---
const CustomTabBarButton = ({ children, onPress }) => (
  <TouchableOpacity
    style={styles.fabContainer}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={styles.fab}>
      {children}
    </View>
  </TouchableOpacity>
);

function TabNavigator() {
  const navigation = useNavigation();
  const authContext = useContext(AuthContext); 
  const { width } = useWindowDimensions(); // ✅ Dynamic width that updates on rotation

  // --- Modal State & Animations ---
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const openLogoutModal = () => {
    setShowLogoutModal(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeLogoutModal = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 250,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      })
    ]).start(() => setShowLogoutModal(false));
  };

  const handleConfirmLogout = () => {
    closeLogoutModal();
    setTimeout(() => {
      if (authContext?.logout) authContext.logout();
      else if (authContext?.signOut) authContext.signOut();
    }, 250);
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.outlineVariant,
          tabBarLabelStyle: {
            fontFamily: theme.typography.bodyBold,
            fontSize: 10,
            marginBottom: Platform.OS === 'ios' ? 0 : 8,
          },
          tabBarStyle: styles.tabBar,
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={Dashboard}
          options={{
            tabBarIcon: ({ color, size }) => <LayoutDashboard size={22} color={color} strokeWidth={2.5} />
          }}
        />
        <Tab.Screen
          name="Calendar"
          component={Calendar}
          options={{
            tabBarIcon: ({ color, size }) => <CalendarIcon size={22} color={color} strokeWidth={2.5} />
          }}
        />

        {/* --- Central Elevated Add Button --- */}
        <Tab.Screen
          name="Add"
          component={View}
          options={{
            tabBarIcon: () => <Plus size={30} color="#ffffff" strokeWidth={3} />,
            tabBarLabel: () => null,
            tabBarButton: (props) => (
              <CustomTabBarButton {...props} onPress={() => navigation.navigate('AddEvent')} />
            )
          }}
        />

        <Tab.Screen
          name="Reminders"
          component={Reminders}
          options={{
            tabBarIcon: ({ color, size }) => <Bell size={22} color={color} strokeWidth={2.5} />
          }}
        />

        <Tab.Screen
          name="Profile"
          component={Profile}
          options={{
            tabBarIcon: ({ color, size }) => <User size={22} color={color} strokeWidth={2.5} />
          }}
        />
      </Tab.Navigator>

      {/* --- Custom Animated Logout Modal --- */}
      <Modal
        transparent
        visible={showLogoutModal}
        animationType="none"
        onRequestClose={closeLogoutModal}
      >
        <View style={styles.modalOverlay}>
          {/* Dark Backdrop */}
          <Animated.View
            style={[styles.modalBackdrop, { opacity: fadeAnim }]}
            onStartShouldSetResponder={closeLogoutModal}
          />

          {/* White Modal Content Card */}
          <Animated.View 
            style={[
              styles.modalContent, 
              // ✅ Dynamic width applied inline so it updates on rotation
              { 
                width: Math.min(width * 0.85, 400), // Max width of 400px on iPads/Landscape 
                opacity: fadeAnim, 
                transform: [{ scale: scaleAnim }] 
              }
            ]}
          >

            <View style={styles.modalIconWrapper}>
              <LogOut size={28} color={FALLBACK_COLORS.error} strokeWidth={2.5} style={{ marginLeft: -4 }} />
            </View>

            <Text style={styles.modalTitle}>Sign Out</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to securely sign out of your Planix account?
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmLogout} activeOpacity={0.8}>
                <Text style={styles.confirmBtnText}>Yes, sign out</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelBtn} onPress={closeLogoutModal} activeOpacity={0.6}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>

          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="AddEvent"
        component={AddEvent}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="AddReminder"
        component={AddReminder}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 20,
    right: 20,
    elevation: 10,
    backgroundColor: '#ffffff', 
    borderRadius: 24,
    height: 70,
    borderTopWidth: 0,
    paddingBottom: 0,
    shadowColor: '#006666',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  fabContainer: {
    top: -24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#006666',
    borderWidth: 6,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#006666',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },

  // --- Animated Modal Styles ---
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)', 
  },
  modalContent: {
    // Width removed from here, moved to inline styles
    backgroundColor: FALLBACK_COLORS.surfaceLowest,
    borderRadius: 36,
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 15,
  },
  modalIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: FALLBACK_COLORS.errorBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 22,
    fontWeight: '800',
    color: FALLBACK_COLORS.onSurface,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: FALLBACK_COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  modalActions: {
    width: '100%',
    gap: 12,
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 100,
    backgroundColor: FALLBACK_COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: FALLBACK_COLORS.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  cancelBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 100,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 15,
    fontWeight: '600',
    color: FALLBACK_COLORS.onSurfaceVariant,
  },
});