import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'core/l10n/app_strings.dart';
import 'core/storage/session_storage.dart';
import 'core/theme/app_theme.dart';
import 'data/repositories/auth_repository.dart';
import 'data/repositories/career_workspace_repository.dart';
import 'data/repositories/modules_repository.dart';
import 'routing/app_router.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      statusBarBrightness: Brightness.dark,
      systemNavigationBarColor: Colors.transparent,
      systemNavigationBarIconBrightness: Brightness.light,
      systemNavigationBarDividerColor: Colors.transparent,
    ),
  );

  final locale = LocaleController();
  await locale.loadSaved();

  final authRepo = AuthRepository(storage: SecureSessionStorage());
  final workspaceRepo = CareerWorkspaceRepository(apiClient: authRepo.api);
  final modulesRepo = ModulesRepository(apiClient: authRepo.api);

  final deps = AppDependencies(
    authRepo: authRepo,
    workspaceRepo: workspaceRepo,
    modulesRepo: modulesRepo,
    locale: locale,
  );

  runApp(CareerPathMobileApp(deps: deps));
}

class CareerPathMobileApp extends StatefulWidget {
  const CareerPathMobileApp({super.key, required this.deps});

  final AppDependencies deps;

  @override
  State<CareerPathMobileApp> createState() => _CareerPathMobileAppState();
}

class _CareerPathMobileAppState extends State<CareerPathMobileApp> {
  static const _deepLinkMethodChannel = MethodChannel('id.careerpath.mobile/deep_links');
  static const _deepLinkEventChannel = EventChannel('id.careerpath.mobile/deep_link_events');

  late final _router = createAppRouter(widget.deps);
  StreamSubscription<dynamic>? _deepLinkSub;

  @override
  void initState() {
    super.initState();
    _initDeepLinkHandling();
  }

  void _initDeepLinkHandling() {
    if (kIsWeb || defaultTargetPlatform != TargetPlatform.android) return;
    try {
      _deepLinkSub = _deepLinkEventChannel.receiveBroadcastStream().listen(
        (event) {
          if (event is String) {
            final uri = Uri.tryParse(event);
            if (uri != null) widget.deps.authRepo.handleIncomingAuthUri(uri);
          }
        },
        onError: (_) {},
      );
      _deepLinkMethodChannel.invokeMethod<String>('getInitialLink').then((raw) {
        if (raw != null && raw.isNotEmpty) {
          final uri = Uri.tryParse(raw);
          if (uri != null) widget.deps.authRepo.handleIncomingAuthUri(uri);
        }
      }).catchError((_) {});
    } catch (_) {
      // Ignore in widget tests where platform channels are absent
    }
  }

  @override
  void dispose() {
    _deepLinkSub?.cancel();
    _router.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'CareerPath AI',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(),
      routerConfig: _router,
    );
  }
}
