import React, { useContext, useMemo, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Animated,
  Platform,
  SectionList,
  Modal,
  Easing,
  useWindowDimensions // ✅ Added for dynamic rotation support
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Bell, Clock, Trash2, RefreshCw, AlertCircle, Plus, CheckCircle2, AlertTriangle } from 'lucide-react-native';
import { ReminderContext } from '../context/ReminderContext';
import { EventContext } from '../context/EventContext';
import { theme } from '../constants/theme';
import ScreenWrapper from '../components/layout/ScreenWrapper';
import Loader from '../components/ui/Loader';
import { format } from 'date-fns';

// CoachPro Premium Color Palette
const CP_COLORS = {
  primary: '#006666',
  primaryContainer: '#8dedec',
  surface: '#f7f7f2',
  surfaceLowest: '#ffffff',
  outline: '#767773',
  outlineVariant: '#adada9',
  onSurface: '#2d2f2c',
  onSurfaceVariant: '#5a5c58',
  secondary: '#006a34',
  tertiary: '#006479',
};

export default function Reminders() {
  const navigation = useNavigation();
  const { reminders, deleteReminder, fetchReminders, loading: remindersLoading } = useContext(ReminderContext);
  const { events, loading: eventsLoading, fetchEvents, error } = useContext(EventContext);
  
  // ✅ Dynamic width hook
  const { width } = useWindowDimensions();

  // --- Page Animations ---
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  // --- Delete Modal State & Animations ---
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const modalFadeAnim = useRef(new Animated.Value(0)).current;
  const modalScaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    fetchReminders();
    fetchEvents();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // --- Data Processing ---
  const allReminders = useMemo(() => {
    const list = [];

    // Custom Reminders
    (reminders || []).forEach(r => {
      list.push({ ...r, isCustom: true, dateObj: new Date(r.remindAt), eventType: 'custom' });
    });

    // Google Calendar Reminders
    (events || []).forEach(ev => {
      if (ev.reminders && ev.reminders.length > 0) {
        const evDate = new Date(ev.date);
        if (ev.startTime && !ev.allDay) {
          const [h, m] = ev.startTime.split(':');
          evDate.setHours(parseInt(h), parseInt(m), 0);
        }

        ev.reminders.forEach((rem, idx) => {
          const mins = rem.value || rem.minutes || 0;
          const fireTime = new Date(evDate.getTime() - mins * 60000);
          list.push({
            id: `gcal-${ev.id}-${idx}`,
            event: ev.title,
            eventType: ev.eventType || 'event',
            remindAt: fireTime.toISOString(),
            dateObj: fireTime,
            isCustom: false,
            minsBefore: mins,
          });
        });
      }
    });

    return list.sort((a, b) => a.dateObj - b.dateObj);
  }, [events, reminders]);

  const sections = useMemo(() => {
    const now = new Date();
    const upcoming = allReminders.filter(r => r.dateObj >= now);
    const past = allReminders.filter(r => r.dateObj < now).reverse();

    const result = [];
    if (upcoming.length > 0) result.push({ title: 'Upcoming Alerts', data: upcoming, isPast: false });
    if (past.length > 0) result.push({ title: 'Past Alerts', data: past, isPast: true });

    return result;
  }, [allReminders]);

  // --- Actions ---
  const handleSync = () => {
    fetchReminders();
    fetchEvents();
  };

  // --- Modal Handlers ---
  const openDeleteModal = (item) => {
    setItemToDelete(item);
    setShowDeleteModal(true);
    Animated.parallel([
      Animated.timing(modalFadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(modalScaleAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeDeleteModal = () => {
    Animated.parallel([
      Animated.timing(modalFadeAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(modalScaleAnim, {
        toValue: 0.9,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      })
    ]).start(() => {
      setShowDeleteModal(false);
      setItemToDelete(null);
    });
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await deleteReminder(itemToDelete.id);
      closeDeleteModal();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  // --- Render Item ---
  const renderItem = ({ item, index, section }) => {
    const isPast = section.isPast;

    const delay = Math.min(index * 80, 400);
    const itemSlide = new Animated.Value(15);
    const itemFade = new Animated.Value(0);

    Animated.parallel([
      Animated.timing(itemFade, { toValue: 1, duration: 350, delay, useNativeDriver: true }),
      Animated.timing(itemSlide, { toValue: 0, duration: 350, delay, useNativeDriver: true })
    ]).start();

    return (
      <Animated.View style={[styles.cardWrapper, { opacity: itemFade, transform: [{ translateY: itemSlide }] }]}>
        <View style={[styles.card, isPast && styles.pastCard]}>

          <View style={[styles.iconBox, isPast ? styles.pastIconBox : item.isCustom ? styles.customIconBox : styles.gcalIconBox]}>
            {item.eventType === 'birthday' ? <Text style={styles.emojiIcon}>🎂</Text> :
              item.eventType === 'task' ? <Text style={styles.emojiIcon}>✅</Text> :
                <Bell size={20} color={isPast ? CP_COLORS.outlineVariant : item.isCustom ? CP_COLORS.tertiary : CP_COLORS.primary} strokeWidth={2.5} />}
          </View>

          <View style={styles.cardInfo}>
            <Text style={[styles.cardTitle, isPast && styles.pastText]} numberOfLines={1}>
              {item.event || item.message || 'Reminder'}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.timeBadge}>
                <Clock size={12} color={isPast ? CP_COLORS.outlineVariant : CP_COLORS.onSurfaceVariant} strokeWidth={2} />
                <Text style={[styles.cardTime, isPast && { color: CP_COLORS.outlineVariant }]}>
                  {format(item.dateObj, 'MMM d')} • {format(item.dateObj, 'h:mm a')}
                </Text>
              </View>

              {!item.isCustom && item.minsBefore !== undefined && (
                <View style={[styles.tagBadge, isPast && styles.pastTagBadge]}>
                  <Text style={[styles.tagText, isPast && { color: CP_COLORS.outlineVariant }]}>
                    {item.minsBefore >= 60 ? `${item.minsBefore / 60}h before` : `${item.minsBefore}m before`}
                  </Text>
                </View>
              )}
              {item.isCustom && (
                <View style={[styles.tagBadge, isPast ? styles.pastTagBadge : styles.customTagBadge]}>
                  <Text style={[styles.tagText, isPast ? { color: CP_COLORS.outlineVariant } : { color: CP_COLORS.tertiary }]}>CUSTOM</Text>
                </View>
              )}
            </View>
          </View>

          {item.isCustom && (
            <TouchableOpacity style={styles.deleteBtn} onPress={() => openDeleteModal(item)} activeOpacity={0.6}>
              <Trash2 size={18} color={isPast ? CP_COLORS.outlineVariant : CP_COLORS.outline} />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    );
  };

  // ✅ Calculate dynamic center-alignment constraint
  const maxContentWidth = Math.min(width, 600);

  return (
    <ScreenWrapper scrollable={false} style={{ backgroundColor: CP_COLORS.surface }}>
      <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIconWrap}>
            <Bell size={24} color={CP_COLORS.secondary} strokeWidth={2.5} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>Synced alerts & reminders.</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleSync} disabled={remindersLoading || eventsLoading} style={styles.iconBtn} activeOpacity={0.7}>
            <RefreshCw size={20} color={CP_COLORS.onSurface} strokeWidth={2.5} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('AddReminder')} style={styles.addBtn} activeOpacity={0.8}>
            <Plus size={20} color={CP_COLORS.surfaceLowest} strokeWidth={3} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.View style={[styles.statsRow, { opacity: fadeAnim }]}>
        <View style={styles.statChip}>
          <CheckCircle2 size={14} color={CP_COLORS.secondary} strokeWidth={2.5} />
          <Text style={styles.statTextActive}>
            {allReminders.filter(r => r.dateObj >= new Date()).length} Upcoming
          </Text>
        </View>
        <View style={[styles.statChip, styles.statChipPast]}>
          <Clock size={14} color={CP_COLORS.onSurfaceVariant} strokeWidth={2.5} />
          <Text style={styles.statTextPast}>
            {allReminders.filter(r => r.dateObj < new Date()).length} Past
          </Text>
        </View>
      </Animated.View>

      {error && (
        <View style={styles.errorBanner}>
          <AlertCircle size={16} color={CP_COLORS.surfaceLowest} strokeWidth={2.5} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* ✅ Center the list visually on large screens using a wrapper View */}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: maxContentWidth, flex: 1 }}>
          {(remindersLoading || eventsLoading) && allReminders.length === 0 ? (
            <Loader style={{ flex: 1 }} />
          ) : (
            <SectionList
              sections={sections}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              stickySectionHeadersEnabled={false}
              refreshControl={
                <RefreshControl
                  refreshing={remindersLoading || eventsLoading}
                  onRefresh={handleSync}
                  colors={[CP_COLORS.primary]}
                  tintColor={CP_COLORS.primary}
                />
              }
              renderSectionHeader={({ section: { title, isPast } }) => (
                <Animated.View style={[styles.sectionHeader, { opacity: fadeAnim }]}>
                  <View style={[styles.sectionDot, isPast && { backgroundColor: CP_COLORS.outlineVariant }]} />
                  <Text style={[styles.sectionTitle, isPast && { color: CP_COLORS.outline }]}>{title}</Text>
                </Animated.View>
              )}
              ListEmptyComponent={
                <Animated.View style={[styles.empty, { opacity: fadeAnim }]}>
                  <View style={styles.emptyIconWrap}>
                    <Bell size={40} color={CP_COLORS.outlineVariant} strokeWidth={1.5} />
                  </View>
                  <Text style={styles.emptyTitle}>No alerts set</Text>
                  <Text style={styles.emptyText}>Add reminders to your events to see them here.</Text>
                </Animated.View>
              }
            />
          )}
        </View>
      </View>

      {/* --- Custom Animated Delete Modal --- */}
      <Modal
        transparent
        visible={showDeleteModal}
        animationType="none"
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.modalOverlay}>
          {/* Faded Backdrop */}
          <Animated.View
            style={[styles.modalBackdrop, { opacity: modalFadeAnim }]}
            onStartShouldSetResponder={closeDeleteModal}
          />

          {/* Modal Content Card */}
          <Animated.View 
            style={[
              styles.modalContent, 
              // ✅ Apply dynamic inline width limits for rotation
              { width: Math.min(width * 0.85, 400), opacity: modalFadeAnim, transform: [{ scale: modalScaleAnim }] }
            ]}
          >

            <View style={styles.modalIconWrapper}>
              <View style={styles.modalIconInner}>
                <AlertTriangle size={32} color={theme.colors.error} strokeWidth={2.5} />
              </View>
            </View>

            <Text style={styles.modalTitle}>Delete Reminder</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to delete the reminder for <Text style={{ fontWeight: '700', color: CP_COLORS.onSurface }}>"{itemToDelete?.event || itemToDelete?.message}"</Text>?
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={closeDeleteModal} activeOpacity={0.7} disabled={isDeleting}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirmDelete} activeOpacity={0.8} disabled={isDeleting}>
                <Trash2 size={16} color="#ffffff" strokeWidth={2.5} style={{ marginRight: 6 }} />
                <Text style={styles.confirmBtnText}>{isDeleting ? 'Deleting...' : 'Delete'}</Text>
              </TouchableOpacity>
            </View>

          </Animated.View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  // --- Header ---
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconWrap: {
    padding: 10,
    backgroundColor: 'rgba(0, 106, 52, 0.1)', // Secondary color opacity
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 106, 52, 0.15)',
  },
  headerTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 24,
    color: CP_COLORS.onSurface,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 13,
    color: CP_COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 10,
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  addBtn: {
    padding: 10,
    backgroundColor: CP_COLORS.primary,
    borderRadius: 12,
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  // --- Stats Row ---
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 106, 52, 0.1)',
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(0, 106, 52, 0.15)',
  },
  statChipPast: {
    backgroundColor: CP_COLORS.surfaceLowest,
    borderColor: 'rgba(173,173,169,0.3)',
  },
  statTextActive: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 11,
    color: CP_COLORS.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statTextPast: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 11,
    color: CP_COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // --- Banners & Lists ---
  errorBanner: {
    backgroundColor: theme.colors.error,
    padding: 14,
    marginHorizontal: 20,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  errorText: {
    color: CP_COLORS.surfaceLowest,
    fontSize: 13,
    marginLeft: 8,
    fontFamily: theme.typography.bodyBold,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 120 : 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    marginBottom: 12,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CP_COLORS.secondary,
  },
  sectionTitle: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: CP_COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },

  // --- Cards ---
  cardWrapper: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  pastCard: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  customIconBox: { backgroundColor: 'rgba(0, 100, 121, 0.1)' },
  gcalIconBox: { backgroundColor: 'rgba(0, 102, 102, 0.1)' },
  pastIconBox: { backgroundColor: 'rgba(173,173,169,0.15)' },
  emojiIcon: { fontSize: 22 },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 16,
    fontWeight: '700',
    color: CP_COLORS.onSurface,
    marginBottom: 6,
  },
  pastText: {
    color: CP_COLORS.onSurfaceVariant,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardTime: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: CP_COLORS.onSurfaceVariant,
  },
  tagBadge: {
    backgroundColor: CP_COLORS.surface,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
  },
  customTagBadge: {
    backgroundColor: 'rgba(0, 100, 121, 0.05)',
    borderColor: 'rgba(0, 100, 121, 0.1)',
  },
  pastTagBadge: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(173,173,169,0.2)',
  },
  tagText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 9,
    color: CP_COLORS.outline,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deleteBtn: {
    padding: 8,
    marginLeft: 4,
  },

  // --- Empty State ---
  empty: {
    paddingVertical: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    borderStyle: 'dashed',
    marginTop: 10,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  emptyTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 18,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
    marginBottom: 8,
  },
  emptyText: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 13,
    color: CP_COLORS.outline,
    textAlign: 'center',
    maxWidth: '75%',
    lineHeight: 18,
  },

  // --- Animated Modal Styles ---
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
    // Width applied inline
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 32,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalIconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(240, 104, 120, 0.1)', // Error tint background
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalIconInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(240, 104, 120, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 22,
    fontWeight: '800',
    color: theme.colors.onSurface,
    marginBottom: 12,
  },
  modalSubtitle: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
    paddingHorizontal: 10,
  },
  modalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 15,
    color: theme.colors.onSurfaceVariant,
  },
  confirmBtn: {
    flex: 1.2,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 15,
    color: '#ffffff',
  },
});