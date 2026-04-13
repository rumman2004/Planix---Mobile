import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../constants/theme';

const Card = ({ children, style, onPress, variant = 'default' }) => {
  const Container = onPress ? TouchableOpacity : View;
  
  const variantStyle = 
    variant === 'glass' ? styles.glassContainer : styles.defaultContainer;

  return (
    <Container 
      style={[styles.base, variantStyle, style]} 
      onPress={onPress}
      activeOpacity={onPress ? 0.8 : 1}
    >
      {children}
    </Container>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  defaultContainer: {
    backgroundColor: theme.colors.surfaceContainerLowest,
    shadowColor: theme.colors.outline,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.surfaceContainer,
  },
  glassContainer: {
    backgroundColor: theme.glass.backgroundColor,
    shadowColor: theme.glass.shadowColor,
    shadowOffset: theme.glass.shadowOffset,
    shadowOpacity: theme.glass.shadowOpacity,
    shadowRadius: theme.glass.shadowRadius,
    elevation: theme.glass.elevation,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  }
});

export default Card;
