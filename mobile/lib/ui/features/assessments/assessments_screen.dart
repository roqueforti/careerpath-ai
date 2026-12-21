import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/assessment_model.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class AssessmentsHubScreen extends StatefulWidget {
  const AssessmentsHubScreen({
    super.key,
    required this.repo,
    required this.locale,
    this.embedded = false,
  });

  final ModulesRepository repo;
  final LocaleController locale;
  final bool embedded;

  @override
  State<AssessmentsHubScreen> createState() => _AssessmentsHubScreenState();
}

class _AssessmentsHubScreenState extends State<AssessmentsHubScreen> {
  List<AssessmentItem> _catalog = const [];
  List<AssessmentHistoryItem> _history = const [];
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
      final results = await Future.wait([
        widget.repo.fetchAssessments(),
        widget.repo.fetchAssessmentHistory(),
      ]);
      if (mounted) {
        setState(() {
          _catalog = results[0] as List<AssessmentItem>;
          _history = results[1] as List<AssessmentHistoryItem>;
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final body = _loading
        ? KoriLoadingView(
            moodStep: 3,
            message: t('Kori sedang memuat instrumen asesmen…', 'Kori is loading assessments…'),
          )
        : _error != null
            ? Padding(
                padding: const EdgeInsets.all(20),
                child: ErrorBanner(message: _error!, onRetry: _load),
              )
            : Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 10, 16, 2),
                    child: KoriCompanionStrip(
                      badge: 'Kori · ASSESS',
                      moodStep: 3,
                      message: t(
                        'Jawab setiap pernyataan sesuai kebiasaan aslimu agar profil RIASEC-mu akurat.',
                        'Answer honestly based on your habits for an accurate RIASEC profile.',
                      ),
                    ),
                  ),
                  Expanded(
                    child: TabBarView(
                children: [
                  RefreshIndicator(
                    onRefresh: _load,
                    child: ListView.separated(
                      padding: const EdgeInsets.all(16),
                      itemCount: _catalog.length,
                      separatorBuilder: (_, _) => const SizedBox(height: 12),
                      itemBuilder: (context, idx) {
                        final item = _catalog[idx];
                        return Card(
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                          decoration: BoxDecoration(
                                            color: AppColors.cobaltSoft,
                                            borderRadius: BorderRadius.circular(8),
                                          ),
                                          child: Text(
                                            item.assessmentType,
                                            style: const TextStyle(
                                              fontSize: 10,
                                              fontWeight: FontWeight.w700,
                                              color: AppColors.skyAccent,
                                            ),
                                          ),
                                        ),
                                        Text(
                                          '${item.questionCount} ${t('soal', 'questions')}',
                                          style: const TextStyle(fontSize: 12, color: AppColors.inkMuted),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 10),
                                    Text(
                                      item.title,
                                      style: const TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.inkPrimary,
                                      ),
                                    ),
                                    const SizedBox(height: 6),
                                    Text(
                                      item.description,
                                      style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                                    ),
                                    const SizedBox(height: 14),
                                    SizedBox(
                                      width: double.infinity,
                                      child: FilledButton(
                                        onPressed: () async {
                                          await context.push('/assessments/${item.id}');
                                          _load();
                                        },
                                        child: Text(t('Mulai / Lanjutkan', 'Start / Resume')),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                      _history.isEmpty
                          ? EmptyStateView(
                              icon: Icons.history_rounded,
                              title: t('Belum ada riwayat asesmen', 'No assessment history yet'),
                              description: t(
                                'Selesaikan asesmen Holland RIASEC terlebih dahulu untuk memetakan minatmu.',
                                'Complete the Holland RIASEC assessment to generate your career profile.',
                              ),
                            )
                          : ListView.separated(
                              padding: const EdgeInsets.all(16),
                              itemCount: _history.length,
                              separatorBuilder: (_, _) => const SizedBox(height: 10),
                              itemBuilder: (context, idx) {
                                final h = _history[idx];
                                return Card(
                                  child: ListTile(
                                    title: Text(
                                      h.assessmentTitle,
                                      style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                                    ),
                                    subtitle: Text(
                                      '${h.primaryDimension} · ${h.summary}',
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    trailing: const Icon(Icons.chevron_right_rounded),
                                    onTap: () => context.push('/assessment-results/${h.attemptId}'),
                                  ),
                                );
                              },
                            ),
                    ],
                  ),
                  ),
                ],
              );

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: widget.embedded ? Colors.transparent : null,
        appBar: AppBar(
          backgroundColor: widget.embedded ? Colors.transparent : null,
          title: Text('ASSESS · ${t('Asesmen Karier', 'Assessments')}'),
          bottom: TabBar(
            tabs: [
              Tab(text: t('Instrumen', 'Instruments')),
              Tab(text: '${t('Riwayat', 'History')} (${_history.length})'),
            ],
          ),
        ),
        body: widget.embedded
            ? body
            : AtmosphericBackdrop(
                imageAsset: 'assets/images/stage-workbench-bg.jpg',
                imageOpacity: 0.34,
                motif: KutubMotif.crystal,
                child: body,
              ),
      ),
    );
  }
}

class AssessmentTakeScreen extends StatefulWidget {
  const AssessmentTakeScreen({
    super.key,
    required this.assessmentId,
    required this.repo,
    required this.locale,
  });

