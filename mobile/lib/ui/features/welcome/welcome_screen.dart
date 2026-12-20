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
        final slides = [
          (
            icon: Icons.radar_rounded,
            eyebrow: t('01 · ASESMEN & PETA KARIER', '01 · ASSESS & CAREER MAP'),
            title: t('Temukan arah karier\nberbasis bukti.', 'Discover your\nverified career path.'),
            body: t(
              'Ukur profil minat Holland RIASEC dan bandingkan kecocokan dengan ratusan okupasi standar O*NET serta KBJI.',
              'Measure your Holland RIASEC profile and compare fit scores against standardized O*NET and KBJI occupations.',
            ),
          ),
          (
            icon: Icons.timeline_rounded,
            eyebrow: t('02 · RENCANA IDP & BUKTI', '02 · DEVELOP & PROVE'),
            title: t('Tutup celah skill,\nbuktikan karya nyata.', 'Close skill gaps,\nbuild real proof.'),
            body: t(
              'Susun Individual Development Plan terstruktur dan unggah proyek atau sertifikat ke Digital Skill Passport.',
              'Plan actionable milestones in your Individual Development Plan and verify artifacts in your Digital Skill Passport.',
            ),
          ),
          (
            icon: Icons.hub_rounded,
            eyebrow: t('03 · MATCH & MENTORING', '03 · MATCH & MENTORING'),
            title: t('Didampingi AI &\npembimbing asli.', 'Guided by AI &\nhuman mentors.'),
            body: t(
              'Konsultasikan CV, latihan wawancara, serta lamar peluang magang dan beasiswa dengan skor kelayakan transparan.',
              'Practice interviews with AI Career Mentor, receive human advisor feedback, and discover matched opportunities.',
            ),
          ),
        ];

        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          body: Stack(
            children: [
              Positioned(
                top: -80,
                left: -60,
                child: Container(
                  width: 300,
                  height: 300,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: AppColors.royalCobalt.withValues(alpha: 0.25),
                  ),
                ),
              ),
              SafeArea(
                child: Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.fromLTRB(24, 16, 24, 8),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const CareerPathBrandMark(dark: true, size: 32),
                          LanguageTogglePill(locale: widget.locale, dark: true),
                        ],
                      ),
                    ),
                    Expanded(
                      child: PageView.builder(
                        controller: _pageController,
                        itemCount: slides.length,
                        onPageChanged: (idx) => setState(() => _pageIndex = idx),
                        itemBuilder: (context, idx) {
                          final slide = slides[idx];
                          return Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 20),
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Container(
                                  width: 68,
                                  height: 68,
                                  decoration: BoxDecoration(
                                    gradient: LinearGradient(
                                      begin: Alignment.topLeft,
                                      end: Alignment.bottomRight,
                                      colors: [
                                        const Color(0xFF5B83F6).withValues(alpha: 0.42),
                                        AppColors.royalCobalt.withValues(alpha: 0.36),
                                      ],
                                    ),
                                    borderRadius: BorderRadius.circular(22),
                                    border: Border.all(
                                      color: Colors.white.withValues(alpha: 0.25),
                                    ),
                                  ),
                                  child: Icon(slide.icon, color: AppColors.warmAmber, size: 34),
                                ),
                                const SizedBox(height: 24),
                                Text(
                                  slide.eyebrow,
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 1.4,
                                    color: AppColors.warmAmber,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                Text(
                                  slide.title,
                                  style: const TextStyle(
                                    fontSize: 32,
                                    height: 1.08,
                                    fontWeight: FontWeight.w600,
                                    letterSpacing: -0.7,
                                    color: Colors.white,
                                  ),
                                ),
                                const SizedBox(height: 16),
                                Text(
                                  slide.body,
                                  style: TextStyle(
                                    fontSize: 14,
                                    height: 1.55,
                                    color: Colors.white.withValues(alpha: 0.78),
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(24, 0, 24, 28),
                      child: Column(
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: List.generate(slides.length, (i) {
                              final active = i == _pageIndex;
                              return AnimatedContainer(
                                duration: const Duration(milliseconds: 220),
                                margin: const EdgeInsets.symmetric(horizontal: 4),
                                width: active ? 24 : 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  color: active
                                      ? AppColors.cobaltSoft
                                      : Colors.white.withValues(alpha: 0.28),
                                  borderRadius: BorderRadius.circular(999),
                                ),
                              );
                            }),
                          ),
                          const SizedBox(height: 24),
                          SizedBox(
                            width: double.infinity,
                            child: FilledButton(
                              onPressed: () => context.push('/register'),
                              style: FilledButton.styleFrom(
                                backgroundColor: AppColors.cobaltSoft,
                                foregroundColor: AppColors.midnightCanvas,
                              ),
                              child: Text(t('Buat Akun Gratis', 'Create Free Account')),
                            ),
                          ),
                          const SizedBox(height: 12),
                          SizedBox(
                            width: double.infinity,
                            child: OutlinedButton(
                              onPressed: () => context.push('/login'),
                              style: OutlinedButton.styleFrom(
                                foregroundColor: Colors.white,
                                side: BorderSide(color: Colors.white.withValues(alpha: 0.28)),
                              ),
                              child: Text(t('Sudah Punya Akun? Masuk', 'Already have an account? Sign in')),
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
        );
      },
    );
  }
}
