import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import '../config/app_config.dart';

class ApiException implements Exception {
  ApiException({
    required this.statusCode,
    required this.message,
    this.code,
    this.retryAfterSeconds,
    this.remainingAttempts,
  });

  final int statusCode;
  final String message;
  final String? code;
  final int? retryAfterSeconds;
  final int? remainingAttempts;

  bool get isUnauthorized => statusCode == 401;
  bool get isForbidden => statusCode == 403;
  bool get isRateLimited => statusCode == 429;

  @override
  String toString() => 'ApiException($statusCode): $message';
}

typedef TokenProvider = Future<String?> Function();

/// Typed HTTP REST client attaching Bearer JWT tokens and X-Client-Platform: mobile.
class ApiClient {
  ApiClient({
    required this._tokenProvider,
    http.Client? httpClient,
    String? baseUrl,
    this._onUnauthorized,
  })  : _client = httpClient ?? http.Client(),
        _baseUrl = (baseUrl ?? AppConfig.apiBaseUrl).replaceAll(RegExp(r'/+$'), '');

  final TokenProvider _tokenProvider;
  final http.Client _client;
  final String _baseUrl;
  final void Function()? _onUnauthorized;

  Uri _buildUri(String path, [Map<String, String>? queryParams]) {
    final normalized = path.startsWith('/') ? path : '/$path';
    final uri = Uri.parse('$_baseUrl$normalized');
    if (queryParams == null || queryParams.isEmpty) return uri;
    final cleanParams = <String, String>{};
    queryParams.forEach((key, value) {
      if (value.isNotEmpty) cleanParams[key] = value;
    });
    return uri.replace(queryParameters: cleanParams.isEmpty ? null : cleanParams);
  }

  Future<Map<String, String>> _headers({bool jsonBody = true}) async {
    final token = await _tokenProvider();
    return {
      HttpHeaders.acceptHeader: 'application/json',
      'X-Client-Platform': 'mobile',
      if (jsonBody) HttpHeaders.contentTypeHeader: 'application/json; charset=UTF-8',
      if (token != null && token.isNotEmpty)
        HttpHeaders.authorizationHeader: 'Bearer $token',
    };
  }

  Future<Map<String, dynamic>> get(
    String path, {
    Map<String, String>? queryParams,
    Duration? timeout,
    bool triggerAuthCallback = true,
  }) async {
    return _send(
      () async => _client.get(
        _buildUri(path, queryParams),
        headers: await _headers(jsonBody: false),
      ),
      timeout: timeout ?? AppConfig.requestTimeout,
      triggerAuthCallback: triggerAuthCallback,
    );
  }

  Future<Map<String, dynamic>> post(
    String path, {
    Map<String, dynamic>? body,
    Duration? timeout,
    bool triggerAuthCallback = true,
  }) async {
    return _send(
      () async => _client.post(
        _buildUri(path),
        headers: await _headers(jsonBody: true),
        body: jsonEncode(body ?? const <String, dynamic>{}),
      ),
      timeout: timeout ?? AppConfig.requestTimeout,
      triggerAuthCallback: triggerAuthCallback,
    );
  }

  Future<Map<String, dynamic>> put(
    String path, {
    Map<String, dynamic>? body,
    Duration? timeout,
  }) async {
    return _send(
      () async => _client.put(
        _buildUri(path),
        headers: await _headers(jsonBody: true),
        body: jsonEncode(body ?? const <String, dynamic>{}),
      ),
      timeout: timeout ?? AppConfig.requestTimeout,
    );
  }

  Future<Map<String, dynamic>> patch(
    String path, {
    Map<String, dynamic>? body,
    Duration? timeout,
  }) async {
    return _send(
      () async => _client.patch(
        _buildUri(path),
        headers: await _headers(jsonBody: true),
        body: jsonEncode(body ?? const <String, dynamic>{}),
      ),
      timeout: timeout ?? AppConfig.requestTimeout,
    );
  }

  Future<Map<String, dynamic>> delete(
    String path, {
    Map<String, String>? queryParams,
    Duration? timeout,
  }) async {
    return _send(
      () async => _client.delete(
        _buildUri(path, queryParams),
        headers: await _headers(jsonBody: false),
      ),
      timeout: timeout ?? AppConfig.requestTimeout,
    );
  }

  Future<Map<String, dynamic>> multipartPost(
    String path, {
    required Map<String, String> fields,
    String? fileFieldName,
    String? filePath,
    List<int>? fileBytes,
    String? fileName,
  }) async {
    try {
      final token = await _tokenProvider();
      final request = http.MultipartRequest('POST', _buildUri(path));
      request.headers[HttpHeaders.acceptHeader] = 'application/json';
      request.headers['X-Client-Platform'] = 'mobile';
      if (token != null && token.isNotEmpty) {
        request.headers[HttpHeaders.authorizationHeader] = 'Bearer $token';
      }
      request.fields.addAll(fields);

      if (fileFieldName != null && fileBytes != null && fileBytes.isNotEmpty) {
        request.files.add(
          http.MultipartFile.fromBytes(
            fileFieldName,
            fileBytes,
            filename: fileName ?? 'evidence.pdf',
          ),
        );
      } else if (fileFieldName != null && filePath != null && filePath.isNotEmpty) {
        request.files.add(
          await http.MultipartFile.fromPath(
            fileFieldName,
            filePath,
            filename: fileName,
          ),
        );
      }

      final streamed = await _client.send(request).timeout(const Duration(seconds: 25));
      final response = await http.Response.fromStream(streamed);
      return _parseResponse(response, triggerAuthCallback: true);
    } on TimeoutException {
      throw ApiException(
        statusCode: 408,
        message: 'Waktu unggah habis. Periksa koneksi internet Anda.',
      );
    } on SocketException {
      throw ApiException(
        statusCode: 503,
        message: 'Tidak dapat terhubung ke server CareerPath.',
      );
    }
  }

  Future<Map<String, dynamic>> _send(
    Future<http.Response> Function() fn, {
    required Duration timeout,
    bool triggerAuthCallback = true,
  }) async {
    try {
      final response = await fn().timeout(timeout);
      return _parseResponse(response, triggerAuthCallback: triggerAuthCallback);
    } on TimeoutException {
      throw ApiException(
        statusCode: 408,
        message: 'Permintaan memakan waktu terlalu lama. Silakan coba kembali.',
      );
    } on SocketException {
      throw ApiException(
        statusCode: 503,
        message: 'Koneksi jaringan terputus. Pastikan perangkat terhubung ke internet.',
      );
    }
  }

  Map<String, dynamic> _parseResponse(
    http.Response response, {
    required bool triggerAuthCallback,
  }) {
    Map<String, dynamic> decoded = const <String, dynamic>{};
    if (response.body.isNotEmpty) {
      try {
        final raw = jsonDecode(response.body);
        if (raw is Map<String, dynamic>) {
          decoded = raw;
        }
      } catch (_) {
        // Non-JSON error body
      }
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return decoded;
    }

    if (response.statusCode == 401 && triggerAuthCallback) {
      _onUnauthorized?.call();
    }

    final message = (decoded['error'] as String?) ??
        (decoded['message'] as String?) ??
        'Terjadi kendala server (${response.statusCode}).';

    throw ApiException(
      statusCode: response.statusCode,
      message: message,
      code: decoded['code'] as String?,
      retryAfterSeconds: (decoded['retryAfterSeconds'] as num?)?.toInt(),
      remainingAttempts: (decoded['remainingAttempts'] as num?)?.toInt(),
    );
  }
}
