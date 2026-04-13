import React from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  StatusBar,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../constants/theme';

/**
 * ScreenWrapper - A foundational layout component for screens.
 * Handles safe areas, scrolling, status bar styling, and keyboard avoidance.
 * * @param {Object} props
 * @param {React.ReactNode} props.children - The content to be rendered.
 * @param {boolean} [props.scrollable=true] - Whether the screen should use a ScrollView.
 * @param {boolean} [props.withKeyboardAvoid=false] - Wraps content in KeyboardAvoidingView (useful for forms).
 * @param {string} [props.statusBarColor='transparent'] - Overrides the default status bar background color.
 * @param {'dark-content'|'light-content'} [props.statusBarStyle='dark-content'] - Overrides the default status bar text color.
 * @param {boolean} [props.useTopInset=true] - Applies padding for the top notch/status bar.
 * @param {boolean} [props.useBottomInset=true] - Applies padding for the bottom home indicator/nav bar.
 * @param {Object} [props.style] - Custom styles for the main container.
 * @param {Object} [props.contentContainerStyle] - Custom styles for the ScrollView content.
 * @param {React.ReactElement} [props.refreshControl] - Pull-to-refresh component.
 */
const ScreenWrapper = ({ 
  children, 
  scrollable = true, 
  withKeyboardAvoid = false,
  statusBarColor = 'transparent', // Transparent is best for modern edge-to-edge UI
  statusBarStyle = 'dark-content',
  useTopInset = true,
  useBottomInset = true,
  style, 
  contentContainerStyle, 
  refreshControl,
  ...restProps 
}) => {
  // Get exact hardware inset measurements
  const insets = useSafeAreaInsets();
  const Container = scrollable ? ScrollView : View;

  // Calculate dynamic padding based on device insets and props
  const safeAreaStyle = {
    paddingTop: useTopInset ? insets.top : 0,
    paddingBottom: useBottomInset ? Math.max(insets.bottom, 20) : 0, // Ensure at least 20px padding at the bottom
  };

  const content = (
    <Container 
      style={[styles.container, style]}
      contentContainerStyle={scrollable ? [styles.scrollContent, contentContainerStyle] : undefined}
      showsVerticalScrollIndicator={false}
      refreshControl={scrollable ? refreshControl : undefined}
      keyboardShouldPersistTaps="handled"
      {...restProps}
    >
      {children}
    </Container>
  );

  return (
    <View style={[styles.wrapper, safeAreaStyle]}>
      <StatusBar 
        barStyle={statusBarStyle} 
        backgroundColor={statusBarColor} 
        translucent={true} // Essential for drawing behind the status bar on Android
        animated={true}
      />
      
      {withKeyboardAvoid ? (
        <KeyboardAvoidingView 
          style={styles.keyboardAvoid} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  keyboardAvoid: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default ScreenWrapper;