import 'package:flutter/foundation.dart';

import '../../core/network/api_client.dart';
import '../../core/storage/session_storage.dart';
import '../models/user_model.dart';

enum AuthStatus { unknown, unauthenticated, authenticated }

/// Single source of truth for authentication state and JWT session lifecycle.
class AuthRepository extends ChangeNotifier {
  AuthRepository({
    required this._storage,
    ApiClient? apiClient,
  }) {
    _apiClient = apiClient ??
        ApiClient(
          tokenProvider: _readCurrentToken,
          onUnauthorized: _handleRemoteUnauthorized,
        );
  }

  final SessionStorage _storage;
  late final ApiClient _apiClient;

  ApiClient get api => _apiClient;

  AuthStatus _status = AuthStatus.unknown;
  AuthStatus get status => _status;

  UserSession? _user;
  UserSession? get user => _user;

  String? _inMemoryToken;
  String? _bootstrapError;
  String? get bootstrapError => _bootstrapError;

  String? _oauthError;
  String? get oauthError => _oauthError;
  String? _lastHandledHandoffCode;
  bool _oauthInFlight = false;
  bool get oauthInFlight => _oauthInFlight;

  bool get isAuthenticated => _status == AuthStatus.authenticated && _user != null;

  Future<String?> _readCurrentToken() async {
    if (_inMemoryToken != null && _inMemoryToken!.isNotEmpty) {
      return _inMemoryToken;
    }
    _inMemoryToken = await _storage.readToken();
    return _inMemoryToken;
  }

  void _handleRemoteUnauthorized() {
    if (_status == AuthStatus.unauthenticated && _user == null) return;
    _inMemoryToken = null;
    _user = null;
    _status = AuthStatus.unauthenticated;
    _storage.clearToken();
    notifyListeners();
  }

  Future<void> bootstrapSession() async {
    _bootstrapError = null;
    final token = await _readCurrentToken();
    if (token == null || token.isEmpty) {
      _user = null;
      _status = AuthStatus.unauthenticated;
      notifyListeners();
      return;
    }

    try {
      final res = await _apiClient.get('/api/auth/me', triggerAuthCallback: false);
      if (res['authenticated'] == true && res['user'] is Map<String, dynamic>) {
        _user = UserSession.fromJson(res['user'] as Map<String, dynamic>);
        _status = AuthStatus.authenticated;
        notifyListeners();
        return;
      }
      await _wipeLocalSession();
    } on ApiException catch (e) {
      if (e.isUnauthorized) {
        await _wipeLocalSession();
      } else {
        _bootstrapError = e.message;
        notifyListeners();
      }
    } catch (_) {
      _bootstrapError = 'Gagal memverifikasi sesi. Periksa koneksi internet Anda.';
      notifyListeners();
    }
  }

  Future<void> _applyAuthResponse(
    Map<String, dynamic> res, {
    required String fallbackError,
  }) async {
    final token = res['token']?.toString();
    final userRaw = res['user'];
    if (userRaw is! Map<String, dynamic> || token == null || token.isEmpty) {
      throw ApiException(statusCode: 500, message: fallbackError);
    }

    await _storage.writeToken(token);
    _inMemoryToken = token;
    _user = UserSession.fromJson(userRaw);
    _status = AuthStatus.authenticated;
    _bootstrapError = null;
    notifyListeners();
  }

  Future<void> login({
    required String email,
    required String password,
  }) async {
    final res = await _apiClient.post(
      '/api/auth/login',
      body: {'email': email.trim(), 'password': password},
      triggerAuthCallback: false,
    );
    await _applyAuthResponse(
      res,
      fallbackError: 'Server tidak mengembalikan token sesi mobile yang valid.',
    );
  }

