import React, { createContext, useState, useCallback } from 'react';
import api from '../services/api';
import { scheduleReminder, cancelReminder } from '../services/NotificationService';

export const ReminderContext = createContext();

export const ReminderProvider = ({ children }) => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReminders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/reminders');
      const raw = response.data.data || [];
      const normalized = raw.map(r => ({
        id: r.id,
        event: r.event_title || r.message || 'Reminder',
        eventId: r.event_id,
        remindAt: r.remind_at,
        message: r.message || '',
        recur: r.recurrence || 'none',
        active: r.status === 'pending',
        status: r.status,
      }));
      setReminders(normalized);

      // Sync upcoming reminders to local device notifications
      const futureReminders = normalized.filter(r => new Date(r.remindAt) > new Date());
      futureReminders.forEach(r => scheduleReminder(r));

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reminders');
      setReminders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const createReminder = async (data) => {
    try {
      const response = await api.post('/reminders', data);
      const newR = response.data.data;
      
      // Normalize and add to state
      const normalized = {
        id: newR.id,
        event: newR.event_title || newR.message || 'Reminder',
        eventId: newR.event_id,
        remindAt: newR.remind_at,
        message: newR.message || '',
        recur: newR.recurrence || 'none',
        active: newR.status === 'pending',
        status: newR.status,
      };
      
      setReminders(prev => [normalized, ...prev]);

      // Schedule local notification on the device
      await scheduleReminder(normalized);

      return normalized;
    } catch (err) {
      console.error('Error creating reminder:', err);
      throw err;
    }
  };

  const deleteReminder = async (id) => {
    try {
      await api.delete(`/reminders/${id}`);
      
      // Cancel local notification
      await cancelReminder(id);

      setReminders(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Error deleting reminder:', err);
      throw err;
    }
  };

  return (
    <ReminderContext.Provider value={{
      reminders,
      loading,
      error,
      fetchReminders,
      createReminder,
      deleteReminder,
    }}>
      {children}
    </ReminderContext.Provider>
  );
};
