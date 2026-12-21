import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:fluentui_system_icons/fluentui_system_icons.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import 'careerpath_widgets.dart';

class ChatbotModeOption {
  const ChatbotModeOption({
    required this.code,
    required this.icon,
    required this.titleId,
    required this.titleEn,
    required this.descId,
    required this.descEn,
  });

  final String code;
  final IconData icon;
  final String titleId;
  final String titleEn;
  final String descId;
  final String descEn;
}

const kChatbotModes = <ChatbotModeOption>[
  ChatbotModeOption(
    code: 'CAREER_GUIDANCE',
    icon: FluentIcons.compass_northwest_24_filled,
    titleId: 'Bimbingan Karier',
    titleEn: 'Career Guidance',
    descId: 'Diskusikan arah profesi, jurusan, dan langkah karier',
    descEn: 'Explore career paths, majors, and strategic decisions',
  ),
  ChatbotModeOption(
    code: 'SKILL_GAP',
    icon: FluentIcons.data_bar_vertical_24_filled,
    titleId: 'Analisis Skill Gap',
    titleEn: 'Skill Gap Analysis',
    descId: 'Bandingkan skill saat ini dengan target profesi O*NET',
    descEn: 'Compare current skills against target O*NET benchmarks',
  ),
  ChatbotModeOption(
    code: 'LEARNING_PLAN',
    icon: FluentIcons.timeline_24_filled,
    titleId: 'Rencana Belajar IDP',
    titleEn: 'IDP Learning Plan',
    descId: 'Susun aktivitas mingguan dan prioritas belajar terukur',
    descEn: 'Structure weekly milestones and focused learning steps',
  ),
  ChatbotModeOption(
    code: 'CV_PORTFOLIO_FEEDBACK',
    icon: FluentIcons.certificate_24_filled,
    titleId: 'Ulasan CV & Portofolio',
    titleEn: 'CV & Portfolio Review',
    descId: 'Dapatkan evaluasi karya dan bukti Skill Passport',
    descEn: 'Get feedback on projects and Skill Passport artifacts',
  ),
  ChatbotModeOption(
    code: 'INTERVIEW_SIMULATION',
    icon: FluentIcons.mic_24_filled,
    titleId: 'Simulasi Wawancara',
    titleEn: 'Interview Simulation',
    descId: 'Latihan tanya-jawab terstruktur dengan metode STAR',
    descEn: 'Practice structured interview drills with STAR feedback',
  ),
];

