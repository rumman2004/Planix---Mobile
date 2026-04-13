import React, { useContext, useMemo, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  RefreshControl, 
  Modal, 
  Animated, 
  Easing,
  useWindowDimensions // ✅ Imported for dynamic responsiveness
} from 'react-native';
import { ChevronLeft, ChevronRight, Plus, MapPin, Video, Clock, CalendarDays, Trash2, AlertTriangle, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { EventContext } from '../context/EventContext';
import { theme } from '../constants/theme';
import ScreenWrapper from '../components/layout/ScreenWrapper';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// CoachPro Specific Colors
const CP_COLORS = {
  primary: '#006666',
  primaryContainer: '#8dedec',
  surface: '#f7f7f2',
  surfaceLowest: '#ffffff',
  outline: '#767773',
  outlineVariant: '#adada9',
  onSurface: '#2d2f2c',
  onSurfaceVariant: '#5a5c58',
};

const DOT_COLORS = {
  birthday: '#006a34', // Secondary
  task: '#006479',     // Tertiary
  event: '#006666',    // Primary
  holiday: '#3f51b5',  // Indigo/Festive
};

export default function CalendarScreen() {
  const navigation = useNavigation();
  const { events, loading, fetchEvents, deleteEvent } = useContext(EventContext);
  
  // ✅ Dynamic width for rotation support
  const { width } = useWindowDimensions(); 

  const [today] = useState(new Date());
  const [current, setCurrent] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);

  // Custom Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null); 
  const [isDeleting, setIsDeleting] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const year = current.getFullYear();
  const month = current.getMonth();

  // --- Navigation Logic ---
  const handlePrevMonth = () => setCurrent(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrent(new Date(year, month + 1, 1));
  const handleToday = () => {
    const t = new Date();
    setCurrent(new Date(t.getFullYear(), t.getMonth(), 1));
    setSelected(t);
  };

  // --- Delete Modal Logic ---
  const openDeleteModal = (ev) => {
    setEventToDelete(ev);
    setShowDeleteModal(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeDeleteModal = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 200,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      })
    ]).start(() => {
      setShowDeleteModal(false);
      setEventToDelete(null);
    });
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    try {
      if (deleteEvent) {
        await deleteEvent(eventToDelete.id);
      }
      closeDeleteModal();
    } catch (err) {
      console.error("Failed to delete event", err);
      alert("Failed to delete event. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // --- Grid Calculations ---
  const grid = useMemo(() => {
    const cells = [];
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    for (let i = 0; i < firstDayOfMonth; i++) {
      const prevDate = daysInPrevMonth - firstDayOfMonth + i + 1;
      cells.push({ date: new Date(year, month - 1, prevDate), isCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: new Date(year, month, d), isCurrentMonth: true });
    }
    const remainingCells = 42 - cells.length;
    for (let d = 1; d <= remainingCells; d++) {
      cells.push({ date: new Date(year, month + 1, d), isCurrentMonth: false });
    }
    return cells;
  }, [year, month]);

  // --- Map Events ---
  const eventsByDate = useMemo(() => {
    const map = {};
    (events || []).forEach(ev => {
      if (!ev.date) return;
      const d = new Date(ev.date);
      const key = d.toDateString();
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    });
    return map;
  }, [events]);

  const selectedEvents = selected ? (eventsByDate[selected.toDateString()] || []) : [];
  const isToday = d => d.toDateString() === today.toDateString();
  const isSelected = d => selected && d.toDateString() === selected.toDateString();

  // ✅ Calculate a dynamic max width for the main content to prevent stretching on iPads/Landscape
  const maxContentWidth = Math.min(width - 48, 600); // 48 is padding (24px each side)

  return (
    <ScreenWrapper scrollable={false} style={{ backgroundColor: CP_COLORS.surface }}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]} // Center content in landscape
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchEvents} tintColor={CP_COLORS.primary} />
        }
      >
        <View style={{ width: '100%', maxWidth: maxContentWidth }}>
          {/* ── Header ── */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <ChevronLeft size={24} color={CP_COLORS.onSurfaceVariant} strokeWidth={2.5} />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <Text style={styles.monthText}>{MONTHS[month]} {year}</Text>
            </View>
            <TouchableOpacity style={styles.todayBtn} onPress={handleToday}>
              <Text style={styles.todayText}>Today</Text>
            </TouchableOpacity>
          </View>

          {/* ── Main Calendar Card ── */}
          <View style={styles.calendarCard}>
            <View style={styles.monthControls}>
              <Text style={styles.monthLabel}>{MONTHS[month]}</Text>
              <View style={styles.arrowsRow}>
                <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowBtn}>
                  <ChevronLeft size={20} color={CP_COLORS.onSurface} strokeWidth={2.5} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleNextMonth} style={styles.arrowBtn}>
                  <ChevronRight size={20} color={CP_COLORS.onSurface} strokeWidth={2.5} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.daysRow}>
              {DAYS.map((d, index) => (
                <View key={index} style={styles.dayHeaderCell}>
                  <Text style={styles.dayHeaderText}>{d.slice(0, 1)}</Text>
                </View>
              ))}
            </View>

            <View style={styles.grid}>
              {grid.map(({ date, isCurrentMonth }, i) => {
                const dayEvents = eventsByDate[date.toDateString()] || [];
                const sel = isSelected(date);
                const tod = isToday(date);

                return (
                  <TouchableOpacity
                    key={i}
                    activeOpacity={0.7}
                    onPress={() => setSelected(date)}
                    style={[styles.cell, sel && styles.cellSelected]}
                  >
                    <View style={[styles.dateNumWrapper, tod && styles.todayWrapper]}>
                      <Text style={[
                        styles.dateNum,
                        !isCurrentMonth && styles.dateNumFaded,
                        tod && styles.todayTextNum,
                        sel && !tod && styles.selectedTextNum
                      ]}>
                        {date.getDate()}
                      </Text>
                    </View>
                    <View style={styles.dotsRow}>
                      {dayEvents.slice(0, 3).map((ev, idx) => {
                        const color = ev.eventType === 'birthday' ? DOT_COLORS.birthday :
                          ev.eventType === 'task' ? DOT_COLORS.task :
                            ev.eventType === 'holiday' ? DOT_COLORS.holiday :
                              DOT_COLORS.event;
                        return <View key={idx} style={[styles.dot, { backgroundColor: color }]} />
                      })}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── Selected Day Agenda ── */}
          {selected && (
            <View style={styles.agendaContainer}>
              <View style={styles.agendaHeader}>
                <View>
                  <Text style={styles.agendaDayName}>
                    {selected.getDate() === today.getDate() && selected.getMonth() === today.getMonth() ? 'Today' : selected.toLocaleDateString('en-US', { weekday: 'long' })}
                  </Text>
                  <Text style={styles.agendaFullDate}>
                    {selected.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{selectedEvents.length} ITEM{selectedEvents.length !== 1 && 'S'}</Text>
                </View>
              </View>

              {selectedEvents.length === 0 ? (
                <View style={styles.emptyAgenda}>
                  <View style={styles.emptyIconWrap}>
                    <CalendarDays size={28} color={CP_COLORS.outlineVariant} />
                  </View>
                  <Text style={styles.emptyText}>Clear schedule</Text>
                </View>
              ) : (
                selectedEvents.map((ev) => {
                  const isBday = ev.eventType === 'birthday';
                  const isTask = ev.eventType === 'task';
                  const color = isBday ? DOT_COLORS.birthday : isTask ? DOT_COLORS.task : ev.eventType === 'holiday' ? DOT_COLORS.holiday : DOT_COLORS.event;
                  const isDeletingState = isDeleting && eventToDelete?.id === ev.id;

                  return (
                    <View key={ev.id} style={[styles.eventCard, isDeletingState && { opacity: 0.5 }]}>
                      <View style={[styles.eventAccent, { backgroundColor: color }]} />
                      <View style={styles.eventBody}>
                        <View style={styles.eventTitleRow}>
                          <View style={styles.titleContent}>
                            <Text style={[styles.eventCategory, { color: ev.eventType === 'birthday' ? '#006a34' : ev.eventType === 'holiday' ? '#3f51b5' : CP_COLORS.primary }]}>
                              {ev.eventType === 'birthday' ? 'BIRTHDAY' : ev.eventType === 'holiday' ? 'FESTIVAL / HOLIDAY' : ev.eventType === 'task' ? 'ACTION ITEM' : 'CALENDAR EVENT'}
                            </Text>
                            <Text style={styles.eventTitle} numberOfLines={1}>
                              {isBday ? '🎂 ' : isTask ? '✅ ' : ''}{ev.title}
                            </Text>
                          </View>

                          <TouchableOpacity
                            style={styles.deleteBtn}
                            onPress={() => openDeleteModal(ev)}
                            disabled={isDeleting}
                          >
                            <Trash2 size={18} color={CP_COLORS.outlineVariant} />
                          </TouchableOpacity>
                        </View>

                        <View style={styles.eventMetaRow}>
                          <View style={styles.chip}>
                            <Clock size={10} color={CP_COLORS.onSurfaceVariant} />
                            <Text style={styles.chipText}>{ev.allDay ? 'All Day' : ev.startTime || 'TBD'}</Text>
                          </View>
                          {ev.location ? (
                            <View style={styles.chip}>
                              <MapPin size={10} color={CP_COLORS.onSurfaceVariant} />
                              <Text style={styles.chipText} numberOfLines={1}>{ev.location.split(',')[0]}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    </View>
                  );
                })
              )}

              <TouchableOpacity
                style={styles.quickAddBtn}
                onPress={() => navigation.navigate('AddEvent', { date: selected.toISOString() })}
                activeOpacity={0.8}
              >
                <Plus size={16} color={CP_COLORS.onSurfaceVariant} strokeWidth={2.5} />
                <Text style={styles.quickAddText}>Add to {selected.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* ── Custom Animated Delete Modal ── */}
      <Modal
        transparent
        visible={showDeleteModal}
        animationType="none"
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[styles.modalBackdrop, { opacity: fadeAnim }]}
            onStartShouldSetResponder={closeDeleteModal} 
          />

          <Animated.View 
            style={[
              styles.modalContent, 
              // ✅ Dynamic inline width for the modal
              { width: Math.min(width * 0.85, 400), opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
            ]}
          >
            <View style={styles.modalIconWrapper}>
              <View style={styles.modalIconInner}>
                <AlertTriangle size={28} color={theme.colors.error} strokeWidth={2.5} />
              </View>
            </View>

            <Text style={styles.modalTitle}>Delete Item</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to permanently delete <Text style={{ fontWeight: '700', color: CP_COLORS.onSurface }}>"{eventToDelete?.title}"</Text>? This action will remove it from both Planix and Google Calendar.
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
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    width: '100%',
  },
  iconBtn: {
    padding: 8,
    marginLeft: -8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  monthText: {
    fontFamily: theme.typography.headline,
    fontSize: 20,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
  },
  todayBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
  },
  todayText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: CP_COLORS.primary,
    fontWeight: '700',
  },

  /* Calendar Card */
  calendarCard: {
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 32,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
    marginBottom: 24,
    width: '100%',
  },
  monthControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  monthLabel: {
    fontFamily: theme.typography.headline,
    fontSize: 18,
    fontWeight: '700',
    color: CP_COLORS.onSurface,
  },
  arrowsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  arrowBtn: {
    backgroundColor: CP_COLORS.surface,
    padding: 6,
    borderRadius: 12,
  },
  daysRow: {
    flexDirection: 'row',
    marginBottom: 8,
    width: '100%',
  },
  dayHeaderCell: {
    width: '14.28%',
    alignItems: 'center',
  },
  dayHeaderText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 11,
    color: CP_COLORS.outline,
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  cell: {
    width: '14.28%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cellSelected: {
    borderColor: CP_COLORS.primaryContainer,
    backgroundColor: 'rgba(141, 237, 236, 0.1)',
  },
  dateNumWrapper: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  todayWrapper: {
    backgroundColor: CP_COLORS.primary,
  },
  dateNum: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: CP_COLORS.onSurface,
    fontWeight: '600',
  },
  dateNumFaded: {
    color: CP_COLORS.outlineVariant,
    opacity: 0.5,
  },
  todayTextNum: {
    color: '#ffffff',
    fontWeight: '800',
  },
  selectedTextNum: {
    color: CP_COLORS.primary,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },

  /* Agenda Panel */
  agendaContainer: {
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
    width: '100%',
  },
  agendaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  agendaDayName: {
    fontFamily: theme.typography.headline,
    fontSize: 22,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
    marginBottom: 2,
  },
  agendaFullDate: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 13,
    color: CP_COLORS.onSurfaceVariant,
    fontWeight: '500',
  },
  badge: {
    backgroundColor: 'rgba(0,102,102,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 10,
    color: CP_COLORS.primary,
    fontWeight: '800',
  },

  emptyAgenda: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: CP_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: CP_COLORS.onSurfaceVariant,
  },

  /* Event Cards */
  eventCard: {
    flexDirection: 'row',
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    overflow: 'hidden',
  },
  eventAccent: {
    width: 4,
    backgroundColor: CP_COLORS.primary,
  },
  eventBody: {
    flex: 1,
    padding: 16,
  },
  eventTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContent: {
    flex: 1,
    marginRight: 10,
  },
  eventCategory: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: 4,
  },
  eventTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 15,
    fontWeight: '700',
    color: CP_COLORS.onSurface,
  },
  deleteBtn: {
    padding: 4,
    marginTop: -4,
    marginRight: -4,
  },
  eventMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CP_COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipText: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 10,
    color: CP_COLORS.onSurfaceVariant,
    fontWeight: '600',
    maxWidth: 120,
  },

  /* Quick Add */
  quickAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(173,173,169,0.3)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(247,247,242,0.5)',
  },
  quickAddText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 13,
    color: CP_COLORS.onSurfaceVariant,
    fontWeight: '700',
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
    // Width removed from here, applied inline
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
    backgroundColor: 'rgba(240, 104, 120, 0.1)', 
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
    color: CP_COLORS.onSurface,
    marginBottom: 12,
  },
  modalSubtitle: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: CP_COLORS.onSurfaceVariant,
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
    backgroundColor: CP_COLORS.surface,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 15,
    color: CP_COLORS.onSurfaceVariant,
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