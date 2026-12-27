const widgetConfig = {
  // Paths to all custom fonts used in all widgets
  widgets: [
    {
      name: 'studioWidget', // This name will be the **name** with which we will reference our widget.
      label: 'FitX Widget', // Label shown in the widget picker
      minWidth: '80dp',
      minHeight: '80dp',
      description: 'FitX Studio Auslastung', // Description shown in the widget picker
      previewImage: './assets/images/widget.png', // Path to widget preview image
      resizeMode: 'horizontal|vertical',

      // How often, in milliseconds, that this AppWidget wants to be updated.
      // The task handler will be called with widgetAction = 'UPDATE_WIDGET'.
      // Default is 0 (no automatic updates)
      // Minimum is 1800000 (30 minutes == 30 * 60 * 1000).
      updatePeriodMillis: 1800000,
    },
  ],
};

export default ({ config }) => ({
  ...config,
  name: 'FitXWidget',
  plugins: [
    'expo-font',
    'expo-router',
    '@sentry/react-native',
    'expo-background-task',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        image: './assets/images/logo.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#000000',
      },
    ],
    ['react-native-android-widget', widgetConfig],
    './plugins/withWindowsLongPaths',
  ],
});