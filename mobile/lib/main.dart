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
  late final _router = createAppRouter(widget.deps);

  @override
  void dispose() {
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
