import '../../core/network/api_client.dart';
import '../models/dashboard_model.dart';
import '../models/user_model.dart';

/// Handles Dashboard aggregation, Notifications, Onboarding wizard, and Account settings.
class CareerWorkspaceRepository {
  CareerWorkspaceRepository({required ApiClient apiClient}) : _api = apiClient;

  final ApiClient _api;

  Future<StudentDashboardData> fetchDashboard() async {
    final res = await _api.get('/api/analytics/dashboard');
    final raw = (res['dashboard'] as Map<String, dynamic>?) ?? const {};
    return StudentDashboardData.fromJson(raw);
  }

  Future<List<NotificationItem>> fetchNotifications() async {
    final res = await _api.get('/api/notifications');
    final raw = (res['notifications'] as List<dynamic>?) ?? const [];
    return raw
        .whereType<Map<String, dynamic>>()
        .map(NotificationItem.fromJson)
        .toList();
  }

  Future<void> markNotificationRead({String? notificationId, bool markAll = false}) async {
    await _api.patch(
      '/api/notifications',
      body: markAll ? {'markAll': true} : {'notificationId': notificationId},
    );
  }

  Future<UserProfileDetail> fetchOnboardingDraft() async {
    final res = await _api.get('/api/auth/onboarding');
    final profile = (res['profile'] as Map<String, dynamic>?) ?? const {};
    return UserProfileDetail.fromJson(profile);
  }

  Future<void> saveOnboardingStep(Map<String, dynamic> payload) async {
    await _api.put('/api/auth/onboarding', body: payload);
  }

  Future<void> submitOnboarding(Map<String, dynamic> payload) async {
    await _api.post('/api/auth/onboarding', body: payload);
  }

  Future<UserProfileDetail> fetchProfile() async {
    final res = await _api.get('/api/auth/profile');
    final profile = (res['profile'] as Map<String, dynamic>?) ?? const {};
    return UserProfileDetail.fromJson(profile);
  }

  Future<void> updateProfile(Map<String, dynamic> payload) async {
    await _api.patch('/api/auth/profile', body: payload);
  }

  Future<void> changePassword({
    required String oldPassword,
    required String newPassword,
  }) async {
    await _api.patch(
      '/api/auth/password',
      body: {'oldPassword': oldPassword, 'newPassword': newPassword},
    );
  }

  Future<UserAccountSettings> fetchSettings() async {
    final res = await _api.get('/api/auth/settings');
    final raw = (res['settings'] as Map<String, dynamic>?) ?? const {};
    return UserAccountSettings.fromJson(raw);
  }

  Future<void> updateSettings(UserAccountSettings settings) async {
    await _api.patch('/api/auth/settings', body: settings.toJson());
  }

  Future<Map<String, dynamic>> fetchAccountHistory() async {
    return _api.get('/api/auth/history');
  }
}
