import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({
    super.key,
    required this.authRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final LocaleController locale;

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pulseCtrl;

  @override
  void initState() {
    super.initState();
    _pulseCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat(reverse: true);

    WidgetsBinding.instance.addPostFrameCallback((_) {
      widget.authRepo.bootstrapSession();
    });
  }

  @override
  void dispose() {
    _pulseCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.midnightCanvas,
      body: AtmosphericBackdrop(
        imageAsset: 'assets/images/hero-careerpath-bg.jpg',
        imageOpacity: 0.56,
        child: SafeArea(
          child: ListenableBuilder(
            listenable: Listenable.merge([widget.authRepo, widget.locale]),
            builder: (context, _) {
              final err = widget.authRepo.bootstrapError;
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 32),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Spacer(),
                    AnimatedBuilder(
                      animation: _pulseCtrl,
                      builder: (context, child) {
                        final t = Curves.easeInOut.transform(_pulseCtrl.value);
                        return Transform.scale(
                          scale: 0.96 + (t * 0.06),
                          child: Container(
                            width: 108,
                            height: 108,
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              border: Border.all(
                                color: AppColors.skyAccent
                                    .withValues(alpha: 0.16 + t * 0.22),
                                width: 1.4,
                              ),
                              boxShadow: [
                                BoxShadow(
                                  color: const Color(0xFF0640E5)
                                      .withValues(alpha: 0.22 + t * 0.20),
                                  blurRadius: 36 + t * 14,
                                ),
                              ],
                            ),
                            child: child,
                          ),
                        );
                      },
                      child: Container(
                        width: 74,
                        height: 74,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [Color(0xFF4F7BFF), Color(0xFF0640E5)],
                          ),
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.30),
                          ),
                        ),
                        child: const Icon(
                          Icons.explore_rounded,
                          color: Colors.white,
                          size: 38,
                        ),
                      ),
                    ),
                    const SizedBox(height: 22),
                    const Text(
                      'CareerPath',
                      style: TextStyle(
                        fontSize: 32,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.8,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.08),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(
                          color: Colors.white.withValues(alpha: 0.14),
                        ),
                      ),
                      child: Text(
                        widget.locale.t(
                          'ASESMEN · PETA KARIER · SKILL PASSPORT',
                          'ASSESS · CAREER MAP · SKILL PASSPORT',
                        ),
                        style: const TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 1.1,
                          color: AppColors.skyAccent,
                        ),
                      ),
                    ),
                    const Spacer(),
                    if (err != null) ...[
                      MidnightGlassCard(
                        padding: const EdgeInsets.all(18),
                        borderRadius: 22,
                        child: Column(
                          children: [
                            Text(
                              err,
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 13,
                              ),
                            ),
                            const SizedBox(height: 14),
                            SizedBox(
                              width: double.infinity,
                              child: FilledButton.icon(
                                onPressed: () =>
                                    widget.authRepo.bootstrapSession(),
                                icon: const Icon(Icons.refresh_rounded, size: 18),
                                label: Text(
                                  widget.locale.t('Coba Lagi', 'Retry'),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ] else ...[
                      const SizedBox(
                        width: 24,
                        height: 24,
                        child: CircularProgressIndicator(
                          strokeWidth: 2.4,
                          color: AppColors.warmAmber,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        widget.locale.t(
                          'Menyiapkan workspace karier Anda…',
                          'Preparing your career workspace…',
                        ),
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.white.withValues(alpha: 0.72),
                        ),
                      ),
                    ],
                  ],
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}
