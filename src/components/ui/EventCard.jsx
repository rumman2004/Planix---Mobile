import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Card from './Card';
import { theme } from '../../constants/theme';
import { Clock, MapPin } from 'lucide-react-native';

const COLOR_MAP = {
  blue: '#5b8af0',
  purple: '#9b72f0',
  teal: '#22d3a5',
  amber: '#f0a63a',
  rose: '#f06878',
  lime: '#84e060',
  indigo: '#3f51b5',
};

const EventCard = ({ event }) => {
  const navigation = useNavigation();
  const eventColor = COLOR_MAP[event?.color] || COLOR_MAP.blue;

  const handlePress = () => {
    navigation.navigate('AddEvent', { eventId: event.id });
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.cardContainer}>
        <View style={[styles.colorIndicator, { backgroundColor: eventColor }]} />
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {event?.eventType === 'birthday' ? '🎂 ' : event?.eventType === 'holiday' ? '🎊 ' : ''}
            {event?.title || 'Untitled Event'}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Clock size={12} color={theme.colors.outline} />
              <Text style={styles.metaText}>{event?.allDay ? 'All Day' : event?.startTime || 'TBD'}</Text>
            </View>
            {event?.location ? (
              <View style={styles.metaItem}>
                <MapPin size={12} color={theme.colors.outline} />
                <Text style={styles.metaText} numberOfLines={1}>{event.location}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
  },
  colorIndicator: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: theme.typography.bodyBold,
    color: theme.colors.onSurface,
    fontSize: 16,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontFamily: theme.typography.bodyMedium,
    color: theme.colors.onSurfaceVariant,
    fontSize: 12,
    marginLeft: 4,
  }
});

export default EventCard;