  Future<void> register({
    required String fullName,
    required String email,
    required String password,
    required String educationLevel,
    String? institutionCode,
  }) async {
    final res = await _apiClient.post(
      '/api/auth/register',
      body: {
        'fullName': fullName.trim(),
        'email': email.trim(),
        'password': password,
        'educationLevel': educationLevel,
        if (institutionCode != null && institutionCode.trim().isNotEmpty)
          'institutionCode': institutionCode.trim(),
      },
      triggerAuthCallback: false,
    );
    await _applyAuthResponse(
      res,
      fallbackError: 'Registrasi berhasil tetapi token sesi mobile tidak tersedia.',
    );
  }

  Future<bool> isGoogleLoginConfigured() async {
    final res = await _apiClient.get('/api/auth/google', triggerAuthCallback: false);
    return res['configured'] == true;
  }

  Future<void> completeGoogleHandoff(String handoffCode) async {
    if (handoffCode.isEmpty || _lastHandledHandoffCode == handoffCode) return;
    _lastHandledHandoffCode = handoffCode;
    _oauthInFlight = true;
    _oauthError = null;
    notifyListeners();
    try {
      final res = await _apiClient.post(
        '/api/auth/google',
        body: {'handoffCode': handoffCode},
        triggerAuthCallback: false,
      );
      await _applyAuthResponse(
        res,
        fallbackError: 'Gagal menukar kode autentikasi Google menjadi sesi mobile.',
      );
    } on ApiException catch (e) {
      _oauthError = e.message;
      _lastHandledHandoffCode = null;
      notifyListeners();
      rethrow;
    } catch (_) {
      _oauthError = 'Gagal memproses sesi Google dari tautan balik.';
      _lastHandledHandoffCode = null;
      notifyListeners();
      rethrow;
    } finally {
      _oauthInFlight = false;
      notifyListeners();
    }
  }

  Future<void> handleIncomingAuthUri(Uri uri) async {
    final isAuthCallback = (uri.scheme == 'careerpath' && uri.host == 'auth') ||
        uri.path == '/callback' ||
        uri.path == '/auth/callback';
    if (!isAuthCallback) return;

    final err = uri.queryParameters['error'];
    if (err != null && err.isNotEmpty) {
      _oauthError = err == 'google_cancelled'
          ? 'Autentikasi Google dibatalkan.'
          : 'Gagal masuk dengan Google ($err).';
      notifyListeners();
      return;
    }

    final code = uri.queryParameters['code'];
    if (code != null && code.isNotEmpty) {
      try {
        await completeGoogleHandoff(code);
      } catch (_) {
        // Error captured in _oauthError for UI presentation
      }
    }
  }

  void clearOAuthError() {
    if (_oauthError == null) return;
    _oauthError = null;
    notifyListeners();
  }

  Future<String> requestPasswordReset(String email) async {
    final res = await _apiClient.post(
      '/api/auth/forgot-password',
      body: {'email': email.trim()},
      triggerAuthCallback: false,
    );
    return (res['message'] ?? 'Instruksi atur ulang kata sandi telah dikirim.').toString();
  }

  Future<void> refreshMe() async {
    final res = await _apiClient.get('/api/auth/me');
    if (res['authenticated'] == true && res['user'] is Map<String, dynamic>) {
      _user = UserSession.fromJson(res['user'] as Map<String, dynamic>);
      _status = AuthStatus.authenticated;
      notifyListeners();
    }
  }

  void markOnboardingCompleted({String? fullName, String? educationLevel}) {
    if (_user == null) return;
    _user = _user!.copyWith(
      onboardingCompleted: true,
      fullName: fullName,
      educationLevel: educationLevel,
    );
    notifyListeners();
  }

  /// Signs out cleanly on server (revoking DB session row) and wipes encrypted storage.
  Future<void> logout() async {
    try {
      await _apiClient.post('/api/auth/logout', triggerAuthCallback: false);
    } catch (_) {
      // Proceed to clear local credentials even if network call fails
    } finally {
      await _wipeLocalSession();
    }
  }

  Future<void> _wipeLocalSession() async {
    _inMemoryToken = null;
    _user = null;
    _bootstrapError = null;
    _status = AuthStatus.unauthenticated;
    await _storage.clearToken();
    notifyListeners();
  }
}
