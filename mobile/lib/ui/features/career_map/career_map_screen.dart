import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/career_model.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class CareerMapScreen extends StatefulWidget {
  const CareerMapScreen({
    super.key,
    required this.repo,
    required this.locale,
    this.embedded = false,
  });

  final ModulesRepository repo;
  final LocaleController locale;
  final bool embedded;

  @override
  State<CareerMapScreen> createState() => _CareerMapScreenState();
}

class _CareerMapScreenState extends State<CareerMapScreen> {
  List<CareerRecommendationItem> _items = const [];
  bool _loading = true;
  bool _refreshing = false;
  bool _savedOnly = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({bool recompute = false}) async {
    setState(() {
      if (recompute) {
        _refreshing = true;
      } else {
        _loading = true;
      }
      _error = null;
    });
    try {
      final list = await widget.repo.fetchCareerRecommendations(refresh: recompute);
      if (mounted) setState(() => _items = list);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) {
        setState(() {
          _loading = false;
          _refreshing = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final visible = _savedOnly ? _items.where((e) => e.isSaved).toList() : _items;

    final content = Column(
      children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 10, 16, 4),
            child: Row(
              children: [
                FilterChip(
                  label: Text(t('Semua Profesi', 'All Roles')),
                  selected: !_savedOnly,
                  onSelected: (_) => setState(() => _savedOnly = false),
                ),
                const SizedBox(width: 8),
                FilterChip(
                  label: Text(t('Disimpan', 'Saved')),
                  selected: _savedOnly,
                  onSelected: (_) => setState(() => _savedOnly = true),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
            child: KoriCompanionStrip(
              badge: 'Kori · MAP',
              moodStep: 3,
              message: t(
                'Ketuk salah satu profesi di bawah untuk meninjau kecocokan O*NET & memilih target kariermu.',
                'Tap any role below to inspect O*NET fit and set your target career.',
              ),
            ),
          ),
          Expanded(
            child: _loading
                ? KoriLoadingView(
                    moodStep: 3,
                    message: t('Kori sedang memetakan rekomendasi profesi…', 'Kori is mapping career matches…'),
                  )
                : _error != null
                    ? Padding(
                        padding: const EdgeInsets.all(20),
                        child: ErrorBanner(message: _error!, onRetry: () => _load()),
                      )
                    : visible.isEmpty
                        ? EmptyStateView(
                            icon: Icons.explore_off_outlined,
                            title: t('Belum ada rekomendasi karier', 'No recommendations yet'),
                            description: t(
                              'Selesaikan asesmen minat RIASEC atau tekan tombol hitung ulang di pojok kanan atas.',
                              'Finish your RIASEC assessment or tap recalculate.',
                            ),
                            actionLabel: t('Buka Asesmen', 'Open Assessments'),
                            onAction: () => context.push('/assessments'),
                          )
                        : RefreshIndicator(
                            onRefresh: () => _load(recompute: true),
                            child: ListView.separated(
                              padding: const EdgeInsets.all(16),
                              itemCount: visible.length,
                              separatorBuilder: (_, _) => const SizedBox(height: 12),
                              itemBuilder: (context, idx) {
                                final c = visible[idx];
                                return Card(
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(18),
                                    onTap: () async {
                                      await context.push('/career-map/${c.slug}', extra: c);
                                      _load();
                                    },
                                    child: Padding(
                                      padding: const EdgeInsets.all(16),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Container(
                                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                                decoration: BoxDecoration(
                                                  color: c.isTarget
                                                      ? AppColors.emeraldBg
                                                      : AppColors.cobaltSoft,
                                                  borderRadius: BorderRadius.circular(999),
                                                ),
                                                child: Text(
                                                  c.isTarget
                                                      ? t('Target Utama', 'Primary Target')
                                                      : '${c.matchScore}% ${t('Cocok', 'Fit')}',
                                                  style: TextStyle(
                                                    fontSize: 11,
                                                    fontWeight: FontWeight.w700,
                                                    color: c.isTarget
                                                        ? AppColors.emeraldValid
                                                        : AppColors.skyAccent,
                                                  ),
                                                ),
                                              ),
                                              const SizedBox(width: 8),
                                              Text(
                                                '${c.hollandCode}${c.onetCode != null ? ' · ${c.onetCode}' : ''}',
                                                style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
                                              ),
                                              const Spacer(),
                                              IconButton(
                                                onPressed: () async {
                                                  await widget.repo.toggleSavedCareer(c.occupationId);
                                                  _load();
                                                },
                                                icon: Icon(
                                                  c.isSaved
                                                      ? Icons.bookmark_rounded
                                                      : Icons.bookmark_border_rounded,
                                                  color: c.isSaved
                                                      ? AppColors.skyAccent
                                                      : AppColors.inkMuted,
                                                ),
                                              ),
                                            ],
                                          ),
                                          Text(
                                            c.title,
                                            style: const TextStyle(
                                              fontSize: 16,
                                              fontWeight: FontWeight.w700,
                                            ),
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            c.explanation.isNotEmpty ? c.explanation : c.description,
                                            maxLines: 2,
                                            overflow: TextOverflow.ellipsis,
                                            style: const TextStyle(fontSize: 12.5, color: AppColors.inkSecondary),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
          ),
        ],
      );

    return Scaffold(
      backgroundColor: widget.embedded ? Colors.transparent : null,
      appBar: AppBar(
        backgroundColor: widget.embedded ? Colors.transparent : null,
        title: Text('MAP · ${t('Peta Karier', 'Career Map')}'),
        actions: [
          IconButton(
            onPressed: _refreshing ? null : () => _load(recompute: true),
            icon: _refreshing
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.auto_awesome_motion_outlined),
            tooltip: t('Hitung Ulang Rekomendasi', 'Recalculate Fit'),
          ),
        ],
      ),
      body: widget.embedded
          ? content
          : AtmosphericBackdrop(
              imageAsset: 'assets/images/stage-workbench-bg.jpg',
              imageOpacity: 0.34,
              motif: KutubMotif.isobars,
              child: content,
            ),
    );
  }
}

class CareerDetailScreen extends StatefulWidget {
  const CareerDetailScreen({
    super.key,
    required this.slug,
    this.recommendation,
    required this.repo,
    required this.locale,
  });

  final String slug;
  final CareerRecommendationItem? recommendation;
  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<CareerDetailScreen> createState() => _CareerDetailScreenState();
}

class _CareerDetailScreenState extends State<CareerDetailScreen> {
  OccupationDetail? _detail;
  bool _loading = true;
  bool _savingTarget = false;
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
      final d = await widget.repo.fetchOccupationDetail(widget.slug);
      if (mounted) setState(() => _detail = d);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _setTarget(String occupationId) async {
    setState(() => _savingTarget = true);
    try {
      await widget.repo.setPrimaryTargetCareer(occupationId);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              widget.locale.t('Target karier utama berhasil ditetapkan.', 'Primary career target saved.'),
            ),
          ),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _savingTarget = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final d = _detail;
    final rec = widget.recommendation;

    return Scaffold(
      appBar: AppBar(title: Text(d?.title ?? t('Detail Profesi', 'Career Detail'))),
      body: _loading
          ? KoriLoadingView(
              moodStep: 3,
              message: t('Kori sedang mengambil detail okupasi…', 'Kori is loading role details…'),
            )
          : _error != null || d == null
              ? Padding(
                  padding: const EdgeInsets.all(20),
                  child: ErrorBanner(message: _error ?? 'Data okupasi tidak ditemukan.', onRetry: _load),
                )
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              d.title,
                              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'RIASEC: ${d.hollandCode}${d.onetCode != null ? ' · O*NET ${d.onetCode}' : ''}${d.kbjiCode != null ? ' · KBJI ${d.kbjiCode}' : ''}',
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                                color: AppColors.skyAccent,
                              ),
                            ),
                            const SizedBox(height: 10),
                            Text(d.description, style: const TextStyle(fontSize: 13.5, height: 1.5)),
                            if (rec?.breakdown != null) ...[
                              const Divider(height: 22),
                              Text(
                                '${t('Skor Kecocokan', 'Fit Breakdown')}: ${rec!.matchScore}%',
                                style: const TextStyle(fontWeight: FontWeight.w700),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                'RIASEC ${rec.breakdown!.riasecSimilarity.round()}% · Skill ${rec.breakdown!.skillCoverage.round()}% · Akademik ${rec.breakdown!.academicAlignment.round()}% · Pengalaman ${rec.breakdown!.experienceAlignment.round()}%',
                                style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(t('Jalur Studi Relevan', 'Relevant Study Pathways'), style: const TextStyle(fontWeight: FontWeight.w700)),
                            const SizedBox(height: 6),
                            Text(d.educationPaths, style: const TextStyle(fontSize: 13, height: 1.45)),
                            const SizedBox(height: 12),
                            Text(t('Kompetensi Dipersyaratkan', 'Required Competencies'), style: const TextStyle(fontWeight: FontWeight.w700)),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 6,
                              runSpacing: 6,
                              children: d.competencies
                                  .map(
                                    (c) => Chip(
                                      label: Text('${c.name} (${c.expectedLevel})'),
                                      labelStyle: const TextStyle(fontSize: 11.5),
                                    ),
                                  )
                                  .toList(),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),
                    FilledButton(
                      onPressed: _savingTarget ? null : () => _setTarget(d.id),
                      child: _savingTarget
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                            )
                          : Text(t('Tetapkan sebagai Target Karier Utama', 'Set as Primary Career Target')),
                    ),
                  ],
                ),
    );
  }
}
