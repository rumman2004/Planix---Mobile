import React, { useContext, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Animated,
  Easing,
  Platform,
  useWindowDimensions // ✅ Added for dynamic rotation support
} from 'react-native';
import { LogOut, User, Mail, ShieldCheck, ChevronRight, Smartphone, Camera } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { theme } from '../constants/theme';
import ScreenWrapper from '../components/layout/ScreenWrapper';

// Fallback colors for an ultra-clean UI
const UI_COLORS = {
  background: '#F8F9FA',
  card: '#FFFFFF',
  border: '#E5E7EB',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  primaryTint: '#F0FDF4', 
  primary: '#059669',     
  errorTint: '#FEF2F2',
  error: '#DC2626',
};

export default function Profile() {
  const { user, logout } = useContext(AuthContext);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  
  // ✅ Dynamic width hook
  const { width } = useWindowDimensions();

  // Safely grab the avatar prioritizing avatar_url
  const avatarImage = user?.avatar_url || user?.picture;

  // --- Modal Animation Values ---
  const modalFadeAnim = useRef(new Animated.Value(0)).current;
  const modalScaleAnim = useRef(new Animated.Value(0.95)).current;

  // --- Staggered Entrance Animation Values ---
  const entranceAnims = useRef([...Array(4)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.stagger(80, entranceAnims.map(anim =>
      Animated.spring(anim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      })
    )).start();
  }, []);

  const getAnimatedStyle = (index) => ({
    opacity: entranceAnims[index],
    transform: [{
      translateY: entranceAnims[index].interpolate({
        inputRange: [0, 1],
        outputRange: [20, 0], // Subtle upward slide
      })
    }]
  });

  const openLogoutModal = () => {
    setShowLogoutModal(true);
    Animated.parallel([
      Animated.timing(modalFadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(modalScaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeLogoutModal = () => {
    Animated.parallel([
      Animated.timing(modalFadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(modalScaleAnim, {
        toValue: 0.95,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start(() => setShowLogoutModal(false));
  };

  const handleConfirmLogout = () => {
    closeLogoutModal();
    setTimeout(() => {
      if (logout) logout();
    }, 250);
  };

  // ✅ Max width constraint for centered layout on large screens
  const maxContentWidth = Math.min(width, 600);

  return (
    <ScreenWrapper contentContainerStyle={styles.container} style={{ backgroundColor: UI_COLORS.background }}>
      
      {/* ✅ Wrapper to center content during rotation/landscape mode */}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: maxContentWidth }}>
          
          {/* --- 1. Header --- */}
          <Animated.View style={[styles.header, getAnimatedStyle(0)]}>
            <Text style={styles.headerTitle}>Account</Text>
          </Animated.View>

          {/* --- 2. Profile Card --- */}
          <Animated.View style={[styles.profileCard, getAnimatedStyle(1)]}>
            <View style={styles.avatarContainer}>
              {avatarImage ? (
                <Image source={{ uri: avatarImage }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.placeholderAvatar]}>
                  <User size={36} color={UI_COLORS.textSecondary} />
                </View>
              )}
            </View>
            
            <Text style={styles.userName}>{user?.name || 'Planix User'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>

            <View style={styles.statusBadge}>
              <ShieldCheck size={14} color={UI_COLORS.primary} strokeWidth={2.5} />
              <Text style={styles.statusText}>Verified Account</Text>
            </View>
          </Animated.View>

          {/* --- 3. Settings Sections --- */}
          <Animated.View style={[styles.sectionsWrapper, getAnimatedStyle(2)]}>
            {/* Preferences Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Preferences</Text>
              <View style={styles.menuList}>
                <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                  <View style={styles.menuItemLeft}>
                    <View style={[styles.iconBox, { backgroundColor: UI_COLORS.primaryTint }]}>
                      <Mail size={18} color={UI_COLORS.primary} />
                    </View>
                    <Text style={styles.menuLabel}>Email Notifications</Text>
                  </View>
                  <ChevronRight size={18} color={UI_COLORS.border} />
                </TouchableOpacity>
              </View>
            </View>

            {/* About Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <View style={styles.menuList}>
                <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                  <View style={styles.menuItemLeft}>
                    <View style={[styles.iconBox, { backgroundColor: '#F3F4F6' }]}>
                      <Smartphone size={18} color={UI_COLORS.textSecondary} />
                    </View>
                    <Text style={styles.menuLabel}>Planix Mobile</Text>
                  </View>
                  <Text style={styles.versionTag}>v1.0.0</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          {/* --- 4. Logout Button --- */}
          <Animated.View style={[styles.logoutWrapper, getAnimatedStyle(3)]}>
            <TouchableOpacity style={styles.logoutBtn} onPress={openLogoutModal} activeOpacity={0.7}>
              <LogOut size={20} color={UI_COLORS.error} strokeWidth={2.5} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </Animated.View>

        </View>
      </View>

      {/* --- Custom Animated Logout Modal --- */}
      <Modal
        transparent
        visible={showLogoutModal}
        animationType="none"
        onRequestClose={closeLogoutModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalBackdrop, { opacity: modalFadeAnim }]}
            onStartShouldSetResponder={closeLogoutModal}
          />

          <Animated.View 
            style={[
              styles.modalContent, 
              // ✅ Dynamic inline width for the modal
              { width: Math.min(width * 0.85, 400), opacity: modalFadeAnim, transform: [{ scale: modalScaleAnim }] }
            ]}
          >
            <View style={styles.modalIconWrapper}>
              <LogOut size={28} color={UI_COLORS.error} strokeWidth={2.5} style={{ marginLeft: -4 }} />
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

    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 100, 
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 20 : 30,
    paddingBottom: 16,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 20,
    fontWeight: '800',
    color: UI_COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    marginHorizontal: 20,
    backgroundColor: UI_COLORS.card,
    borderRadius: 24, 
    borderWidth: 1,
    borderColor: UI_COLORS.border, 
    marginBottom: 32,
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative', 
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F3F4F6',
  },
  placeholderAvatar: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: UI_COLORS.border,
  },
  userName: {
    fontFamily: theme.typography.headline,
    fontSize: 22,
    fontWeight: '800',
    color: UI_COLORS.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  userEmail: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: UI_COLORS.textSecondary,
    marginBottom: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: UI_COLORS.primaryTint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 11,
    color: UI_COLORS.primary,
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '700',
  },
  sectionsWrapper: {
    width: '100%',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: UI_COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 8,
    marginLeft: 4,
  },
  menuList: {
    backgroundColor: UI_COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: UI_COLORS.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuLabel: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 16,
    color: UI_COLORS.textPrimary,
    fontWeight: '600',
  },
  versionTag: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 12,
    color: UI_COLORS.textSecondary,
  },
  logoutWrapper: {
    marginTop: 8,
    width: '100%',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: UI_COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: UI_COLORS.errorTint, 
  },
  logoutText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 16,
    fontWeight: '600',
    color: UI_COLORS.error,
    marginLeft: 8,
  },

  // --- Modal Styles ---
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', 
  },
  modalContent: {
    // Width removed from here, applied inline
    backgroundColor: UI_COLORS.card,
    borderRadius: 28,
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  modalIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: UI_COLORS.errorTint, 
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 20,
    fontWeight: '800',
    color: UI_COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: UI_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  modalActions: {
    width: '100%',
    gap: 10, 
  },
  confirmBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14, 
    backgroundColor: UI_COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  cancelBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#F3F4F6', 
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 15,
    fontWeight: '600',
    color: UI_COLORS.textPrimary,
  },
});