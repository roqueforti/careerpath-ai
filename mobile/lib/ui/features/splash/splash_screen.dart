import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/repositories/auth_repository.dart';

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

class _SplashScreenState extends State<SplashScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      widget.authRepo.bootstrapSession();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.midnightCanvas,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Luminous cobalt horizon glow matching the web Hero aesthetic
          Positioned(
            top: -120,
            right: -90,
            child: Container(
              width: 340,
              height: 340,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.royalCobalt.withValues(alpha: 0.28),
              ),
            ),
          ),
          SafeArea(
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
                      Container(
                        width: 72,
                        height: 72,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [Color(0xFF4F7BFF), AppColors.royalCobalt],
                          ),
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.28),
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: AppColors.royalCobalt.withValues(alpha: 0.45),
                              blurRadius: 32,
                              offset: const Offset(0, 12),
                            ),
                          ],
                        ),
                        child: const Icon(
                          Icons.explore_rounded,
                          color: Colors.white,
                          size: 38,
                        ),
                      ),
                      const SizedBox(height: 20),
                      const Text(
                        'CareerPath',
                        style: TextStyle(
                          fontSize: 28,
                          fontWeight: FontWeight.w700,
                          letterSpacing: -0.6,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        widget.locale.t(
                          'Asesmen · Peta Karier · Skill Passport',
                          'Assess · Career Map · Skill Passport',
                        ),
                        style: TextStyle(
                          fontSize: 13,
                          color: Colors.white.withValues(alpha: 0.72),
                        ),
                      ),
                      const Spacer(),
                      if (err != null) ...[
                        Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.08),
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(color: Colors.white.withValues(alpha: 0.16)),
                          ),
                          child: Column(
                            children: [
                              Text(
                                err,
                                textAlign: TextAlign.center,
                                style: const TextStyle(color: Colors.white, fontSize: 13),
                              ),
                              const SizedBox(height: 12),
                              FilledButton.icon(
                                onPressed: () => widget.authRepo.bootstrapSession(),
                                icon: const Icon(Icons.refresh_rounded, size: 18),
                                label: Text(widget.locale.t('Coba Lagi', 'Retry')),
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
                            'Memverifikasi sesi akun…',
                            'Verifying account session…',
                          ),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.white.withValues(alpha: 0.65),
                          ),
                        ),
                      ],
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
