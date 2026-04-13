import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Switch, Platform, Alert, ScrollView, useWindowDimensions } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ChevronLeft, Check, Calendar, Clock, AlignLeft, Info, Trash2 } from 'lucide-react-native';
import { format, parseISO } from 'date-fns';
import { EventContext } from '../context/EventContext';
import { theme } from '../constants/theme';
import ScreenWrapper from '../components/layout/ScreenWrapper';
import Loader from '../components/ui/Loader';

const COLORS = [
  { name: 'Blue', value: 'blue', hex: '#5b8af0' },
  { name: 'Purple', value: 'purple', hex: '#9b72f0' },
  { name: 'Teal', value: 'teal', hex: '#22d3a5' },
  { name: 'Amber', value: 'amber', hex: '#f0a63a' },
  { name: 'Rose', value: 'rose', hex: '#f06878' },
  { name: 'Lime', value: 'lime', hex: '#84e060' },
];

export default function AddEvent() {
  const navigation = useNavigation();
  const route = useRoute();
  const { eventId } = route.params || {};
  const { addEvent, updateEvent, deleteEvent, events } = useContext(EventContext);
  
  // ✅ Dynamic width for rotation support
  const { width } = useWindowDimensions();

  const [loading, setLoading] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [form, setForm] = useState({
    eventType: 'event',
    title: '',
    description: '',
    date: new Date(),
    startTime: new Date(),
    allDay: false,
    color: 'blue',
  });

  useEffect(() => {
    if (eventId) {
      const existing = events.find(e => e.id === eventId || e.google_event_id === eventId);
      if (existing) {
        setIsEdit(true);
        const evDate = parseISO(existing.date);
        let stTime = new Date(evDate);
        if (existing.startTime && !existing.allDay) {
          const [h, m] = existing.startTime.split(':');
          stTime.setHours(parseInt(h), parseInt(m), 0);
        }

        setForm({
          eventType: existing.eventType || 'event',
          title: existing.title,
          description: existing.description,
          date: evDate,
          startTime: stTime,
          allDay: existing.allDay,
          color: existing.color || 'blue',
        });
      }
    }
  }, [eventId, events]);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      Alert.alert('Required', 'Please enter a title');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        date: format(form.date, 'yyyy-MM-dd'),
        startTime: format(form.startTime, 'HH:mm'),
      };

      if (isEdit) {
        await updateEvent(eventId, payload);
      } else {
        await addEvent(payload);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Event', 'Are you sure you want to delete this event from Planix and Google?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteEvent(eventId);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', 'Failed to delete event');
          }
        }
      }
    ]);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) set('date', selectedDate);
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) set('startTime', selectedTime);
  };

  // ✅ Max width constraint for centered layout on large screens
  const maxContentWidth = Math.min(width, 600);

  return (
    <ScreenWrapper scrollable={false} contentContainerStyle={styles.container}>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ width: '100%', maxWidth: maxContentWidth, flex: 1 }}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <ChevronLeft size={24} color={theme.colors.onSurface} strokeWidth={2.5} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{isEdit ? 'Edit' : 'New'} {form.eventType}</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} disabled={loading}>
              {loading ? <Loader size="small" /> : <Check size={24} color={theme.colors.primary} strokeWidth={3} />}
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.typeSelector}>
              {['event', 'task', 'birthday'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeBtn, form.eventType === type && styles.activeTypeBtn]}
                  onPress={() => set('eventType', type)}
                >
                  <Text style={[styles.typeBtnText, form.eventType === type && styles.activeTypeBtnText]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.formContent}>
              <TextInput
                style={styles.titleInput}
                placeholder="What's happening?"
                placeholderTextColor={theme.colors.outlineVariant}
                value={form.title}
                onChangeText={(v) => set('title', v)}
              />

              <View style={styles.colorRow}>
                {COLORS.map((c) => (
                  <TouchableOpacity
                    key={c.value}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: c.hex },
                      form.color === c.value && styles.activeColorCircle
                    ]}
                    onPress={() => set('color', c.value)}
                  />
                ))}
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.inputItem}>
                  <Calendar size={20} color={theme.colors.primary} />
                  <TouchableOpacity style={styles.pickerTrigger} onPress={() => setShowDatePicker(true)}>
                    <Text style={styles.pickerLabel}>Date</Text>
                    <Text style={styles.pickerValue}>{format(form.date, 'MMMM d, yyyy')}</Text>
                  </TouchableOpacity>
                </View>

                {!form.allDay && (
                  <View style={styles.inputItem}>
                    <Clock size={20} color={theme.colors.primary} />
                    <TouchableOpacity style={styles.pickerTrigger} onPress={() => setShowTimePicker(true)}>
                      <Text style={styles.pickerLabel}>Time</Text>
                      <Text style={styles.pickerValue}>{format(form.startTime, 'hh:mm a')}</Text>
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.inputItem}>
                  <Info size={20} color={theme.colors.primary} />
                  <View style={styles.switchContainer}>
                    <Text style={styles.pickerLabel}>All Day</Text>
                    <Switch
                      value={form.allDay}
                      onValueChange={(v) => set('allDay', v)}
                      trackColor={{ false: theme.colors.surfaceContainer, true: theme.colors.primaryContainer }}
                      thumbColor={form.allDay ? theme.colors.primary : '#f4f3f4'}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.descriptionGroup}>
                <View style={styles.labelRow}>
                  <AlignLeft size={18} color={theme.colors.onSurfaceVariant} />
                  <Text style={styles.groupLabel}>Description</Text>
                </View>
                <TextInput
                  style={styles.descriptionInput}
                  placeholder="Add details (optional)..."
                  placeholderTextColor={theme.colors.outlineVariant}
                  multiline
                  numberOfLines={4}
                  value={form.description}
                  onChangeText={(v) => set('description', v)}
                />
              </View>

              {isEdit && (
                <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                  <Trash2 size={20} color={theme.colors.error} />
                  <Text style={styles.deleteBtnText}>Delete Event</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>

        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={form.date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={form.startTime}
          mode="time"
          is24Hour={false}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onTimeChange}
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    flex: 1, // Ensures wrapper takes full height for centering
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceContainer,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 18,
    color: theme.colors.onSurface,
  },
  saveBtn: {
    padding: 4,
  },
  typeSelector: {
    flexDirection: 'row',
    padding: 4,
    backgroundColor: theme.colors.surfaceContainerLow,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTypeBtn: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 12,
    color: theme.colors.onSurfaceVariant,
  },
  activeTypeBtnText: {
    color: theme.colors.primary,
  },
  formContent: {
    paddingHorizontal: 20,
    marginTop: 24,
    paddingBottom: 60, // Extra padding at bottom for scrolling
  },
  titleInput: {
    fontFamily: theme.typography.headline,
    fontSize: 28,
    color: theme.colors.onSurface,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.surfaceContainer,
    paddingVertical: 8,
    marginBottom: 20,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeColorCircle: {
    borderColor: '#ffffff',
    transform: [{ scale: 1.2 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  inputGroup: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.surfaceContainer,
    marginBottom: 24,
  },
  inputItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceContainer,
  },
  pickerTrigger: {
    flex: 1,
    marginLeft: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchContainer: {
    flex: 1,
    marginLeft: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerLabel: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
  },
  pickerValue: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: theme.colors.primary,
  },
  descriptionGroup: {
    marginTop: 8,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingLeft: 4,
  },
  groupLabel: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 14,
    color: theme.colors.onSurfaceVariant,
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  descriptionInput: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.surfaceContainer,
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: theme.colors.onSurface,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.error + '40',
    borderRadius: 16,
    backgroundColor: theme.colors.error + '10',
  },
  deleteBtnText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 8,
  },
});