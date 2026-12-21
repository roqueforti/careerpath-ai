/// Runtime configuration for CareerPath AI Mobile.
class AppConfig {
  const AppConfig._();

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://careerpath-aii.vercel.app',
  );

  static const Duration requestTimeout = Duration(seconds: 12);
  static const Duration aiTimeout = Duration(seconds: 45);
}
