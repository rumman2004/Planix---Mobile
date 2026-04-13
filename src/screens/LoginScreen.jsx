import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
  StatusBar,
  useWindowDimensions // ✅ Added for dynamic rotation support
} from 'react-native';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { CalendarDays, ShieldCheck } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../constants/theme';
import Loader from '../components/ui/Loader';
import * as SecureStore from 'expo-secure-store';
import Svg, { Path } from 'react-native-svg';

// CoachPro Theme Colors
const CP_COLORS = {
  primary: '#006666',
  primaryDim: '#005959',
  primaryContainer: '#8dedec',
  surface: '#f7f7f2',
  surfaceLowest: '#ffffff',
  outline: '#767773',
  outlineVariant: '#adada9',
  onSurface: '#2d2f2c',
  onSurfaceVariant: '#5a5c58',
};

WebBrowser.maybeCompleteAuthSession();

// ✅ Custom Google SVG Icon (Matches standard Google branding)
const GoogleIcon = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <Path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <Path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <Path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </Svg>
);

export default function LoginScreen() {
  const { checkAuthStatus } = useContext(AuthContext);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // ✅ Dynamic width and height
  const { width, height } = useWindowDimensions();

  // --- Animation Values ---
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(1000)).current; // Default large value, updated in useEffect
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Set initial slide position based on dynamic height
    slideAnim.setValue(height * 0.4);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      })
    ]).start();
  }, [height]); // Re-run animation logic if height dramatically changes

  const handleGoogleLogin = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);

    try {
      const returnUrl = Linking.createURL('auth/callback');
      const backendUrl = Constants.expoConfig?.extra?.apiUrl ||
        'https://planix-server-production.up.railway.app/api';

      const authUrl = `${backendUrl}/auth/google?redirect_uri=${encodeURIComponent(returnUrl)}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, returnUrl);

      if (result.type === 'success' && result.url) {
        const parsed = Linking.parse(result.url);
        const token = parsed.queryParams?.token;

        if (token) {
          await SecureStore.setItemAsync('session_token', token);
          await checkAuthStatus();
        }
      }
    } catch (error) {
      console.warn("OAuth error:", error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // ✅ Calculate maximum width for landscape/tablets
  const maxContentWidth = Math.min(width, 500);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* --- Top Section (Hero) --- */}
      <View style={[styles.topSection, { alignItems: 'center' }]}>
        <View style={{ width: '100%', maxWidth: maxContentWidth }}>
          
          {/* Decorative faded background icon (Responsive Size) */}
          <View style={[styles.bgIconContainer, { right: -width * 0.1 }]}>
            <CalendarDays size={Math.min(width, height) * 0.8} color={CP_COLORS.primary} strokeWidth={0.5} style={styles.bgIcon} />
          </View>

          <Animated.View style={[styles.headerContent, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.logoRow}>
              <View style={styles.logoBox}>
                <CalendarDays size={24} color={CP_COLORS.surfaceLowest} strokeWidth={2.5} />
              </View>
              <Text style={styles.logoName}>Planix</Text>
            </View>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>COACHPRO EDITION</Text>
            </View>

            <Text style={styles.heroTitle}>Master your{'\n'}schedule.</Text>
            <Text style={styles.heroSubtitle}>
              The intelligent calendar and coaching companion designed for professionals.
            </Text>
          </Animated.View>
        </View>
      </View>

      {/* --- Bottom Sheet Card (Centered and Responsive) --- */}
      <Animated.View 
        style={[
          styles.bottomSheet, 
          { 
            transform: [{ translateY: slideAnim }],
            // Ensure bottom sheet centers on iPads/Landscape but stays full width on mobile
            alignSelf: 'center',
            width: '100%',
            maxWidth: width > 600 ? 500 : '100%',
            borderTopLeftRadius: width > 600 ? 40 : 40,
            borderTopRightRadius: width > 600 ? 40 : 40,
          }
        ]}
      >
        <Text style={styles.welcomeText}>Get Started</Text>

        <TouchableOpacity
          style={styles.googleBtn}
          onPress={handleGoogleLogin}
          activeOpacity={0.7}
          disabled={isLoggingIn}
        >
          {isLoggingIn ? (
            <Loader size={20} color="#1F1F1F" />
          ) : (
            <>
              {/* ✅ New SVG Google Icon */}
              <GoogleIcon size={22} />
              <Text style={styles.googleBtnText}>Sign in with Google</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.securityBadge}>
          <ShieldCheck size={16} color={CP_COLORS.primary} strokeWidth={2.5} />
          <Text style={styles.securityText}>Secured by Google OAuth 2.0</Text>
        </View>

        <Text style={styles.termsText}>
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </Text>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CP_COLORS.surface,
  },

  // --- Top Section (Hero) ---
  topSection: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 80 : 60,
    paddingHorizontal: 32,
    position: 'relative',
    overflow: 'hidden',
  },
  bgIconContainer: {
    position: 'absolute',
    top: -20,
    opacity: 0.03,
  },
  bgIcon: {
    transform: [{ rotate: '15deg' }],
  },
  headerContent: {
    flex: 1,
    justifyContent: 'flex-start',
    marginTop: 20,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: CP_COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoName: {
    fontFamily: theme.typography.headline,
    fontSize: 28,
    color: CP_COLORS.onSurface,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 102, 102, 0.08)',
    borderRadius: 8,
    marginBottom: 40,
  },
  badgeText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 10,
    color: CP_COLORS.primary,
    letterSpacing: 1.5,
    fontWeight: '800',
  },
  heroTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 42,
    fontWeight: '900',
    color: CP_COLORS.onSurface,
    letterSpacing: -1.5,
    lineHeight: 48,
    marginBottom: 16,
  },
  heroSubtitle: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 16,
    color: CP_COLORS.onSurfaceVariant,
    lineHeight: 24,
    maxWidth: '90%',
  },

  // --- Bottom Sheet ---
  bottomSheet: {
    backgroundColor: CP_COLORS.surfaceLowest,
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: Platform.OS === 'ios' ? 48 : 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 20,
    alignItems: 'center',
  },
  welcomeText: {
    fontFamily: theme.typography.headline,
    fontSize: 20,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
    marginBottom: 24,
    alignSelf: 'flex-start',
  },

  // --- Button (Matches Image perfectly) ---
  googleBtn: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#F3F4F6', // Flat, light gray background from image
    borderRadius: 100, // Perfect pill shape
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  googleBtnText: {
    fontFamily: theme.typography.bodyBold, // Change to headline if you want it thicker
    color: '#1F1F1F', // Standard Google dark text
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12, // Space between SVG and Text
  },

  // --- Footer Elements ---
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CP_COLORS.primaryContainer + '40', 
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    marginBottom: 24,
  },
  securityText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: CP_COLORS.primary,
    marginLeft: 8,
  },
  termsText: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 12,
    color: CP_COLORS.outline,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20,
  }
});