/// Opens a neat, responsive bottom-sheet Chatbot Menu with direct mode routing.
Future<void> showChatbotMenuSheet(
  BuildContext context,
  LocaleController locale,
) {
  final t = locale.t;
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: const Color(0xFF0B1426),
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      side: BorderSide(color: Color(0x3393C5FD)),
    ),
    builder: (ctx) {
      return SafeArea(
        top: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(18, 12, 18, 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 38,
                  height: 4,
                  margin: const EdgeInsets.only(bottom: 14),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.22),
                    borderRadius: BorderRadius.circular(999),
                  ),
                ),
              ),
              Row(
                children: [
                  const KoriPenguinMascot(
                    moodStep: 7,
                    size: 50,
                    seedKey: 'ChatbotMenuHeader',
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t('Chat with Kori', 'Chat with Kori'),
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          t(
                            'Kori siap membimbing arah karier, skill gap, & portofoliomu',
                            'Kori is ready to guide your career, gaps, & Skill Passport',
                          ),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.white.withValues(alpha: 0.7),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              DecoratedBox(
                decoration: BoxDecoration(
                  color: const Color(0xFF101D36),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
                ),
                child: Column(
                  children: [
                    for (int i = 0; i < kChatbotModes.length; i++) ...[
                      if (i > 0)
                        Divider(
                          height: 1,
                          indent: 52,
                          color: Colors.white.withValues(alpha: 0.08),
                        ),
                      Builder(
                        builder: (_) {
                          final m = kChatbotModes[i];
                          return InkWell(
                            borderRadius: BorderRadius.vertical(
                              top: i == 0 ? const Radius.circular(16) : Radius.zero,
                              bottom: i == kChatbotModes.length - 1
                                  ? const Radius.circular(16)
                                  : Radius.zero,
                            ),
                            onTap: () {
                              Navigator.pop(ctx);
                              context.push('/ai-mentor?mode=${m.code}');
                            },
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 11,
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 36,
                                    height: 36,
                                    decoration: BoxDecoration(
                                      gradient: const LinearGradient(
                                        begin: Alignment.topLeft,
                                        end: Alignment.bottomRight,
                                        colors: [Color(0x550640E5), Color(0x33101D36)],
                                      ),
                                      borderRadius: BorderRadius.circular(11),
                                      border: Border.all(
                                        color: AppColors.skyAccent.withValues(alpha: 0.34),
                                      ),
                                    ),
                                    child: Center(
                                      child: Icon(
                                        m.icon,
                                        size: 19,
                                        color: AppColors.skyAccent,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          t(m.titleId, m.titleEn),
                                          style: const TextStyle(
                                            fontSize: 13.5,
                                            fontWeight: FontWeight.w600,
                                            color: Colors.white,
                                          ),
                                        ),
                                        const SizedBox(height: 1),
                                        Text(
                                          t(m.descId, m.descEn),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 11.5,
                                            color: Colors.white.withValues(alpha: 0.65),
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Icon(
                                    Icons.chevron_right_rounded,
                                    size: 18,
                                    color: Colors.white.withValues(alpha: 0.45),
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 10),
              _KoriMenuTriviaBanner(t: t),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () {
                        Navigator.pop(ctx);
                        context.push('/mentoring');
                      },
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(0, 44),
                        foregroundColor: Colors.white,
                        backgroundColor: const Color(0xFF101D36),
                        side: BorderSide(color: Colors.white.withValues(alpha: 0.18)),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      icon: const Icon(Icons.people_outline_rounded, size: 17),
                      label: Text(t('Mentor Manusia', 'Human Mentor')),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: FilledButton.icon(
                      onPressed: () {
                        Navigator.pop(ctx);
                        context.push('/ai-mentor');
                      },
                      style: FilledButton.styleFrom(
                        minimumSize: const Size(0, 44),
                        backgroundColor: const Color(0xFF0640E5),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      icon: const Icon(Icons.chat_bubble_outline_rounded, size: 17),
                      label: Text(t('Chat Kori', 'Chat Kori')),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      );
    },
  );
}

class _KoriMenuTriviaBanner extends StatefulWidget {
  const _KoriMenuTriviaBanner({required this.t});

  final String Function(String id, String en) t;

  @override
  State<_KoriMenuTriviaBanner> createState() => _KoriMenuTriviaBannerState();
}

class _KoriMenuTriviaBannerState extends State<_KoriMenuTriviaBanner> {
  int _idx = 0;

  @override
  Widget build(BuildContext context) {
    final fact = kKoriFunFacts[_idx];
    return InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: () => setState(() => _idx = (_idx + 1) % kKoriFunFacts.length),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 10),
        decoration: BoxDecoration(
          color: const Color(0xFF09111F),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: Colors.white.withValues(alpha: 0.10)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${widget.t('Info Lucu Kori', 'Kori Fun Fact')} · ${widget.t(fact.tagId, fact.tagEn)}',
                  style: const TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w700,
                    color: AppColors.warmAmber,
                  ),
                ),
                Text(
                  widget.t('Ganti fakta →', 'Next fact →'),
                  style: const TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.skyAccent,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              widget.t(fact.textId, fact.textEn),
              style: TextStyle(
                fontSize: 11.5,
                height: 1.4,
                color: Colors.white.withValues(alpha: 0.78),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Compact floating Chatbot Menu trigger mounted cleanly in the student shell.
class ChatbotMenuButton extends StatelessWidget {
  const ChatbotMenuButton({super.key, required this.locale});

  final LocaleController locale;

  @override
  Widget build(BuildContext context) {
    final t = locale.t;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: () => showChatbotMenuSheet(context, locale),
        borderRadius: BorderRadius.circular(16),
        child: Ink(
          padding: const EdgeInsets.fromLTRB(8, 6, 14, 6),
          decoration: BoxDecoration(
            color: const Color(0xFF0640E5),
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: AppColors.skyAccent.withValues(alpha: 0.50),
              width: 1.1,
            ),
            boxShadow: [
              BoxShadow(
                color: const Color(0xFF0640E5).withValues(alpha: 0.42),
                blurRadius: 16,
                offset: const Offset(0, 6),
              ),
            ],
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const KoriPenguinMascot(
                moodStep: 1,
                size: 32,
                seedKey: 'KoriChatFab',
              ),
              const SizedBox(width: 8),
              Text(
                t('Chat with Kori', 'Chat with Kori'),
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -0.1,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
