import React, { useContext, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Animated,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { RefreshCw, CalendarDays, TrendingUp, MapPin, Video, ArrowRight } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { EventContext } from '../context/EventContext';
import { theme } from '../constants/theme';
import ScreenWrapper from '../components/layout/ScreenWrapper';
import EventCard from '../components/ui/EventCard';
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

export default function Dashboard() {
  const navigation = useNavigation();
  const { user } = useContext(AuthContext);
  const { events, loading, fetchEvents } = useContext(EventContext);

  // --- Animations ---
  const fadeAnims = useRef([...Array(4)].map(() => new Animated.Value(0))).current;
  const slideAnims = useRef([...Array(4)].map(() => new Animated.Value(30))).current;

  useEffect(() => {
    const animations = fadeAnims.map((anim, i) => {
      return Animated.parallel([
        Animated.timing(anim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnims[i], {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        })
      ]);
    });

    Animated.stagger(150, animations).start();
  }, []);

  const onRefresh = React.useCallback(async () => {
    await fetchEvents();
  }, [fetchEvents]);

  const { todayEvents, stats, greeting } = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const currentHour = now.getHours();
    const greet = currentHour < 12 ? 'Good morning' : currentHour < 17 ? 'Good afternoon' : 'Good evening';

    const todayEv = [];
    const weekEv = [];
    const weekFromNow = new Date(now.getTime() + 7 * 86400000);

    const sortedEvents = [...(events || [])].sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedEvents.forEach(ev => {
      const evDate = new Date(ev.date);
      if (evDate.toDateString() === todayStr) {
        todayEv.push(ev);
      } else if (evDate > now && evDate <= weekFromNow) {
        weekEv.push(ev);
      }
    });

    return {
      greeting: greet,
      todayEvents: todayEv,
      stats: [
        { label: 'Today', value: todayEv.length, icon: CalendarDays },
        { label: 'This Week', value: weekEv.length, icon: TrendingUp },
      ],
    };
  }, [events]);

  return (
    <ScreenWrapper
      style={{ backgroundColor: CP_COLORS.surface }}
      contentContainerStyle={styles.scrollContainer}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={onRefresh}
          colors={[CP_COLORS.primary]}
          tintColor={CP_COLORS.primary}
        />
      }
    >
      {/* ── Header ── */}
      <Animated.View style={[styles.header, { opacity: fadeAnims[0], transform: [{ translateY: slideAnims[0] }] }]}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'Coach'} 👋</Text>
        </View>
        <TouchableOpacity style={styles.syncBtn} onPress={fetchEvents}>
          <RefreshCw size={20} color={CP_COLORS.onSurfaceVariant} />
        </TouchableOpacity>
      </Animated.View>

      {/* ── Stats Row ── */}
      <Animated.View style={[styles.statsRow, { opacity: fadeAnims[1], transform: [{ translateY: slideAnims[1] }] }]}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <View key={index} style={styles.statCard}>
              <View style={styles.statIconBox}>
                <Icon size={20} color={CP_COLORS.primary} strokeWidth={2.5} />
              </View>
              <View>
                <Text style={styles.statValue}>{loading ? '—' : stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label} EVENTS</Text>
              </View>
            </View>
          );
        })}
      </Animated.View>

      {/* ── Next Up Card ── */}
      <Animated.View style={[{ opacity: fadeAnims[2], transform: [{ translateY: slideAnims[2] }] }]}>
        <View style={styles.nextUpCard}>
          <View style={styles.nextUpHeader}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>NEXT UP</Text>
            </View>
            <TouchableOpacity style={styles.viewCalBtn} onPress={() => navigation.navigate('Calendar')}>
              <Text style={styles.viewCalText}>Calendar</Text>
              <ArrowRight size={12} color={CP_COLORS.primary} />
            </TouchableOpacity>
          </View>

          {todayEvents.length > 0 ? (
            <View style={styles.nextUpContent}>
              <Text style={styles.nextUpTime}>
                {todayEvents[0].allDay ? 'All Day' : todayEvents[0].startTime}
              </Text>
              <Text style={styles.nextUpTitle} numberOfLines={2}>
                {todayEvents[0].eventType === 'birthday' ? '🎂 ' : ''}{todayEvents[0].title}
              </Text>

              <View style={styles.metaRow}>
                {todayEvents[0].location ? (
                  <View style={styles.metaChip}>
                    <MapPin size={12} color={CP_COLORS.onSurfaceVariant} />
                    <Text style={styles.metaText} numberOfLines={1}>{todayEvents[0].location.split(',')[0]}</Text>
                  </View>
                ) : null}
                {todayEvents[0].meetLink ? (
                  <View style={styles.metaChip}>
                    <Video size={12} color={CP_COLORS.primary} />
                    <Text style={[styles.metaText, { color: CP_COLORS.primary, fontWeight: '700' }]}>Meet</Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : (
            <View style={styles.emptyNextUp}>
              <CalendarDays size={32} color={CP_COLORS.outlineVariant} strokeWidth={1.5} />
              <Text style={styles.emptyText}>Your day is clear!</Text>
            </View>
          )}
        </View>
      </Animated.View>

      {/* ── Today's Schedule ── */}
      <Animated.View style={[styles.scheduleSection, { opacity: fadeAnims[3], transform: [{ translateY: slideAnims[3] }] }]}>
        <Text style={styles.sectionTitle}>Today's Schedule</Text>

        <View style={styles.scheduleList}>
          {loading ? (
            <Loader style={{ marginVertical: 40 }} />
          ) : todayEvents.length > 0 ? (
            todayEvents.map((ev) => <EventCard key={ev.id} event={ev} />)
          ) : (
            <View style={styles.emptySchedule}>
              <CalendarDays size={40} color={CP_COLORS.outlineVariant} strokeWidth={1} />
              <Text style={styles.emptyScheduleText}>No events left for today</Text>
            </View>
          )}
        </View>
      </Animated.View>

    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingTop: Platform.OS === 'ios' ? 20 : 40, // Account for top inset
    paddingBottom: 100, // Account for floating nav bar
  },

  // --- Header ---
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  greeting: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: CP_COLORS.onSurfaceVariant,
    fontWeight: '600',
    marginBottom: 2,
  },
  userName: {
    fontFamily: theme.typography.headline,
    fontSize: 32,
    color: CP_COLORS.onSurface,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  syncBtn: {
    padding: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
  },

  // --- Stats ---
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: CP_COLORS.surfaceLowest,
    padding: 16,
    borderRadius: 24,
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.1)',
  },
  statIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(141, 237, 236, 0.2)', // primaryContainer low opacity
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontFamily: theme.typography.headline,
    fontSize: 24,
    fontWeight: '900',
    color: CP_COLORS.onSurface,
    lineHeight: 28,
  },
  statLabel: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 9,
    color: CP_COLORS.outline,
    letterSpacing: 0.5,
  },

  // --- Next Up ---
  nextUpCard: {
    marginHorizontal: 24,
    marginBottom: 32,
    backgroundColor: CP_COLORS.surfaceLowest,
    borderRadius: 32,
    padding: 24,
    shadowColor: CP_COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.2)',
    minHeight: 180,
  },
  nextUpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badge: {
    backgroundColor: 'rgba(141, 237, 236, 0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 10,
    color: CP_COLORS.primary,
    fontWeight: '800',
    letterSpacing: 1,
  },
  viewCalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewCalText: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 11,
    color: CP_COLORS.primary,
    fontWeight: '700',
  },
  nextUpContent: {
    marginTop: 'auto', // Pushes content to bottom if card stretches
  },
  nextUpTime: {
    fontFamily: theme.typography.bodyBold,
    fontSize: 13,
    color: CP_COLORS.primary,
    marginBottom: 4,
    fontWeight: '800',
  },
  nextUpTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 26,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
    lineHeight: 32,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CP_COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaText: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 11,
    color: CP_COLORS.onSurfaceVariant,
    fontWeight: '600',
    maxWidth: 150,
  },
  emptyNextUp: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontFamily: theme.typography.headline,
    fontSize: 20,
    fontWeight: '700',
    color: CP_COLORS.onSurfaceVariant,
  },

  // --- Schedule ---
  scheduleSection: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontFamily: theme.typography.headline,
    fontSize: 22,
    fontWeight: '800',
    color: CP_COLORS.onSurface,
    marginBottom: 16,
  },
  scheduleList: {
    paddingBottom: 20,
  },
  emptySchedule: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(173,173,169,0.3)',
    borderStyle: 'dashed',
  },
  emptyScheduleText: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 14,
    color: CP_COLORS.outline,
    fontWeight: '600',
    marginTop: 12,
  },
});