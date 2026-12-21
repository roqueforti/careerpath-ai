import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';
import 'package:fluentui_system_icons/fluentui_system_icons.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/dashboard_model.dart';
import '../../../data/models/user_model.dart';
import '../../../data/repositories/career_workspace_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';
import '../../core/widgets/chatbot_menu_sheet.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({
    super.key,
    required this.workspaceRepo,
    required this.locale,
    required this.onSwitchTab,
  });

  final CareerWorkspaceRepository workspaceRepo;
  final LocaleController locale;
  final void Function(int branchIndex) onSwitchTab;

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  StudentDashboardData? _data;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final d = await widget.workspaceRepo.fetchDashboard();
      if (mounted) setState(() => _data = d);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } catch (_) {
      if (mounted) setState(() => _error = 'Gagal memuat dashboard karier.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _openNotificationsSheet(List<NotificationItem> initial) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => _NotificationsSheet(
        workspaceRepo: widget.workspaceRepo,
        locale: widget.locale,
        initial: initial,
        onUpdated: _load,
      ),
    );
  }

  void _navigateRecommendation(String href) {
    if (href.startsWith('/assessments')) {
      context.push('/assessments');
    } else if (href.startsWith('/career-map')) {
      context.push('/career-map');
    } else if (href.startsWith('/development-plans')) {
      widget.onSwitchTab(2);
    } else if (href.startsWith('/portfolio')) {
      widget.onSwitchTab(2);
    } else if (href.startsWith('/opportunities')) {
      widget.onSwitchTab(3);
    } else if (href.startsWith('/ai-mentor')) {
      context.push('/ai-mentor');
    } else {
      widget.onSwitchTab(4);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.locale,
      builder: (context, _) {
        final t = widget.locale.t;
        final d = _data;
        final unreadCount = d?.recentNotifications.where((n) => !n.isRead).length ?? 0;

        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          extendBodyBehindAppBar: true,
          appBar: AppBar(
            backgroundColor: Colors.transparent,
            elevation: 0,
            title: const CareerPathBrandMark(dark: true, size: 30),
            actions: [
              LanguageTogglePill(locale: widget.locale, dark: true),
              IconButton(
                onPressed: () => showChatbotMenuSheet(context, widget.locale),
                icon: const Icon(Icons.chat_bubble_outline_rounded, color: AppColors.warmAmber),
                tooltip: t('Chat with Kori', 'Chat with Kori'),
              ),
              IconButton(
                onPressed: () => _openNotificationsSheet(d?.recentNotifications ?? const []),
                icon: Badge(
                  isLabelVisible: unreadCount > 0,
                  label: Text('$unreadCount'),
                  child: const Icon(Icons.notifications_none_rounded, color: Colors.white),
                ),
                tooltip: t('Notifikasi', 'Notifications'),
              ),
              const SizedBox(width: 8),
            ],
          ),
          body: _loading && d == null
              ? AtmosphericBackdrop(
                  imageAsset: 'assets/images/hero-careerpath-bg.jpg',
                  imageOpacity: 0.45,
                  child: KoriLoadingView(
                    moodStep: 3,
                    message: t(
                      'Kori sedang memuat ringkasan kariermu…',
                      'Kori is loading your career summary…',
                    ),
                    submessage: t(
                      'Mengambil progres asesmen, IDP, dan Skill Passport terbaru.',
                      'Syncing assessments, IDP milestones, and Skill Passport.',
                    ),
                  ),
                )
              : _error != null && d == null
                  ? Padding(
                      padding: const EdgeInsets.all(20),
                      child: ErrorBanner(message: _error!, onRetry: _load),
                    )
                  : Stack(
                      children: [
                        // Ambient top editorial hero backdrop behind Welcome & Maturity Hero Card
                        Positioned(
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 360,
                          child: IgnorePointer(
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                Opacity(
                                  opacity: 0.45,
                                  child: Image.asset(
                                    'assets/images/hero-careerpath-bg.jpg',
                                    fit: BoxFit.cover,
                                  ),
                                ),
                                DecoratedBox(
                                  decoration: BoxDecoration(
                                    gradient: LinearGradient(
                                      begin: Alignment.topCenter,
                                      end: Alignment.bottomCenter,
                                      colors: [
                                        AppColors.midnightCanvas.withValues(alpha: 0.72),
                                        AppColors.midnightCanvas.withValues(alpha: 0.35),
                                        AppColors.midnightCanvas,
                                      ],
                                      stops: const [0.0, 0.5, 1.0],
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                        SafeArea(
                          bottom: false,
                          child: RefreshIndicator(
                            onRefresh: _load,
                            child: ListView(
                              padding: const EdgeInsets.fromLTRB(16, 10, 16, 28),
                              children: [
                                if (d != null) ...[
                                  // 1. Welcome Header
                                  Row(
                                    children: [
                                      CircleAvatar(
                                        radius: 24,
                                        backgroundColor: const Color(0xFF0640E5),
                                        child: Text(
                                          d.studentName.isNotEmpty
                                              ? d.studentName[0].toUpperCase()
                                              : 'C',
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontSize: 18,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              '${t('Halo', 'Hello')}, ${d.studentName}',
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: const TextStyle(
                                                fontSize: 19,
                                                fontWeight: FontWeight.w700,
                                                color: Colors.white,
                                              ),
                                            ),
                                            const SizedBox(height: 2),
                                            Text(
                                              '${d.educationLevel} · ${t('Tahap', 'Stage')} ${d.careerStage}',
                                              style: TextStyle(
                                                fontSize: 12,
                                                color: Colors.white.withValues(alpha: 0.78),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      MaturityBadge(maturity: d.careerMaturity),
                                    ],
                                  ),
                                  const SizedBox(height: 16),

                                  KoriCompanionStrip(
                                    badge: 'Kori · ${d.careerStage}',
                                    moodStep: d.careerMaturity == 'READY' ? 6 : 3,
                                    message: d.assessmentCompleted
                                        ? t(
                                            'Bagus! Asesmenmu sudah tercatat. Pantau progres IDP dan lengkapi bukti di Skill Passport.',
                                            'Nice! Your assessment is recorded. Keep pushing IDP tasks and Skill Passport proofs.',
                                          )
                                        : t(
                                            'Yuk mulai dengan asesmen minat RIASEC agar Kori bisa merekomendasikan profesi yang cocok untukmu.',
                                            'Start with the RIASEC assessment so Kori can match roles tailored to you.',
                                          ),
                                    actionLabel: d.assessmentCompleted
                                        ? t('Buka IDP', 'Open IDP')
                                        : t('Mulai Tes', 'Assess'),
                                    onAction: () => d.assessmentCompleted
                                        ? widget.onSwitchTab(2)
                                        : context.push('/assessments'),
                                  ),
                                  const SizedBox(height: 16),

                                  // 2. Luminous Frosted Maturity Hero Card
                                  MidnightGlassCard(
                                    showAccentBar: true,
                                    padding: const EdgeInsets.all(20),
                                    child: Column(
                                      children: [
                                        Row(
                                          children: [
                                            Expanded(
                                              child: Column(
                                                crossAxisAlignment: CrossAxisAlignment.start,
                                                children: [
                                                  Text(
                                                    t('Kematangan Karier (L1–L4)', 'Career Maturity (L1–L4)'),
                                                    style: const TextStyle(
                                                      fontSize: 11.5,
                                                      fontWeight: FontWeight.w700,
                                                      letterSpacing: 0.4,
                                                      color: AppColors.skyAccent,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 6),
                                                  Text(
                                                    d.targetCareerTitle ??
                                                        t(
                                                          'Belum menetapkan target karier',
                                                          'No target career selected yet',
                                                        ),
                                                    style: const TextStyle(
                                                      fontSize: 17.5,
                                                      fontWeight: FontWeight.w700,
                                                      color: Colors.white,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 6),
                                                  if (d.hollandSummary != null)
                                                    Text(
                                                      'RIASEC: ${d.hollandSummary}',
                                                      style: const TextStyle(
                                                        fontSize: 12,
                                                        color: AppColors.warmAmber,
                                                        fontWeight: FontWeight.w600,
                                                      ),
                                                    ),
                                                ],
                                              ),
                                            ),
                                            const SizedBox(width: 12),
                                            MaturityRingGauge(
                                              score: d.careerMaturityScore,
                                              levelCode: d.maturityLevelCode,
                                              size: 92,
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 16),
                                        Row(
                                          children: [
                                            _BreakdownChip(
                                              label: t('Asesmen', 'Assess'),
                                              pts: '+${d.maturityBreakdown.assessmentPoints}',
                                            ),
                                            const SizedBox(width: 6),
                                            _BreakdownChip(
                                              label: 'Target',
                                              pts: '+${d.maturityBreakdown.targetCareerPoints}',
                                            ),
                                            const SizedBox(width: 6),
                                            _BreakdownChip(
                                              label: 'IDP',
                                              pts: '+${d.maturityBreakdown.idpPoints}',
                                            ),
                                            const SizedBox(width: 6),
                                            _BreakdownChip(
                                              label: t('Bukti', 'Proof'),
                                              pts: '+${d.maturityBreakdown.evidencePoints}',
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  ),
                            const SizedBox(height: 16),

                            // 3. Career Journey Stages
                            Card(
                              child: Padding(
                                padding: const EdgeInsets.all(14),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      t('Perjalanan Tahap Karier', 'Career Stage Journey'),
                                      style: const TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.inkPrimary,
                                      ),
                                    ),
                                    const SizedBox(height: 10),
                                    Row(
                                      children: ['EXPLORE', 'PLAN', 'DEVELOP', 'TRANSITION']
                                          .map((st) {
                                        final active = d.careerStage == st;
                                        return Expanded(
                                          child: Container(
                                            margin: const EdgeInsets.symmetric(horizontal: 2),
                                            padding: const EdgeInsets.symmetric(vertical: 7),
                                            decoration: BoxDecoration(
                                              color: active
                                                  ? AppColors.royalCobalt
                                                  : Colors.white.withValues(alpha: 0.07),
                                              borderRadius: BorderRadius.circular(10),
                                              border: Border.all(
                                                color: active
                                                    ? AppColors.skyAccent.withValues(alpha: 0.6)
                                                    : Colors.white.withValues(alpha: 0.1),
                                              ),
                                            ),
                                            alignment: Alignment.center,
                                            child: Text(
                                              st,
                                              style: TextStyle(
                                                fontSize: 9.5,
                                                fontWeight: FontWeight.w700,
                                                color: active ? Colors.white : AppColors.inkMuted,
                                              ),
                                            ),
                                          ),
                                        );
                                      }).toList(),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),

                            // 4. Progress Overview Grid
                            GridView.count(
                              crossAxisCount: 2,
                              shrinkWrap: true,
                              physics: const NeverScrollableScrollPhysics(),
                              crossAxisSpacing: 10,
                              mainAxisSpacing: 10,
                              childAspectRatio: 1.65,
                              children: [
                                _MetricTile(
                                  title: t('Profil Karier', 'Profile'),
                                  value: '${d.profileCompletion}%',
                                  subtitle: t('Kelengkapan data', 'Completion'),
                                  icon: FluentIcons.person_available_24_filled,
                                ),
                                _MetricTile(
                                  title: t('Asesmen Selesai', 'Assessments'),
                                  value: '${d.assessmentCount}',
                                  subtitle: d.assessmentCompleted
                                      ? t('Terdata', 'Recorded')
                                      : t('Belum mulai', 'Not started'),
                                  icon: FluentIcons.clipboard_24_filled,
                                ),
                                _MetricTile(
                                  title: 'IDP Progress',
                                  value: '${d.activeIdp?.progressPercentage ?? 0}%',
                                  subtitle: d.activeIdp != null
                                      ? '${d.activeIdp!.completedCount}/${d.activeIdp!.activityCount} ${t('aksi', 'tasks')}'
                                      : t('Belum ada IDP', 'No active IDP'),
                                  icon: FluentIcons.timeline_24_filled,
                                ),
                                _MetricTile(
                                  title: 'Skill Passport',
                                  value: '${d.mentorValidatedCount}',
                                  subtitle: '${d.evidenceFilesCount} ${t('bukti karya', 'proofs')}',
                                  icon: FluentIcons.checkmark_starburst_24_filled,
                                ),
                              ],
                            ),
                            const SizedBox(height: 20),

                            // 5. Recommended Next Activities
                            Text(
                              t('Langkah Disarankan Untukmu', 'Recommended Next Steps'),
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                                color: AppColors.inkPrimary,
                              ),
                            ),
                            const SizedBox(height: 10),
                            if (d.recommendedActivities.isEmpty)
                              Card(
                                child: Padding(
                                  padding: const EdgeInsets.all(16),
                                  child: Text(
                                    t(
                                      'Semua komponen kesiapan dasar sudah lengkap! Lanjutkan melamar peluang di tab Match.',
                                      'All baseline steps are complete! Explore matched opportunities in Match.',
                                    ),
                                    style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                                  ),
                                ),
                              )
                            else
                              ...d.recommendedActivities.take(3).map(
                                (rec) => Padding(
                                  padding: const EdgeInsets.only(bottom: 10),
                                  child: Card(
                                    child: InkWell(
                                      borderRadius: BorderRadius.circular(18),
                                      onTap: () => _navigateRecommendation(rec.href),
                                      child: Padding(
                                        padding: const EdgeInsets.all(14),
                                        child: Row(
                                          children: [
                                            Container(
                                              padding: const EdgeInsets.symmetric(
                                                horizontal: 8,
                                                vertical: 4,
                                              ),
                                              decoration: BoxDecoration(
                                                color: AppColors.cobaltSoft,
                                                borderRadius: BorderRadius.circular(8),
                                              ),
                                              child: Text(
                                                rec.pillar,
                                                style: const TextStyle(
                                                  fontSize: 10,
                                                  fontWeight: FontWeight.w700,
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
                                                    rec.title,
                                                    style: const TextStyle(
                                                      fontSize: 14,
                                                      fontWeight: FontWeight.w600,
                                                      color: AppColors.inkPrimary,
                                                    ),
                                                  ),
                                                  const SizedBox(height: 2),
                                                  Text(
                                                    rec.description,
                                                    maxLines: 2,
                                                    overflow: TextOverflow.ellipsis,
                                                    style: const TextStyle(
                                                      fontSize: 12,
                                                      color: AppColors.inkSecondary,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                            const Icon(
                                              Icons.chevron_right_rounded,
                                              color: AppColors.inkMuted,
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            const SizedBox(height: 16),

                            // 6. Quick Access Grid (ASSESS, MAP, DEVELOP, PROVE, MATCH, AI Mentor)
                            Text(
                              t('Akses Cepat Modul', 'Module Shortcuts'),
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                                color: AppColors.inkPrimary,
                              ),
                            ),
                            const SizedBox(height: 10),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: [
                                _QuickChip(
                                  icon: FluentIcons.target_arrow_24_filled,
                                  label: 'ASSESS',
                                  onTap: () => context.push('/assessments'),
                                ),
                                _QuickChip(
                                  icon: FluentIcons.map_24_filled,
                                  label: 'MAP',
                                  onTap: () => context.push('/career-map'),
                                ),
                                _QuickChip(
                                  icon: FluentIcons.hat_graduation_24_filled,
                                  label: 'DEVELOP',
                                  onTap: () => widget.onSwitchTab(2),
                                ),
                                _QuickChip(
                                  icon: FluentIcons.certificate_24_filled,
                                  label: 'PROVE',
                                  onTap: () => widget.onSwitchTab(2),
                                ),
                                _QuickChip(
                                  icon: FluentIcons.briefcase_24_filled,
                                  label: 'MATCH',
                                  onTap: () => widget.onSwitchTab(3),
                                ),
                                _QuickChip(
                                  icon: FluentIcons.chat_bubbles_question_24_filled,
                                  label: t('Tanya Kori', 'Chat Kori'),
                                  onTap: () => context.push('/ai-mentor'),
                                ),
                                _QuickChip(
                                  icon: FluentIcons.people_24_filled,
                                  label: t('Pembimbing', 'Mentoring'),
                                  onTap: () => context.push('/mentoring'),
                                ),
                              ],
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                ],
              ),
        );
      },
    );
  }
}

class _BreakdownChip extends StatelessWidget {
  const _BreakdownChip({required this.label, required this.pts});

  final String label;
  final String pts;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 6),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.white.withValues(alpha: 0.18)),
        ),
        child: Column(
          children: [
            Text(
              pts,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: AppColors.warmAmber,
              ),
            ),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 10,
                color: Colors.white.withValues(alpha: 0.8),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MetricTile extends StatelessWidget {
  const _MetricTile({
    required this.title,
    required this.value,
    required this.subtitle,
    required this.icon,
  });

  final String title;
  final String value;
  final String subtitle;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xEE132447), Color(0xF40C162B)],
        ),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.skyAccent.withValues(alpha: 0.22)),
      ),
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  title,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.inkSecondary,
                  ),
                ),
              ),
              const SizedBox(width: 6),
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(
                  color: AppColors.royalCobalt.withValues(alpha: 0.24),
                  borderRadius: BorderRadius.circular(9),
                  border: Border.all(color: AppColors.skyAccent.withValues(alpha: 0.28)),
                ),
                child: Center(
                  child: Icon(
                    icon,
                    size: 16,
                    color: AppColors.warmAmber,
                  ),
                ),
              ),
            ],
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w700,
              color: AppColors.inkPrimary,
            ),
          ),
          Text(
            subtitle,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
          ),
        ],
      ),
    );
  }
}

class _QuickChip extends StatelessWidget {
  const _QuickChip({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ActionChip(
      avatar: Icon(
        icon,
        size: 16,
        color: AppColors.skyAccent,
      ),
      label: Text(label),
      onPressed: onTap,
      backgroundColor: const Color(0xD90B1426),
      side: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
      labelStyle: const TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: AppColors.inkPrimary,
      ),
    );
  }
}

class _NotificationsSheet extends StatefulWidget {
  const _NotificationsSheet({
    required this.workspaceRepo,
    required this.locale,
    required this.initial,
    required this.onUpdated,
  });

  final CareerWorkspaceRepository workspaceRepo;
  final LocaleController locale;
  final List<NotificationItem> initial;
  final VoidCallback onUpdated;

  @override
  State<_NotificationsSheet> createState() => _NotificationsSheetState();
}

class _NotificationsSheetState extends State<_NotificationsSheet> {
  late List<NotificationItem> _items;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _items = widget.initial;
    _refresh();
  }

  Future<void> _refresh() async {
    try {
      final latest = await widget.workspaceRepo.fetchNotifications();
      if (mounted) setState(() => _items = latest);
    } catch (_) {
      // Keep initial list
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    return DraggableScrollableSheet(
      initialChildSize: 0.6,
      maxChildSize: 0.9,
      minChildSize: 0.35,
      expand: false,
      builder: (context, scrollCtrl) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    t('Notifikasi', 'Notifications'),
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                  ),
                  TextButton(
                    onPressed: () async {
                      await widget.workspaceRepo.markNotificationRead(markAll: true);
                      setState(() {
                        _items = _items.map((e) => e.copyWith(isRead: true)).toList();
                      });
                      widget.onUpdated();
                    },
                    child: Text(t('Tandai Semua Dibaca', 'Mark All Read')),
                  ),
                ],
              ),
              const Divider(),
              if (_loading && _items.isEmpty)
                const Expanded(child: Center(child: CircularProgressIndicator()))
              else if (_items.isEmpty)
                Expanded(
                  child: EmptyStateView(
                    icon: Icons.notifications_off_outlined,
                    title: t('Belum ada notifikasi', 'No notifications'),
                    description: t(
                      'Aktivitas asesmen, IDP, dan balasan mentor akan muncul di sini.',
                      'Assessment, IDP, and mentor updates will appear here.',
                    ),
                  ),
                )
              else
                Expanded(
                  child: ListView.separated(
                    controller: scrollCtrl,
                    itemCount: _items.length,
                    separatorBuilder: (_, _) => const Divider(),
                    itemBuilder: (context, idx) {
                      final n = _items[idx];
                      return ListTile(
                        contentPadding: EdgeInsets.zero,
                        leading: Icon(
                          n.isRead ? Icons.notifications_none_rounded : Icons.notifications_active_rounded,
                          color: n.isRead ? AppColors.inkMuted : AppColors.skyAccent,
                        ),
                        title: Text(
                          n.title,
                          style: TextStyle(
                            fontSize: 13.5,
                            fontWeight: n.isRead ? FontWeight.w500 : FontWeight.w700,
                          ),
                        ),
                        subtitle: Text(n.message, style: const TextStyle(fontSize: 12)),
                        onTap: () async {
                          if (!n.isRead) {
                            await widget.workspaceRepo.markNotificationRead(notificationId: n.id);
                            setState(() {
                              _items[idx] = n.copyWith(isRead: true);
                            });
                            widget.onUpdated();
                          }
                        },
                      );
                    },
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}
