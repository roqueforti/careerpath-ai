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
      body: AtmosphericBackdrop(
        imageAsset: 'assets/images/hero-careerpath-bg.jpg',
        imageOpacity: 0.56,
        child: SafeArea(
          child: ListenableBuilder(
            listenable: Listenable.merge([widget.authRepo, widget.locale]),
            builder: (context, _) {
              final err = widget.authRepo.bootstrapError;
              final t = widget.locale.t;
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 32),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Spacer(),
                    Stack(
                      alignment: Alignment.center,
                      children: [
                        Container(
                          width: 146,
                          height: 146,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: AppColors.skyAccent.withValues(alpha: 0.18),
                              width: 1.2,
                            ),
                          ),
                        ),
                        Container(
                          width: 116,
                          height: 116,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: AppColors.royalCobalt.withValues(alpha: 0.18),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.12),
                            ),
                          ),
                        ),
                        const KoriPenguinMascot(moodStep: 6, size: 102),
                      ],
                    ),
                    const SizedBox(height: 20),
                    const Text(
                      'CareerPath',
                      style: TextStyle(
                        fontSize: 32,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.8,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      t(
                        'Navigasi karier bersama Kori',
                        'Career guidance with Kori',
                      ),
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                        color: Colors.white.withValues(alpha: 0.76),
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
                              style: const TextStyle(color: Colors.white, fontSize: 13),
                            ),
                            const SizedBox(height: 14),
                            SizedBox(
                              width: double.infinity,
                              child: FilledButton.icon(
                                onPressed: () => widget.authRepo.bootstrapSession(),
                                icon: const Icon(Icons.refresh_rounded, size: 18),
                                label: Text(t('Coba Lagi', 'Retry')),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ] else ...[
                      ClipRRect(
                        borderRadius: BorderRadius.circular(999),
                        child: const SizedBox(
                          width: 170,
                          child: LinearProgressIndicator(
                            minHeight: 4.5,
                            backgroundColor: AppColors.cobaltSoft,
                            color: AppColors.warmAmber,
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        t(
                          'Kori sedang menyiapkan ruang kariermu…',
                          'Kori is preparing your career workspace…',
                        ),
                        style: TextStyle(
                          fontSize: 12.5,
                          color: Colors.white.withValues(alpha: 0.78),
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
