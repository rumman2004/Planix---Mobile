import React, { createContext, useState, useCallback, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const EventContext = createContext(); // 👈 Missing!

export const EventProvider = ({ children }) => {
  const { user } = useContext(AuthContext); // now works

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSynced, setLastSynced] = useState(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/events');
      const raw = response.data.data || [];
      const normalized = raw.map(ev => {
        const rawDate = ev.start_time || ev.start?.dateTime || ev.start?.date || ev.due || ev.date;
        const d = rawDate ? new Date(rawDate) : new Date();
        const eventType = ev.event_type || 'event';
        const isAllDay = ev.all_day || ['birthday', 'holiday'].includes(eventType) || !!(ev.start?.date && !ev.start?.dateTime);
        let startTimeStr = '';
        let endTimeStr = '';
        if (!isAllDay) {
          if (ev.start_time || ev.start?.dateTime) {
            startTimeStr = new Date(ev.start_time || ev.start.dateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
          }
          if (ev.end_time || ev.end?.dateTime) {
            endTimeStr = new Date(ev.end_time || ev.end.dateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
          }
        }
        return {
          id: ev.id || ev.google_event_id,
          google_event_id: ev.google_event_id || ev.id,
          title: ev.title || ev.summary || 'Untitled',
          description: ev.description || '',
          date: d.toISOString(),
          startTime: startTimeStr,
          endTime: endTimeStr,
          allDay: isAllDay,
          location: ev.location || '',
          color: ev.color || 'blue',
          eventType: eventType,
          reminders: ev.reminders || [],
        };
      });
      setEvents(normalized);
      setLastSynced(new Date());
    } catch (err) {
      console.error('Fetch Error:', err);
      setError('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ Only fetch when user is logged in
  useEffect(() => {
    if (user) {
      fetchEvents();
    }
  }, [fetchEvents, user]);

  const addEvent = async (eventData) => {
    try {
      const payload = formatPayload(eventData);
      await api.post('/events', payload);
      await fetchEvents();
    } catch (err) {
      console.error('Add Error:', err);
      throw err;
    }
  };

  const updateEvent = async (eventId, eventData) => {
    try {
      const payload = formatPayload(eventData);
      await api.put(`/events/${eventId}`, payload);
      await fetchEvents();
    } catch (err) {
      console.error('Update Error:', err);
      throw err;
    }
  };

  const deleteEvent = async (eventId) => {
    try {
      setEvents(prev => prev.filter(e => e.id !== eventId));
      await api.delete(`/events/${eventId}`);
    } catch (err) {
      console.error('Delete Error:', err);
      fetchEvents();
      throw err;
    }
  };

  const formatPayload = (data) => {
    return {
      title: data.title,
      description: data.description,
      startTime: data.allDay ? data.date : `${data.date.split('T')[0]}T${data.startTime || '09:00'}:00`,
      endTime: data.allDay ? data.date : `${data.date.split('T')[0]}T${data.startTime || '10:00'}:00`,
      allDay: data.allDay,
      color: data.color,
      eventType: data.eventType || 'event',
    };
  };

  return (
    <EventContext.Provider value={{
      events, loading, error, lastSynced,
      fetchEvents, addEvent, updateEvent, deleteEvent,
    }}>
      {children}
    </EventContext.Provider>
  );
};