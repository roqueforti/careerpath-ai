import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';
import 'package:fluentui_system_icons/fluentui_system_icons.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import '../ui/core/widgets/careerpath_widgets.dart';
import '../ui/core/widgets/chatbot_menu_sheet.dart';
import '../../../data/models/career_model.dart';
import '../../../data/models/opportunity_model.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/repositories/career_workspace_repository.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../ui/features/ai_mentor/ai_mentor_screen.dart';
import '../../ui/features/assessments/assessments_screen.dart';
import '../../ui/features/auth/auth_screens.dart';
import '../../ui/features/career_map/career_map_screen.dart';
import '../../ui/features/dashboard/dashboard_screen.dart';
import '../../ui/features/dashboard/hub_screens.dart';
import '../../ui/features/mentoring/mentoring_screen.dart';
import '../../ui/features/onboarding/onboarding_screen.dart';
import '../../ui/features/opportunities/opportunities_screen.dart';
import '../../ui/features/profile/profile_screen.dart';
import '../../ui/features/splash/splash_screen.dart';
import '../../ui/features/welcome/welcome_screen.dart';

class AppDependencies {
  AppDependencies({
    required this.authRepo,
    required this.workspaceRepo,
    required this.modulesRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final CareerWorkspaceRepository workspaceRepo;
  final ModulesRepository modulesRepo;
  final LocaleController locale;
}

GoRouter createAppRouter(AppDependencies deps) {
  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: deps.authRepo,
    redirect: (context, state) {
      final loc = state.matchedLocation;
      final authStatus = deps.authRepo.status;
      final user = deps.authRepo.user;

      if (authStatus == AuthStatus.unknown) {
        return loc == '/splash' ? null : '/splash';
      }

      const publicRoutes = [
        '/welcome',
        '/login',
        '/register',
        '/forgot-password',
        '/callback',
        '/auth/callback',
      ];

      if (authStatus == AuthStatus.unauthenticated || user == null) {
        return publicRoutes.contains(loc) ? null : '/welcome';
      }

      // Authenticated routes: enforce persistent onboarding gate
      if (!user.onboardingCompleted && !user.isMentor && !user.isAdmin) {
        return loc == '/onboarding' ? null : '/onboarding';
      }

      // Keep authenticated users out of splash/welcome/login/onboarding once completed
      if (loc == '/splash' || publicRoutes.contains(loc) || loc == '/onboarding') {
        if (user.isMentor) return '/mentor';
        return '/home';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/splash',
        builder: (context, state) => SplashScreen(
          authRepo: deps.authRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/welcome',
        builder: (context, state) => WelcomeScreen(locale: deps.locale),
      ),
      GoRoute(
        path: '/login',
        builder: (context, state) => LoginScreen(
          authRepo: deps.authRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/register',
        builder: (context, state) => RegisterScreen(
          authRepo: deps.authRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/forgot-password',
        builder: (context, state) => ForgotPasswordScreen(
          authRepo: deps.authRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/callback',
        builder: (context, state) => _OAuthCallbackScreen(
          authRepo: deps.authRepo,
          locale: deps.locale,
          uri: state.uri,
        ),
      ),
      GoRoute(
        path: '/auth/callback',
        builder: (context, state) => _OAuthCallbackScreen(
          authRepo: deps.authRepo,
          locale: deps.locale,
          uri: state.uri,
        ),
      ),
      GoRoute(
        path: '/onboarding',
        builder: (context, state) => OnboardingScreen(
          authRepo: deps.authRepo,
          workspaceRepo: deps.workspaceRepo,
          locale: deps.locale,
        ),
      ),
      // Dedicated Mentor Portal branch
      GoRoute(
        path: '/mentor',
        builder: (context, state) => _MentorPortalScaffold(deps: deps),
      ),
      // Student Main 5-Tab Adaptive Navigation Shell
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return _AdaptiveStudentShell(
            navigationShell: navigationShell,
            locale: deps.locale,
          );
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/home',
                builder: (context, state) => DashboardScreen(
                  workspaceRepo: deps.workspaceRepo,
                  locale: deps.locale,
                  onSwitchTab: (idx) => context.go(switch (idx) {
                    1 => '/explore',
                    2 => '/plans',
                    3 => '/opportunities',
                    4 => '/profile',
                    _ => '/home',
                  }),
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/explore',
                builder: (context, state) => ExploreHubScreen(
                  repo: deps.modulesRepo,
                  locale: deps.locale,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/plans',
                builder: (context, state) => PlanAndProofHubScreen(
                  repo: deps.modulesRepo,
                  locale: deps.locale,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/opportunities',
                builder: (context, state) => OpportunitiesScreen(
                  repo: deps.modulesRepo,
                  locale: deps.locale,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/profile',
                builder: (context, state) => ProfileScreen(
                  authRepo: deps.authRepo,
                  workspaceRepo: deps.workspaceRepo,
                  locale: deps.locale,
                ),
              ),
            ],
          ),
        ],
      ),
      // Detail & Workspace Push Routes
      GoRoute(
        path: '/assessments',
        builder: (context, state) => AssessmentsHubScreen(
          repo: deps.modulesRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/assessments/:id',
        builder: (context, state) => AssessmentTakeScreen(
          assessmentId: state.pathParameters['id']!,
          repo: deps.modulesRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/assessment-results/:attemptId',
        builder: (context, state) => AssessmentResultScreen(
          attemptId: state.pathParameters['attemptId']!,
          repo: deps.modulesRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/career-map',
        builder: (context, state) => CareerMapScreen(
          repo: deps.modulesRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/career-map/:slug',
        builder: (context, state) => CareerDetailScreen(
          slug: state.pathParameters['slug']!,
          recommendation: state.extra as CareerRecommendationItem?,
          repo: deps.modulesRepo,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/opportunities/:id',
        builder: (context, state) => OpportunityDetailScreen(
          opportunity: state.extra as OpportunityItem,
          locale: deps.locale,
        ),
      ),
      GoRoute(
        path: '/ai-mentor',
        builder: (context, state) => AiMentorScreen(
          repo: deps.modulesRepo,
          locale: deps.locale,
          initialMode: state.uri.queryParameters['mode'],
        ),
      ),
      GoRoute(
        path: '/mentoring',
        builder: (context, state) => MentoringScreen(
          authRepo: deps.authRepo,
          repo: deps.modulesRepo,
          locale: deps.locale,
        ),
      ),
    ],
  );
}

class _AdaptiveStudentShell extends StatelessWidget {
  const _AdaptiveStudentShell({
    required this.navigationShell,
    required this.locale,
  });

  final StatefulNavigationShell navigationShell;
  final LocaleController locale;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: locale,
      builder: (context, _) {
        final t = locale.t;
        final destinations = [
          (
            icon: FluentIcons.home_24_regular,
            active: FluentIcons.home_24_filled,
            label: t('Beranda', 'Home'),
          ),
          (
            icon: FluentIcons.compass_northwest_24_regular,
            active: FluentIcons.compass_northwest_24_filled,
            label: t('Eksplorasi', 'Explore'),
          ),
          (
            icon: FluentIcons.timeline_24_regular,
            active: FluentIcons.timeline_24_filled,
            label: t('Rencana', 'Develop'),
          ),
          (
            icon: FluentIcons.briefcase_24_regular,
            active: FluentIcons.briefcase_24_filled,
            label: t('Peluang', 'Match'),
          ),
          (
            icon: FluentIcons.person_24_regular,
            active: FluentIcons.person_24_filled,
            label: t('Akun', 'Account'),
          ),
        ];

        return LayoutBuilder(
          builder: (context, constraints) {
            final useRail = constraints.maxWidth >= 600;
            if (useRail) {
              return Scaffold(
                floatingActionButton: ChatbotMenuButton(locale: locale),
                body: Row(
                  children: [
                    NavigationRail(
                      selectedIndex: navigationShell.currentIndex,
                      onDestinationSelected: (idx) => navigationShell.goBranch(idx),
                      labelType: NavigationRailLabelType.all,
                      backgroundColor: const Color(0xFF0B1426),
                      indicatorColor: AppColors.cobaltSoft,
                      selectedIconTheme: const IconThemeData(color: AppColors.skyAccent),
                      unselectedIconTheme: const IconThemeData(color: AppColors.inkMuted),
                      selectedLabelTextStyle: const TextStyle(color: AppColors.skyAccent, fontWeight: FontWeight.w600),
                      unselectedLabelTextStyle: const TextStyle(color: AppColors.inkMuted),
                      destinations: destinations
                          .map(
                            (d) => NavigationRailDestination(
                              icon: Icon(d.icon),
                              selectedIcon: Icon(d.active, color: AppColors.skyAccent),
                              label: Text(d.label),
                            ),
                          )
                          .toList(),
                    ),
                    const VerticalDivider(width: 1),
                    Expanded(child: navigationShell),
                  ],
                ),
              );
            }

            return Scaffold(
              body: navigationShell,
              floatingActionButton: ChatbotMenuButton(locale: locale),
              bottomNavigationBar: DecoratedBox(
                decoration: BoxDecoration(
                  border: Border(
                    top: BorderSide(color: Colors.white.withValues(alpha: 0.12)),
                  ),
                ),
                child: NavigationBar(
                  selectedIndex: navigationShell.currentIndex,
                  onDestinationSelected: (idx) => navigationShell.goBranch(idx),
                  destinations: destinations
                      .map(
                        (d) => NavigationDestination(
                          icon: Icon(d.icon),
                          selectedIcon: Icon(d.active, color: AppColors.skyAccent),
                          label: d.label,
                        ),
                      )
                      .toList(),
                ),
              ),
            );
          },
        );
      },
    );
  }
}

class _MentorPortalScaffold extends StatefulWidget {
  const _MentorPortalScaffold({required this.deps});

  final AppDependencies deps;

  @override
  State<_MentorPortalScaffold> createState() => _MentorPortalScaffoldState();
}

class _MentorPortalScaffoldState extends State<_MentorPortalScaffold> {
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    final t = widget.deps.locale.t;
    return Scaffold(
      body: _tab == 0
          ? MentoringScreen(
              authRepo: widget.deps.authRepo,
              repo: widget.deps.modulesRepo,
              locale: widget.deps.locale,
            )
          : ProfileScreen(
              authRepo: widget.deps.authRepo,
              workspaceRepo: widget.deps.workspaceRepo,
              locale: widget.deps.locale,
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (v) => setState(() => _tab = v),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.groups_outlined),
            selectedIcon: const Icon(Icons.groups_rounded),
            label: t('Mentee', 'Mentees'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.person_outline_rounded),
            selectedIcon: const Icon(Icons.person_rounded),
            label: t('Akun', 'Account'),
          ),
        ],
      ),
    );
  }
}

class _OAuthCallbackScreen extends StatefulWidget {
  const _OAuthCallbackScreen({
    required this.authRepo,
    required this.locale,
    required this.uri,
  });

  final AuthRepository authRepo;
  final LocaleController locale;
  final Uri uri;

  @override
  State<_OAuthCallbackScreen> createState() => _OAuthCallbackScreenState();
}

class _OAuthCallbackScreenState extends State<_OAuthCallbackScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      widget.authRepo.handleIncomingAuthUri(widget.uri);
    });
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    return ListenableBuilder(
      listenable: widget.authRepo,
      builder: (context, _) {
        final err = widget.authRepo.oauthError;
        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          body: Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (err == null) ...[
                    KoriLoadingView(
                      moodStep: 6,
                      message: t(
                        'Kori sedang menyambungkan akun Google-mu…',
                        'Kori is connecting your Google account…',
                      ),
                      submessage: t(
                        'Menyiapkan sesi terenkripsi ke workspace Kutub.',
                        'Preparing your encrypted session.',
                      ),
                    ),
                  ] else ...[
                    Text(
                      err,
                      textAlign: TextAlign.center,
                      style: const TextStyle(color: AppColors.crimsonAlert, fontSize: 14),
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: () {
                        widget.authRepo.clearOAuthError();
                        context.go('/login');
                      },
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFFEFF6FF),
                        foregroundColor: AppColors.midnightCanvas,
                      ),
                      child: Text(t('Kembali ke Masuk', 'Back to Sign In')),
                    ),
                  ],
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
