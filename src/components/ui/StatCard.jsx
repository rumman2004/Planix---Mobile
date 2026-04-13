import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';
import * as LucideIcons from 'lucide-react-native';

const StatCard = ({ label, value, iconName }) => {
  const Icon = LucideIcons[iconName] || LucideIcons.Info;

  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Icon size={20} color={theme.colors.primary} />
      </View>
      <View>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceContainerLowest,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.surfaceContainer,
    marginRight: 10,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  value: {
    fontFamily: theme.typography.headline,
    fontSize: 20,
    color: theme.colors.onSurface,
    lineHeight: 24,
  },
  label: {
    fontFamily: theme.typography.bodyMedium,
    fontSize: 10,
    color: theme.colors.outline,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default StatCard;
