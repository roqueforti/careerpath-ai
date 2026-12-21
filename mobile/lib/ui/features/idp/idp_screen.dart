import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/career_model.dart';
import '../../../data/models/idp_model.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class IdpScreen extends StatefulWidget {
  const IdpScreen({
    super.key,
    required this.repo,
    required this.locale,
  });

  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<IdpScreen> createState() => _IdpScreenState();
}

class _IdpScreenState extends State<IdpScreen> {
  DevelopmentPlanDetail? _idp;
  OccupationSummary? _targetCareer;
  List<LearningResourceItem> _resources = const [];
  List<CompetencyCatalogItem> _competencies = const [];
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
      final data = await widget.repo.fetchIdpWorkspace();
      if (mounted) {
        setState(() {
          _idp = data.idp;
          _targetCareer = data.targetCareer;
          _resources = data.learningResources;
          _competencies = data.competencies;
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _updateActivity(String activityId, String nextStatus) async {
    try {
      await widget.repo.updateActivityStatus(activityId, nextStatus);
      await _load();
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    }
  }

  Future<void> _openCreateIdpDialog() async {
    final t = widget.locale.t;
    if (_targetCareer == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(t('Tetapkan target karier di MAP terlebih dahulu.', 'Set a target career in MAP first.'))),
      );
      return;
    }

    final titleCtrl = TextEditingController(
      text: 'Rencana Pengembangan: ${_targetCareer!.title}',
    );
    final actCtrl = TextEditingController(
      text: 'Menyelesaikan proyek terukur & bukti kompetensi inti ${_targetCareer!.title}',
    );
    bool saving = false;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: EdgeInsets.fromLTRB(
                20,
                20,
                20,
                MediaQuery.of(ctx).viewInsets.bottom + 24,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    t('Buat Rencana IDP Baru', 'Create New IDP'),
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: titleCtrl,
                    decoration: InputDecoration(labelText: t('Judul Rencana IDP', 'IDP Title')),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: actCtrl,
                    decoration: InputDecoration(labelText: t('Aktivitas Awal', 'First Activity')),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: saving
                          ? null
                          : () async {
                              setModalState(() => saving = true);
                              try {
                                final endDate = DateTime.now()
                                    .add(const Duration(days: 90))
                                    .toIso8601String()
                                    .split('T')
                                    .first;
                                await widget.repo.createDevelopmentPlan(
                                  targetCareerId: _targetCareer!.id,
                                  title: titleCtrl.text.trim(),
                                  rationale: 'Disusun terstruktur untuk menutup celah kompetensi ${_targetCareer!.title}.',
                                  targetEndDate: endDate,
                                  activities: [
                                    {
                                      'title': actCtrl.text.trim(),
                                      'description': 'Eksekusi latihan dan unggah bukti ke Skill Passport.',
                                      'priority': 'HIGH',
                                      'targetDate': endDate,
                                      'successIndicators': 'Artefak terverifikasi',
                                    },
                                  ],
                                );
                                if (ctx.mounted) Navigator.pop(ctx);
                                _load();
                              } catch (e) {
                                setModalState(() => saving = false);
                                if (mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text(e.toString())),
                                  );
                                }
                              }
                            },
                      child: Text(t('Aktifkan IDP', 'Create & Activate IDP')),
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  Future<void> _openAddActivityDialog(String planId) async {
    final t = widget.locale.t;
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    String? compId = _competencies.isNotEmpty ? _competencies.first.id : null;
    bool saving = false;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            return Padding(
              padding: EdgeInsets.fromLTRB(
                20,
                20,
                20,
                MediaQuery.of(ctx).viewInsets.bottom + 24,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    t('Tambah Aktivitas IDP', 'Add IDP Activity'),
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: titleCtrl,
                    decoration: InputDecoration(labelText: t('Judul Aktivitas', 'Activity Title')),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: descCtrl,
                    maxLines: 2,
                    decoration: InputDecoration(labelText: t('Deskripsi', 'Description')),
                  ),
                  if (_competencies.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    DropdownButtonFormField<String>(
                      initialValue: compId,
                      decoration: InputDecoration(labelText: t('Kompetensi Terkait', 'Competency')),
                      items: _competencies
                          .take(20)
                          .map((c) => DropdownMenuItem(value: c.id, child: Text(c.name, overflow: TextOverflow.ellipsis)))
                          .toList(),
                      onChanged: (v) => setModalState(() => compId = v),
                    ),
                  ],
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: saving
                          ? null
                          : () async {
                              if (titleCtrl.text.trim().isEmpty || descCtrl.text.trim().isEmpty) return;
                              setModalState(() => saving = true);
                              try {
                                final due = DateTime.now()
                                    .add(const Duration(days: 30))
                                    .toIso8601String()
                                    .split('T')
                                    .first;
                                await widget.repo.addActivityToIdp(
                                  planId: planId,
                                  title: titleCtrl.text.trim(),
                                  description: descCtrl.text.trim(),
                                  priority: 'MEDIUM',
                                  targetDate: due,
                                  competencyId: compId,
                                );
                                if (ctx.mounted) Navigator.pop(ctx);
                                _load();
                              } catch (e) {
                                setModalState(() => saving = false);
                                if (mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text(e.toString())),
                                  );
                                }
                              }
                            },
                      child: Text(t('Simpan Aktivitas', 'Save Activity')),
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final idp = _idp;

    return RefreshIndicator(
      onRefresh: _load,
      child: _loading
          ? KoriLoadingView(
              moodStep: 4,
              message: t('Kori sedang membuka rencana IDP-mu…', 'Kori is loading your IDP plan…'),
            )
          : _error != null
              ? ListView(
                  padding: const EdgeInsets.all(20),
                  children: [ErrorBanner(message: _error!, onRetry: _load)],
                )
              : idp == null
                  ? ListView(
                      children: [
                        EmptyStateView(
                          icon: Icons.timeline_rounded,
                          title: t('Belum Ada Rencana IDP Aktif', 'No Active IDP'),
                          description: _targetCareer != null
                              ? '${t('Target karier', 'Target career')}: ${_targetCareer!.title}. ${t('Buat rencana pengembangan terstruktur sekarang.', 'Create your structured IDP now.')}'
                              : t(
                                  'Tetapkan target karier di modul MAP terlebih dahulu untuk menyusun IDP.',
                                  'Select a target career in MAP first to create an IDP.',
                                ),
                          actionLabel: t('Buat IDP Sekarang', 'Create IDP'),
                          onAction: _openCreateIdpDialog,
                        ),
                      ],
                    )
                  : ListView(
                      padding: const EdgeInsets.all(16),
                      children: [
                        KoriCompanionStrip(
                          badge: 'Kori · DEVELOP',
                          moodStep: 4,
                          message: t(
                            'Centang aktivitas yang sudah selesai untuk meningkatkan skor kematangan kariermu.',
                            'Check off completed milestones to boost your career maturity score.',
                          ),
                        ),
                        const SizedBox(height: 12),
                        MidnightGlassCard(
                          showAccentBar: true,
                          padding: const EdgeInsets.all(18),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Expanded(
                                      child: Text(
                                        idp.title,
                                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                                      ),
                                    ),
                                    Text(
                                      '${idp.progressPercentage}%',
                                      style: const TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.skyAccent,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  '${t('Target', 'Target')}: ${idp.targetCareerTitle} · ${idp.targetEndDate}',
                                  style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                                ),
                                const SizedBox(height: 10),
                                LinearProgressIndicator(
                                  value: idp.progressPercentage / 100.0,
                                  backgroundColor: AppColors.cobaltSoft,
                                  color: AppColors.skyAccent,
                                  minHeight: 8,
                                  borderRadius: BorderRadius.circular(999),
                                ),
                              ],
                            ),
                          ),
                        const SizedBox(height: 16),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(
                              t('Aktivitas Pengembangan', 'Development Activities'),
                              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                            ),
                            TextButton.icon(
                              onPressed: () => _openAddActivityDialog(idp.id),
                              icon: const Icon(Icons.add_rounded, size: 18),
                              label: Text(t('Tambah', 'Add')),
                            ),
                          ],
                        ),
                        ...idp.activities.map((act) {
                          final done = act.status == 'COMPLETED';
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: Card(
                              child: ListTile(
                                leading: Checkbox(
                                  value: done,
                                  onChanged: (checked) {
                                    _updateActivity(
                                      act.id,
                                      checked == true ? 'COMPLETED' : 'IN_PROGRESS',
                                    );
                                  },
                                ),
                                title: Text(
                                  act.title,
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600,
                                    decoration: done ? TextDecoration.lineThrough : null,
                                  ),
                                ),
                                subtitle: Text(
                                  '${act.status} · ${act.targetDate}${act.competencyName != null ? ' · ${act.competencyName}' : ''}',
                                  style: const TextStyle(fontSize: 12),
                                ),
                              ),
                            ),
                          );
                        }),
                        if (idp.mentorFeedback.isNotEmpty) ...[
                          const SizedBox(height: 12),
                          Text(
                            t('Umpan Balik Pembimbing', 'Mentor Feedback'),
                            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 8),
                          ...idp.mentorFeedback.map(
                            (fb) => Card(
                              child: ListTile(
                                leading: const Icon(Icons.rate_review_outlined, color: AppColors.skyAccent),
                                title: Text(fb.mentorName, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                                subtitle: Text(fb.feedbackText, style: const TextStyle(fontSize: 12.5)),
                              ),
                            ),
                          ),
                        ],
                        if (_resources.isNotEmpty) ...[
                          const SizedBox(height: 14),
                          Text(
                            t('Sumber Belajar Disarankan', 'Learning Resources'),
                            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 8),
                          ..._resources.take(4).map(
                            (lr) => Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: Card(
                                child: ListTile(
                                  title: Text(lr.title, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
                                  subtitle: Text('${lr.provider} · ${lr.competencyName}'),
                                  trailing: const Icon(Icons.open_in_new_rounded, size: 18),
                                  onTap: () {
                                    final uri = Uri.tryParse(lr.url);
                                    if (uri != null) {
                                      launchUrl(uri, mode: LaunchMode.externalApplication);
                                    }
                                  },
                                ),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
    );
  }
}
