export const theme = {
  colors: {
    primary: '#006666',
    primaryContainer: '#8dedec',
    primaryDim: '#005959',
    secondary: '#006a34',
    secondaryContainer: '#83fba5',
    tertiary: '#006479',
    tertiaryContainer: '#40cef3',
    error: '#b31b25',
    surface: '#f7f7f2',
    surfaceContainerLow: '#f1f1ec',
    surfaceContainer: '#e8e9e3',
    surfaceContainerHigh: '#e2e3dd',
    surfaceContainerLowest: '#ffffff',
    onSurface: '#2d2f2c',
    onSurfaceVariant: '#5a5c58',
    onPrimary: '#bbfffe',
    onSecondary: '#cdffd4',
    outline: '#767773',
    outlineVariant: '#adada9',
  },
  typography: {
    headline: 'PlusJakartaSans_700Bold',
    headlineMedium: 'PlusJakartaSans_600SemiBold',
    headlineRegular: 'PlusJakartaSans_400Regular',
    bodyBold: 'Inter_700Bold',
    bodyMedium: 'Inter_500Medium',
    bodyRegular: 'Inter_400Regular',
  },
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    // In React Native, blur requires a library like expo-blur
    // But we can simulate the shadow or background color
    shadowColor: '#006666',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  }
};
