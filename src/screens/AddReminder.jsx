import React, { useState, useContext, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Animated,
  Platform,
  useWindowDimensions, // ✅ Added for dynamic rotation support
  ScrollView
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft, Search, Check, Bell, Clock, Calendar as CalendarIcon, AlertCircle, CalendarDays } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format, isAfter, startOfToday } from 'date-fns';
import { EventContext } from '../context/EventContext';
import { ReminderContext } from '../context/ReminderContext';
import { theme } from '../constants/theme';
import ScreenWrapper from '../components/layout/ScreenWrapper';
import Loader from '../components/ui/Loader';

// CoachPro Colors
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
};

const PRESET_OPTS = [
  { value: 5, label: '5m' },
  { value: 15, label: '15m' },
  { value: 30, label: '30m' },
  { value: 60, label: '1h' },
  { value: 1440, label: '1d' },
];

export default function AddReminder() {
  const navigation = useNavigation();
  const { events } = useContext(EventContext);
  const { createReminder } = useContext(ReminderContext) || {};
  
  // ✅ Dynamic width hook
  const { width } = useWindowDimensions();

  const [search, setSearch] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [remindType, setRemindType] = useState('preset');
  const [presetMins, setPresetMins] = useState(15);
  const [customDate, setCustomDate] = useState(new Date());
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // DateTimePicker State
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState('date');

  // --- Animations ---
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true })
    ]).start();
  }, []);

  // Filter upcoming events
  const filteredEvents = useMemo(() => {
    const today = startOfToday();
    return (events || [])
      .filter(ev => {
        const d = new Date(ev.date);
        return d >= today && (ev.title.toLowerCase().includes(search.toLowerCase()));
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [events, search]);

  const selectedEvent = events?.find(e => e.id === selectedEventId);

  const handleSelectEvent = (ev) => {
    setSelectedEventId(ev.id);
    if (!message || message.startsWith('Upcoming:')) {
      setMessage(`Upcoming: ${ev.title}`);
    }
  };

  const handleSave = async () => {
    setError('');
    if (!selectedEventId) {
      setError('Please select an event to attach the reminder to.');
      return;
    }

    if (!selectedEvent) {
      setError('Selected event not found. Please refresh.');
      return;
    }

    if (!createReminder) {
      setError('Service unavailable. Please restart the app.');
      return;
    }

    setLoading(true);
    try {
      let finalTime;
      if (remindType === 'custom') {
        finalTime = customDate;
      } else {
        // Safe date parsing: Use the date part from the event
        const [datePart] = selectedEvent.date.split('T');
        const evDate = new Date(datePart + 'T00:00:00'); // Local midnight of that date

        let hh = 9, mm = 0;
        if (selectedEvent.startTime && !selectedEvent.allDay) {
          const parts = selectedEvent.startTime.split(':');
          hh = parseInt(parts[0]);
          mm = parseInt(parts[1]) || 0;
        }

        evDate.setHours(hh, mm, 0);
        finalTime = new Date(evDate.getTime() - presetMins * 60000);
      }

      const now = new Date();
      if (!isAfter(finalTime, now)) {
        setError(`Cannot set reminder for the past (${format(finalTime, 'h:mm a')}).`);
        setLoading(false);
        return;
      }

      await createReminder({
        eventId: selectedEventId,
        remindAt: finalTime.toISOString(),
        message: message.trim() || `Reminder for ${selectedEvent.title}`,
        recurrence: 'none'
      });

      Alert.alert('Success', 'Alarm set successfully!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      console.error('Save Error:', err);
      setError(err?.response?.data?.message || 'Failed to set reminder. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePickerChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      if (event.type === 'set') {
        const currentDate = selectedDate || customDate;
        setCustomDate(currentDate);
        if (pickerMode === 'date') {
          setPickerMode('time'); // Trigger time picker next
        } else {
          setShowPicker(false); // Done
        }
      } else {
        setShowPicker(false); // Canceled
      }
    } else {
      // iOS handles both inline/spinner
      setShowPicker(false);
      if (selectedDate) setCustomDate(selectedDate);
    }
  };

  const openPicker = () => {
    setPickerMode('date');
    setShowPicker(true);
  };

  // ✅ Max width constraint for centered layout on large screens
  const maxContentWidth = Math.min(width, 600);

  return (
    <ScreenWrapper scrollable={false} style={{ backgroundColor: CP_COLORS.surface }} withKeyboardAvoid={true}>
      
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: maxContentWidth, flex: 1 }}>
          
          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                <ChevronLeft size={24} color={CP_COLORS.onSurfaceVariant} strokeWidth={2.5} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Set Alarm</Text>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
              {loading ? <Loader size={16} color="#ffffff" /> : <Bell size={16} color="#ffffff" strokeWidth={2.5} />}
              <Text style={styles.saveText}>{loading ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >

            {error ? (
              <View style={styles.errorBanner}>
                <AlertCircle size={16} color={CP_COLORS.surfaceLowest} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* ── 1. Select Target Card ── */}
            <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.cardHeader}>1. Select Target</Text>
              <Text style={styles.cardSub}>Search upcoming events, tasks, or birthdays.</Text>

              <View style={styles.searchContainer}>
                <Search size={18} color={CP_COLORS.outline} style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search..."
                  placeholderTextColor={CP_COLORS.outlineVariant}
                  value={search}
                  onChangeText={setSearch}
                />
              </View>

              <View style={styles.listContainer}>
                {filteredEvents.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <CalendarIcon size={28} color={CP_COLORS.outlineVariant} style={{ marginBottom: 8 }} />
                    <Text style={styles.emptyText}>No upcoming items found</Text>
                  </View>
                ) : (
                  <ScrollView nestedScrollEnabled={true} style={{ maxHeight: 240 }} showsVerticalScrollIndicator={true}>
                    {filteredEvents.map(item => {
                      const isSelected = selectedEventId === item.id;
                      const isBday = item.eventType === 'birthday';
                      const isTask = item.eventType === 'task';
                      const color = isBday ? DOT_COLORS.birthday : isTask ? DOT_COLORS.task : DOT_COLORS.event;

                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={[styles.eventItem, isSelected && styles.selectedItem]}
                          onPress={() => handleSelectEvent(item)}
                          activeOpacity={0.7}
                        >
                          <View style={[styles.eventBadge, { backgroundColor: color + '20' }]}>
                            {isBday ? <Text style={styles.emoji}>🎂</Text> : isTask ? <Text style={styles.emoji}>✅</Text> : <CalendarDays size={18} color={color} />}
                          </View>

                          <View style={styles.eventInfo}>
                            <View style={styles.titleRow}>
                              <Text style={[styles.eventTitle, isSelected && { color: CP_COLORS.primary }]} numberOfLines={1}>{item.title}</Text>
                              <Text style={styles.eventTypeLabel}>{item.eventType}</Text>
                            </View>
                            <Text style={styles.eventDate}>
                              {format(new Date(item.date), 'MMM d, yyyy')}
                              {item.startTime && !item.allDay ? ` • ${item.startTime}` : ' • All Day'}
                            </Text>
                          </View>

                          <View style={[styles.radio, isSelected && styles.radioSelected]}>
                            {isSelected && <Check size={12} color="#fff" strokeWidth={3} />}
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </View>
            </Animated.View>

            {/* ── 2. Alarm Settings Card ── */}
            <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }], marginBottom: 40 }]}>
              <Text style={styles.cardHeader}>2. Alarm Settings</Text>

              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[styles.toggleBtn, remindType === 'preset' && styles.activeToggle]}
                  onPress={() => setRemindType('preset')}
                >
                  <Text style={[styles.toggleText, remindType === 'preset' && styles.activeToggleText]}>Smart Preset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, remindType === 'custom' && styles.activeToggle]}
                  onPress={() => setRemindType('custom')}
                >
                  <Text style={[styles.toggleText, remindType === 'custom' && styles.activeToggleText]}>Exact Time</Text>
                </TouchableOpacity>
              </View>

              {remindType === 'preset' ? (
                <View style={styles.presetGrid}>
                  {PRESET_OPTS.map(opt => (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.presetBtn, presetMins === opt.value && styles.activePreset]}
                      onPress={() => setPresetMins(opt.value)}
                    >
                      <Text style={[styles.presetText, presetMins === opt.value && styles.activePresetText]}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View style={styles.customContainer}>
                  <Text style={styles.inputLabel}><Clock size={12} color={CP_COLORS.onSurfaceVariant} /> Date & Time</Text>
                  <TouchableOpacity style={styles.customPicker} onPress={openPicker}>
                    <Text style={styles.pickerValue}>{format(customDate, 'MMM d, yyyy • hh:mm a')}</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.messageContainer}>
                <Text style={styles.inputLabel}><Bell size={12} color={CP_COLORS.onSurfaceVariant} /> Notification Message</Text>
                <TextInput
                  style={styles.messageInput}
                  placeholder="e.g. Prepare the slides..."
                  placeholderTextColor={CP_COLORS.outlineVariant}
                  value={message}
                  onChangeText={setMessage}
                  multiline
                />
              </View>
            </Animated.View>

          </ScrollView>
        </View>
      </View>

      {/* DateTimePicker (Native) */}
      {showPicker && (
        <DateTimePicker
          value={customDate}
          mode={Platform.OS === 'ios' ? 'datetime' : pickerMode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handlePickerChange}
          minimumDate={new Date()} // Prevent picking past dates
        />
      )}

    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 12 : 24,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: CP_COLORS.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 22,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: CP_COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: CP_COLORS.surfaceLowest,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  errorBanner: {
    backgroundColor: theme.colors.error,
    padding: 12,
    borderRadius: 12,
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

  // --- Cards ---
  card: {
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  cardHeader: {
    fontFamily: theme.typography.headline,
    fontSize: 18,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
    marginBottom: 4,
  },
  cardSub: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 12,
    color: CP_COLORS.onSurfaceVariant,
    marginBottom: 16,
  },

  // --- Search & List ---
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CP_COLORS.surface,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: CP_COLORS.onSurface,
  },
  listContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(173,173,169,0.15)',
    paddingTop: 12,
  },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: CP_COLORS.outlineVariant,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: CP_COLORS.surface,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
  },
  selectedItem: {
    borderColor: CP_COLORS.primary,
    backgroundColor: 'rgba(141, 237, 236, 0.1)',
  },
  eventBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 18,
  },
  eventInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  eventTitle: {
    flex: 1,
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: CP_COLORS.onSurface,
  },
  eventTypeLabel: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 8,
    color: CP_COLORS.outline,
    textTransform: 'uppercase',
    backgroundColor: CP_COLORS.surfaceLowest,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    marginLeft: 8,
  },
  eventDate: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 11,
    color: CP_COLORS.onSurfaceVariant,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: CP_COLORS.outlineVariant,
    marginLeft: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    backgroundColor: CP_COLORS.primary,
    borderColor: CP_COLORS.primary,
  },

  // --- Settings ---
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: CP_COLORS.surface,
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeToggle: {
    backgroundColor: CP_COLORS.surfaceLowest,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 13,
    color: CP_COLORS.outlineVariant,
  },
  activeToggleText: {
    color: CP_COLORS.primary,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  presetBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: CP_COLORS.surface,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
  },
  activePreset: {
    backgroundColor: CP_COLORS.primary,
    borderColor: CP_COLORS.primary,
  },
  presetText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: CP_COLORS.onSurfaceVariant,
  },
  activePresetText: {
    color: CP_COLORS.surfaceLowest,
  },
  customContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: CP_COLORS.onSurfaceVariant,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  customPicker: {
    padding: 14,
    backgroundColor: CP_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
  },
  pickerValue: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: CP_COLORS.onSurface,
  },
  messageContainer: {
    marginTop: 4,
  },
  messageInput: {
    height: 80,
    backgroundColor: CP_COLORS.surface,
    borderRadius: 12,
    padding: 14,
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: CP_COLORS.onSurface,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    textAlignVertical: 'top',
  },
});