import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/mentor_model.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class MentoringScreen extends StatefulWidget {
  const MentoringScreen({
    super.key,
    required this.authRepo,
    required this.repo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<MentoringScreen> createState() => _MentoringScreenState();
}

class _MentoringScreenState extends State<MentoringScreen> {
  List<MentorProfileItem> _mentors = const [];
  List<MenteeSummaryItem> _mentees = const [];
  List<MentoringRequestItem> _requests = const [];
  bool _loading = true;
  String? _error;

  bool get _isMentor => widget.authRepo.user?.isMentor ?? false;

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
      if (_isMentor) {
        final res = await widget.repo.fetchMentorPortal();
        if (mounted) {
          setState(() {
            _mentees = res.mentees;
            _requests = res.requests;
          });
        }
      } else {
        final res = await widget.repo.fetchStudentMentoring();
        if (mounted) {
          setState(() {
            _mentors = res.mentors;
            _requests = res.requests;
          });
        }
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _openRequestDialog(MentorProfileItem mentor) async {
    final t = widget.locale.t;
    final topicCtrl = TextEditingController(text: 'Tinjauan IDP & Portofolio Karier');
    final msgCtrl = TextEditingController();
    bool sending = false;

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
                    '${t('Ajukan Bimbingan ke', 'Request Mentoring')}: ${mentor.fullName}',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: topicCtrl,
                    decoration: InputDecoration(labelText: t('Topik Bimbingan', 'Topic')),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: msgCtrl,
                    maxLines: 3,
                    decoration: InputDecoration(
                      labelText: t('Pesan Pengantar', 'Introduction Message'),
                    ),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: sending
                          ? null
                          : () async {
                              if (topicCtrl.text.trim().isEmpty || msgCtrl.text.trim().isEmpty) return;
                              setModalState(() => sending = true);
                              try {
                                await widget.repo.sendMentoringRequest(
                                  mentorId: mentor.userId,
                                  topic: topicCtrl.text.trim(),
                                  message: msgCtrl.text.trim(),
                                );
                                if (ctx.mounted) Navigator.pop(ctx);
                                _load();
                              } on ApiException catch (e) {
                                setModalState(() => sending = false);
                                if (mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text(e.message)),
                                  );
                                }
                              }
                            },
                      child: Text(t('Kirim Pengajuan', 'Send Request')),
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
    return Scaffold(
      appBar: AppBar(
        title: Text(_isMentor ? t('Portal Mentor', 'Mentor Portal') : t('Bimbingan Mentor', 'Human Mentoring')),
      ),
      body: AtmosphericBackdrop(
        imageAsset: 'assets/images/stage-mentor-bg.jpg',
        imageOpacity: 0.34,
        motif: KutubMotif.prisms,
        child: _loading
          ? KoriLoadingView(
              moodStep: 5,
              message: t('Kori sedang memuat jadwal & mentor…', 'Kori is loading mentoring hub…'),
            )
          : _error != null
              ? Padding(
                  padding: const EdgeInsets.all(20),
                  child: ErrorBanner(message: _error!, onRetry: _load),
                )
              : RefreshIndicator(
                  onRefresh: _load,
                  child: ListView(
                    padding: const EdgeInsets.all(16),
                    children: _isMentor
                        ? [
                            Text(
                              '${t('Permintaan Masuk', 'Incoming Requests')} (${_requests.where((r) => r.status == 'PENDING').length})',
                              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 8),
                            ..._requests.map(
                              (req) => Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: Card(
                                  child: Padding(
                                    padding: const EdgeInsets.all(14),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          '${req.studentName ?? 'Mahasiswa'} · ${req.status}',
                                          style: const TextStyle(fontWeight: FontWeight.w700),
                                        ),
                                        const SizedBox(height: 4),
                                        Text(req.topic, style: const TextStyle(fontSize: 13, color: AppColors.skyAccent)),
                                        Text(req.message, style: const TextStyle(fontSize: 12.5)),
                                        if (req.status == 'PENDING') ...[
                                          const SizedBox(height: 10),
                                          Row(
                                            children: [
                                              FilledButton(
                                                onPressed: () async {
                                                  await widget.repo.respondMentoringRequest(
                                                    requestId: req.id,
                                                    decision: 'APPROVED',
                                                  );
                                                  _load();
                                                },
                                                child: Text(t('Setujui', 'Approve')),
                                              ),
                                              const SizedBox(width: 8),
                                              OutlinedButton(
                                                onPressed: () async {
                                                  await widget.repo.respondMentoringRequest(
                                                    requestId: req.id,
                                                    decision: 'REJECTED',
                                                  );
                                                  _load();
                                                },
                                                child: Text(t('Tolak', 'Decline')),
                                              ),
                                            ],
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),
                            Text(
                              '${t('Daftar Mentee Terbimbing', 'Assigned Mentees')} (${_mentees.length})',
                              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 8),
                            ..._mentees.map(
                              (m) => Padding(
                                padding: const EdgeInsets.only(bottom: 10),
                                child: Card(
                                  child: ListTile(
                                    title: Text(m.fullName, style: const TextStyle(fontWeight: FontWeight.w700)),
                                    subtitle: Text(
                                      '${m.careerMaturity} (${m.careerMaturityScore}/100) · IDP ${m.idpProgress}% · ${m.pendingEvidenceCount} pending',
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ]
                        : [
                            Text(
                              t('Direktori Pembimbing & Praktisi', 'Available Advisors & Mentors'),
                              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                            ),
                            const SizedBox(height: 8),
                            if (_mentors.isEmpty)
                              EmptyStateView(
                                icon: Icons.people_outline_rounded,
                                title: t('Belum Ada Mentor Terdaftar', 'No Mentors Available'),
                                description: t(
                                  'Pembimbing akademik dan praktisi akan muncul di sini.',
                                  'Academic advisors and industry practitioners will appear here.',
                                ),
                              )
                            else
                              ..._mentors.map(
                                (m) => Padding(
                                  padding: const EdgeInsets.only(bottom: 10),
                                  child: Card(
                                    child: Padding(
                                      padding: const EdgeInsets.all(14),
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                            children: [
                                              Expanded(
                                                child: Text(
                                                  m.fullName,
                                                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                                                ),
                                              ),
                                              Text(
                                                m.stakeholderType,
                                                style: const TextStyle(fontSize: 11, color: AppColors.skyAccent, fontWeight: FontWeight.w600),
                                              ),
                                            ],
                                          ),
                                          Text('${m.organization} · ${m.expertiseAreas}', style: const TextStyle(fontSize: 12, color: AppColors.inkSecondary)),
                                          const SizedBox(height: 10),
                                          SizedBox(
                                            width: double.infinity,
                                            child: OutlinedButton(
                                              onPressed: m.requestStatus == null ? () => _openRequestDialog(m) : null,
                                              child: Text(
                                                m.requestStatus ?? t('Ajukan Bimbingan', 'Request Mentoring'),
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            if (_requests.isNotEmpty) ...[
                              const SizedBox(height: 16),
                              Text(
                                t('Status Pengajuan Anda', 'Your Requests'),
                                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                              ),
                              const SizedBox(height: 8),
                              ..._requests.map(
                                (r) => Card(
                                  child: ListTile(
                                    title: Text('${r.mentorName} · ${r.topic}'),
                                    subtitle: Text(r.status),
                                  ),
                                ),
                              ),
                            ],
                          ],
                  ),
                ),
      ),
    );
  }
}
