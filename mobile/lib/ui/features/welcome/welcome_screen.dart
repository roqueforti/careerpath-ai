import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import '../../core/widgets/careerpath_widgets.dart';

class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key, required this.locale});

  final LocaleController locale;

  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen> {
  final PageController _pageController = PageController();
  int _pageIndex = 0;

  static const _slideAssets = [
    'assets/images/bg-mobile-welcome-1.jpg',
    'assets/images/bg-mobile-welcome-2.jpg',
    'assets/images/bg-closing-horizon.jpg',
  ];

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.locale,
      builder: (context, _) {
        final t = widget.locale.t;
        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          body: AtmosphericBackdrop(
            imageAsset: _slideAssets[_pageIndex.clamp(0, _slideAssets.length - 1)],
            imageOpacity: 0.72,
            child: SafeArea(
              bottom: false,
              child: Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 14, 20, 6),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const CareerPathBrandMark(dark: true, size: 32),
                        LanguageTogglePill(locale: widget.locale, dark: true),
                      ],
                    ),
                  ),
                  Expanded(
                    child: PageView(
                      controller: _pageController,
                      onPageChanged: (idx) => setState(() => _pageIndex = idx),
                      children: [
                        // Slide 0: Interactive Potential Map Hero (Web Hero Parity)
                        SingleChildScrollView(
                          padding: const EdgeInsets.fromLTRB(20, 10, 20, 14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              TweenAnimationBuilder<double>(
                                tween: Tween<double>(begin: 0.0, end: 1.0),
                                duration: const Duration(milliseconds: 520),
                                curve: Curves.easeOutCubic,
                                builder: (context, t, child) {
                                  return Opacity(
                                    opacity: t,
                                    child: Transform.translate(
                                      offset: Offset(0, (1 - t) * 14),
                                      child: child,
                                    ),
                                  );
                                },
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      t(
                                        'Bangun kesiapan\nkarier yang nyata.',
                                        'Shape your verified\ncareer path.',
                                      ),
                                      style: const TextStyle(
                                        fontSize: 31,
                                        height: 1.04,
                                        fontWeight: FontWeight.w700,
                                        letterSpacing: -0.9,
                                        color: Colors.white,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    Container(
                                      width: 48,
                                      height: 2.5,
                                      decoration: BoxDecoration(
                                        borderRadius: BorderRadius.circular(999),
                                        gradient: const LinearGradient(
                                          colors: [AppColors.warmAmber, AppColors.skyAccent],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                t(
                                  'Asesmen RIASEC, katalog O*NET & KBJI, hingga Skill Passport.',
                                  'RIASEC profiling, O*NET & KBJI taxonomy, and verified Skill Passport.',
                                ),
                                style: TextStyle(
                                  fontSize: 13,
                                  height: 1.45,
                                  color: Colors.white.withValues(alpha: 0.78),
                                ),
                              ),
                              const SizedBox(height: 12),
                              KoriCompanionStrip(
                                badge: 'Kori · Navigator',
                                moodStep: 1,
                                seamless: true,
                                message: t(
                                  'Hai! Aku Kori. Ketuk L1 sampai L4 di bawah untuk melihat perkembangan peta potensimu.',
                                  'Hi! I am Kori. Tap L1 through L4 below to preview your potential map.',
                                ),
                              ),
                              const SizedBox(height: 12),
                              InteractivePotentialMapCard(locale: widget.locale),
                            ],
                          ),
                        ),
                        // Slide 1: 5 Connected Modules + Orbit Maturity Showcase
                        SingleChildScrollView(
                          padding: const EdgeInsets.fromLTRB(20, 10, 20, 14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                t(
                                  'Alur Terintegrasi',
                                  'Integrated Pipeline',
                                ),
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w500,
                                  color: AppColors.warmAmber,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                t(
                                  'Lima alur terhubung.\nDari minat ke bukti.',
                                  'Five stages linked.\nFrom insight to proof.',
                                ),
                                style: const TextStyle(
                                  fontSize: 30,
                                  height: 1.06,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: -0.8,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 16),
                              MidnightGlassCard(
                                showAccentBar: true,
                                padding: const EdgeInsets.all(18),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        const MaturityRingGauge(
                                          score: 84,
                                          levelCode: 'L4',
                                          size: 74,
                                        ),
                                        const SizedBox(width: 14),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                t(
                                                  'Skoring Kematangan Nyata',
                                                  'Evidence-Based Maturity',
                                                ),
                                                style: const TextStyle(
                                                  fontSize: 14.5,
                                                  fontWeight: FontWeight.w700,
                                                  color: Colors.white,
                                                ),
                                              ),
                                              const SizedBox(height: 4),
                                              Text(
                                                t(
                                                  'Dihitung deterministik dari asesmen, target profesi, progres IDP, dan bukti tervalidasi.',
                                                  'Deterministically scored from tests, goals, IDP milestones, and verified artifacts.',
                                                ),
                                                style: TextStyle(
                                                  fontSize: 12,
                                                  height: 1.4,
                                                  color: Colors.white
                                                      .withValues(alpha: 0.72),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 14),
                                    Wrap(
                                      spacing: 8,
                                      runSpacing: 8,
                                      children: [
                                        for (final m in [
                                          ('01 ASSESS', 'Minat RIASEC'),
                                          ('02 MAP', 'O*NET & KBJI'),
                                          ('03 DEVELOP', 'Rencana IDP'),
                                          ('04 PROVE', 'Skill Passport'),
                                          ('05 MATCH', 'Peluang Kerja'),
                                        ])
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 10,
                                              vertical: 6,
                                            ),
                                            decoration: BoxDecoration(
                                              color: Colors.white
                                                  .withValues(alpha: 0.07),
                                              borderRadius:
                                                  BorderRadius.circular(12),
                                              border: Border.all(
                                                color: Colors.white
                                                    .withValues(alpha: 0.14),
                                              ),
                                            ),
                                            child: Text(
                                              '${m.$1} · ${m.$2}',
                                              style: const TextStyle(
                                                fontSize: 11,
                                                fontWeight: FontWeight.w600,
                                                color: AppColors.skyAccent,
                                              ),
                                            ),
                                          ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        // Slide 2: AI Mentor & Human Advisor Showcase
                        SingleChildScrollView(
                          padding: const EdgeInsets.fromLTRB(20, 10, 20, 14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                t(
                                  'Pendampingan Nyata',
                                  'Human & AI Guidance',
                                ),
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w500,
                                  color: AppColors.warmAmber,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                t(
                                  'Didampingi AI &\npembimbing asli.',
                                  'Guided by AI &\nhuman advisors.',
                                ),
                                style: const TextStyle(
                                  fontSize: 30,
                                  height: 1.06,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: -0.8,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 16),
                              MidnightGlassCard(
                                showAccentBar: true,
                                padding: const EdgeInsets.all(16),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 44,
                                      height: 44,
                                      decoration: BoxDecoration(
                                        color: const Color(0xFF0640E5)
                                            .withValues(alpha: 0.35),
                                        borderRadius: BorderRadius.circular(14),
                                        border: Border.all(
                                          color: AppColors.skyAccent
                                              .withValues(alpha: 0.35),
                                        ),
                                      ),
                                      child: const Icon(
                                        Icons.smart_toy_rounded,
                                        color: AppColors.skyAccent,
                                      ),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            t(
                                              'AI Career Mentor Terkontekstual',
                                              'Context-Grounded AI Mentor',
                                            ),
                                            style: const TextStyle(
                                              fontSize: 14,
                                              fontWeight: FontWeight.w700,
                                              color: Colors.white,
                                            ),
                                          ),
                                          const SizedBox(height: 3),
                                          Text(
                                            t(
                                              'Latihan wawancara STAR, evaluasi CV, dan analisis celah skill berdasarkan rekam nyata.',
                                              'STAR interview drills, CV critique, and gap feedback grounded in your data.',
                                            ),
                                            style: TextStyle(
                                              fontSize: 12,
                                              height: 1.4,
                                              color: Colors.white
                                                  .withValues(alpha: 0.74),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 12),
                              MidnightGlassCard(
                                padding: const EdgeInsets.all(16),
                                child: Row(
                                  children: [
                                    Container(
                                      width: 44,
                                      height: 44,
                                      decoration: BoxDecoration(
                                        color: AppColors.emeraldBg,
                                        borderRadius: BorderRadius.circular(14),
                                        border: Border.all(
                                          color: AppColors.emeraldValid
                                              .withValues(alpha: 0.35),
                                        ),
                                      ),
                                      child: const Icon(
                                        Icons.verified_user_rounded,
                                        color: AppColors.emeraldValid,
                                      ),
                                    ),
                                    const SizedBox(width: 14),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            t(
                                              'Validasi Mentor & MATCH Peluang',
                                              'Mentor Review & Opportunity Match',
                                            ),
                                            style: const TextStyle(
                                              fontSize: 14,
                                              fontWeight: FontWeight.w700,
                                              color: Colors.white,
                                            ),
                                          ),
                                          const SizedBox(height: 3),
                                          Text(
                                            t(
                                              'Guru BK, dosen, dan praktisi meninjau portofolio untuk skor kelayakan magang.',
                                              'Counselors, lecturers, and practitioners verify artifacts to unlock placements.',
                                            ),
                                            style: TextStyle(
                                              fontSize: 12,
                                              height: 1.4,
                                              color: Colors.white
                                                  .withValues(alpha: 0.74),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: EdgeInsets.fromLTRB(
                      20,
                      20,
                      20,
                      MediaQuery.paddingOf(context).bottom + 18,
                    ),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        stops: const [0.0, 0.30, 1.0],
                        colors: [
                          AppColors.midnightCanvas.withValues(alpha: 0.0),
                          AppColors.midnightCanvas.withValues(alpha: 0.88),
                          AppColors.midnightCanvas,
                        ],
                      ),
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: List.generate(_slideAssets.length, (i) {
                            final active = i == _pageIndex;
                            return AnimatedContainer(
                              duration: const Duration(milliseconds: 220),
                              margin: const EdgeInsets.symmetric(horizontal: 4),
                              width: active ? 24 : 7,
                              height: 6,
                              decoration: BoxDecoration(
                                color: active
                                    ? AppColors.skyAccent
                                    : Colors.white.withValues(alpha: 0.28),
                                borderRadius: BorderRadius.circular(999),
                              ),
                            );
                          }),
                        ),
                        const SizedBox(height: 16),
                        Row(
                          children: [
                            Expanded(
                              child: OutlinedButton(
                                onPressed: () => context.push('/login'),
                                style: OutlinedButton.styleFrom(
                                  minimumSize: const Size(0, 50),
                                  foregroundColor: Colors.white,
                                  backgroundColor: const Color(0xFF101D36).withValues(alpha: 0.90),
                                  side: BorderSide(
                                    color: Colors.white.withValues(alpha: 0.20),
                                    width: 1.1,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                ),
                                child: Text(t('Masuk', 'Sign In')),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: FilledButton(
                                onPressed: () => context.push('/register'),
                                style: FilledButton.styleFrom(
                                  minimumSize: const Size(0, 50),
                                  backgroundColor: const Color(0xFF0640E5),
                                  foregroundColor: Colors.white,
                                  side: BorderSide(
                                    color: AppColors.skyAccent.withValues(alpha: 0.42),
                                    width: 1.1,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                ),
                                child: Text(t('Daftar Gratis', 'Get Started')),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