  final String assessmentId;
  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<AssessmentTakeScreen> createState() => _AssessmentTakeScreenState();
}

class _AssessmentTakeScreenState extends State<AssessmentTakeScreen> {
  AssessmentDetailBundle? _bundle;
  final Map<String, String> _answers = {};
  String? _attemptId;
  int _qIdx = 0;
  bool _started = false;
  bool _loading = true;
  bool _submitting = false;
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
      final data = await widget.repo.fetchAssessmentDetail(widget.assessmentId);
      if (mounted) {
        setState(() {
          _bundle = data;
          _attemptId = data.draftAttemptId;
          _answers.addAll(data.draftAnswers);
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _saveDraft() async {
    if (_answers.isEmpty) return;
    try {
      final id = await widget.repo.saveAssessmentDraft(widget.assessmentId, _answers);
      _attemptId = id ?? _attemptId;
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(widget.locale.t('Draf jawaban tersimpan.', 'Draft saved.'))),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    }
  }

  Future<void> _submit() async {
    setState(() {
      _submitting = true;
      _error = null;
    });
    try {
      final attemptId = await widget.repo.submitAssessment(
        widget.assessmentId,
        _answers,
        attemptId: _attemptId,
      );
      if (mounted) {
        context.pushReplacement('/assessment-results/$attemptId');
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final bundle = _bundle;

    return Scaffold(
      appBar: AppBar(
        title: Text(bundle?.assessment.title ?? t('Asesmen', 'Assessment')),
        actions: [
          if (_started && _answers.isNotEmpty)
            TextButton(
              onPressed: _submitting ? null : _saveDraft,
              child: Text(t('Simpan Draf', 'Save Draft')),
            ),
        ],
      ),
      body: _loading
          ? KoriLoadingView(
              moodStep: 3,
              message: t('Kori sedang membuka soal asesmen…', 'Kori is opening your questions…'),
            )
          : _error != null && bundle == null
              ? Padding(
                  padding: const EdgeInsets.all(20),
                  child: ErrorBanner(message: _error!, onRetry: _load),
                )
              : bundle == null
                  ? const SizedBox.shrink()
                  : !_started
                      ? Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Card(
                                child: Padding(
                                  padding: const EdgeInsets.all(18),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        t('Petunjuk Pengerjaan', 'Instructions'),
                                        style: const TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                      const SizedBox(height: 8),
                                      Text(
                                        bundle.assessment.instruction,
                                        style: const TextStyle(fontSize: 13.5, height: 1.5),
                                      ),
                                      const SizedBox(height: 12),
                                      Text(
                                        '${bundle.questions.length} ${t('pertanyaan', 'questions')} · ${_answers.length} ${t('sudah terjawab', 'answered')}',
                                        style: const TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w600,
                                          color: AppColors.skyAccent,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                              const Spacer(),
                              SizedBox(
                                width: double.infinity,
                                child: FilledButton(
                                  onPressed: () => setState(() => _started = true),
                                  child: Text(
                                    _answers.isNotEmpty
                                        ? t('Lanjutkan Kuesioner', 'Resume Questionnaire')
                                        : t('Mulai Sekarang', 'Begin Questionnaire'),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        )
                      : Column(
                          children: [
                            LinearProgressIndicator(
                              value: bundle.questions.isEmpty
                                  ? 0
                                  : _answers.length / bundle.questions.length,
                              backgroundColor: AppColors.cobaltSoft,
                              color: AppColors.skyAccent,
                            ),
                            Expanded(
                              child: SingleChildScrollView(
                                padding: const EdgeInsets.all(20),
                                child: Builder(
                                  builder: (context) {
                                    final q = bundle.questions[_qIdx];
                                    final selected = _answers[q.id];
                                    return Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        if (_error != null) ...[
                                          ErrorBanner(message: _error!),
                                          const SizedBox(height: 12),
                                        ],
                                        Text(
                                          '${t('Pertanyaan', 'Question')} ${_qIdx + 1} / ${bundle.questions.length} · ${q.dimension}',
                                          style: const TextStyle(
                                            fontSize: 12,
                                            fontWeight: FontWeight.w600,
                                            color: AppColors.skyAccent,
                                          ),
                                        ),
                                        const SizedBox(height: 10),
                                        Text(
                                          q.questionText,
                                          style: const TextStyle(
                                            fontSize: 17,
                                            fontWeight: FontWeight.w600,
                                            height: 1.35,
                                          ),
                                        ),
                                        const SizedBox(height: 18),
                                        ...q.options.map((opt) {
                                          final isSelected = selected == opt.value;
                                          return Padding(
                                            padding: const EdgeInsets.only(bottom: 10),
                                            child: InkWell(
                                              borderRadius: BorderRadius.circular(14),
                                              onTap: () {
                                                setState(() => _answers[q.id] = opt.value);
                                              },
                                              child: Container(
                                                width: double.infinity,
                                                padding: const EdgeInsets.symmetric(
                                                  horizontal: 14,
                                                  vertical: 14,
                                                ),
                                                decoration: BoxDecoration(
                                                  color: isSelected
                                                      ? AppColors.cobaltSoft
                                                      : AppColors.surfaceWhite,
                                                  borderRadius: BorderRadius.circular(14),
                                                  border: Border.all(
                                                    color: isSelected
                                                        ? AppColors.skyAccent
                                                        : AppColors.borderLight,
                                                    width: isSelected ? 1.8 : 1,
                                                  ),
                                                ),
                                                child: Row(
                                                  children: [
                                                    Icon(
                                                      isSelected
                                                          ? Icons.radio_button_checked_rounded
                                                          : Icons.radio_button_off_rounded,
                                                      color: isSelected
                                                          ? AppColors.skyAccent
                                                          : AppColors.inkMuted,
                                                      size: 20,
                                                    ),
                                                    const SizedBox(width: 12),
                                                    Expanded(
                                                      child: Text(
                                                        opt.label,
                                                        style: TextStyle(
                                                          fontSize: 13.5,
                                                          fontWeight: isSelected
                                                              ? FontWeight.w600
                                                              : FontWeight.w400,
                                                        ),
                                                      ),
                                                    ),
                                                  ],
                                                ),
                                              ),
                                            ),
                                          );
                                        }),
                                      ],
                                    );
                                  },
                                ),
                              ),
                            ),
                            SafeArea(
                              top: false,
                              child: Padding(
                                padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
                                child: Row(
                                  children: [
                                    if (_qIdx > 0)
                                      Expanded(
                                        child: OutlinedButton(
                                          onPressed: () => setState(() => _qIdx -= 1),
                                          child: Text(t('Sebelumnya', 'Prev')),
                                        ),
                                      ),
                                    if (_qIdx > 0) const SizedBox(width: 12),
                                    Expanded(
                                      flex: 2,
                                      child: FilledButton(
                                        onPressed: _submitting
                                            ? null
                                            : () {
                                                if (_qIdx < bundle.questions.length - 1) {
                                                  setState(() => _qIdx += 1);
                                                } else if (_answers.length < bundle.questions.length) {
                                                  ScaffoldMessenger.of(context).showSnackBar(
                                                    SnackBar(
                                                      content: Text(
                                                        t(
                                                          'Lengkapi seluruh pertanyaan terlebih dahulu (${_answers.length}/${bundle.questions.length}).',
                                                          'Please answer all questions first (${_answers.length}/${bundle.questions.length}).',
                                                        ),
                                                      ),
                                                    ),
                                                  );
                                                } else {
                                                  _submit();
                                                }
                                              },
                                        child: _submitting
                                            ? const SizedBox(
                                                width: 18,
                                                height: 18,
                                                child: CircularProgressIndicator(
                                                  strokeWidth: 2,
                                                  color: Colors.white,
                                                ),
                                              )
                                            : Text(
                                                _qIdx < bundle.questions.length - 1
                                                    ? t('Selanjutnya', 'Next')
                                                    : t('Kirim & Lihat Hasil', 'Submit & Score'),
                                              ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
    );
  }
}

class AssessmentResultScreen extends StatefulWidget {
  const AssessmentResultScreen({
    super.key,
    required this.attemptId,
    required this.repo,
    required this.locale,
  });

  final String attemptId;
  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<AssessmentResultScreen> createState() => _AssessmentResultScreenState();
}

class _AssessmentResultScreenState extends State<AssessmentResultScreen> {
  AssessmentResultDetail? _result;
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
      final res = await widget.repo.fetchAssessmentResult(widget.attemptId);
      if (mounted) setState(() => _result = res);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final r = _result;
    final labels = r?.dimensions.keys.toList() ?? const [];
    final normalized = labels.map((k) {
      final score = r!.dimensions[k] ?? 0;
      final max = r.dimensionMaxScores[k] ?? 25;
      return max > 0 ? (score / max).clamp(0.0, 1.0) : 0.0;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: Text(t('Hasil Asesmen', 'Assessment Result'))),
      body: _loading
          ? KoriLoadingView(
              moodStep: 6,
              message: t('Kori sedang menghitung skor hasilmu…', 'Kori is analyzing your scores…'),
            )
          : _error != null || r == null
              ? Padding(
                  padding: const EdgeInsets.all(20),
                  child: ErrorBanner(message: _error ?? 'Data tidak ditemukan.', onRetry: _load),
                )
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(18),
                        child: Column(
                          children: [
                            Text(
                              r.assessmentTitle,
                              textAlign: TextAlign.center,
                              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              r.summary,
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w600,
                                color: AppColors.skyAccent,
                              ),
                            ),
                            if (normalized.length >= 3) ...[
                              const SizedBox(height: 16),
                              RiasecRadarChart(
                                values: normalized,
                                labels: labels.map((e) => e.substring(0, e.length.clamp(0, 3))).toList(),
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
                            Text(
                              t('Rincian Skor Dimensi', 'Dimension Breakdown'),
                              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 12),
                            ...labels.asMap().entries.map((entry) {
                              final key = entry.value;
                              final pct = (normalized[entry.key] * 100).round();
                              return Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(key, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600)),
                                        Text('$pct%', style: const TextStyle(fontSize: 12, color: AppColors.skyAccent)),
                                      ],
                                    ),
                                    const SizedBox(height: 4),
                                    LinearProgressIndicator(
                                      value: normalized[entry.key],
                                      backgroundColor: AppColors.cobaltSoft,
                                      color: AppColors.skyAccent,
                                      minHeight: 7,
                                      borderRadius: BorderRadius.circular(999),
                                    ),
                                  ],
                                ),
                              );
                            }),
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
                            Text(t('Interpretasi & Saran', 'Interpretation'), style: const TextStyle(fontWeight: FontWeight.w700)),
                            const SizedBox(height: 6),
                            Text(r.interpretation, style: const TextStyle(fontSize: 13, height: 1.5)),
                            const SizedBox(height: 10),
                            Text(r.nextSteps, style: const TextStyle(fontSize: 12.5, color: AppColors.inkSecondary)),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),
                    FilledButton(
                      onPressed: () => context.push('/career-map'),
                      child: Text(t('Lihat Rekomendasi Karier (MAP)', 'Explore Career Recommendations (MAP)')),
                    ),
                  ],
                ),
    );
  }
}
