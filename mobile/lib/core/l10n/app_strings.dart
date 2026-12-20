import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum AppLanguage { id, en }

/// Reactive bilingual string helper shared across CareerPath Mobile UI.
class LocaleController extends ChangeNotifier {
  static const _prefKey = 'careerpath_lang';

  AppLanguage _language = AppLanguage.id;
  AppLanguage get language => _language;
  bool get isIndonesian => _language == AppLanguage.id;

  String t(String idText, String enText) => isIndonesian ? idText : enText;

  Future<void> loadSaved() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_prefKey);
      if (raw == 'en') {
        _language = AppLanguage.en;
        notifyListeners();
      }
    } catch (_) {
      // Fallback safely in headless test environments
    }
  }

  Future<void> setLanguage(AppLanguage next) async {
    if (_language == next) return;
    _language = next;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_prefKey, next == AppLanguage.en ? 'en' : 'id');
    } catch (_) {
      // Non-fatal persistence fallback
    }
  }
}
