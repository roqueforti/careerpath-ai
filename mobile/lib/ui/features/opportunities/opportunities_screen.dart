import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/opportunity_model.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class OpportunitiesScreen extends StatefulWidget {
  const OpportunitiesScreen({
    super.key,
    required this.repo,
    required this.locale,
  });

  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<OpportunitiesScreen> createState() => _OpportunitiesScreenState();
}

class _OpportunitiesScreenState extends State<OpportunitiesScreen> {
  final _searchCtrl = TextEditingController();
  List<OpportunityItem> _items = const [];
  String _selectedType = 'ALL';
  bool _savedOnly = false;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final list = await widget.repo.fetchOpportunities(
        type: _selectedType,
        search: _searchCtrl.text,
        savedOnly: _savedOnly,
      );
      if (mounted) setState(() => _items = list);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final types = [
      ('ALL', t('Semua', 'All')),
      ('INTERNSHIP', t('Magang', 'Internship')),
      ('SCHOLARSHIP', t('Beasiswa', 'Scholarship')),
      ('JOB', t('Kerja', 'Employment')),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text('MATCH · ${t('Peluang', 'Opportunities')}'),
        actions: [
          IconButton(
            onPressed: () => context.push('/ai-mentor'),
            icon: const Icon(Icons.smart_toy_outlined),
            tooltip: 'AI Career Mentor',
          ),
          IconButton(
            onPressed: () => context.push('/mentoring'),
            icon: const Icon(Icons.people_outline_rounded),
            tooltip: t('Mentoring Manusia', 'Human Mentoring'),
          ),
        ],
      ),
      body: AtmosphericBackdrop(
        imageAsset: 'assets/images/bg-mobile-opportunities.jpg',
        imageOpacity: 0.34,
        motif: KutubMotif.prisms,
        child: Column(
          children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 10, 16, 6),
            child: TextField(
              controller: _searchCtrl,
              textInputAction: TextInputAction.search,
              onSubmitted: (_) => _load(),
              decoration: InputDecoration(
                hintText: t('Cari magang, beasiswa, posisi…', 'Search roles, scholarships…'),
                prefixIcon: const Icon(Icons.search_rounded, size: 20),
                suffixIcon: IconButton(
                  onPressed: _load,
                  icon: const Icon(Icons.arrow_forward_rounded, size: 18),
                ),
              ),
            ),
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            child: Row(
              children: [
                ...types.map(
                  (entry) => Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(entry.$2),
                      selected: !_savedOnly && _selectedType == entry.$1,
                      onSelected: (_) {
                        setState(() {
                          _savedOnly = false;
                          _selectedType = entry.$1;
                        });
                        _load();
                      },
                    ),
                  ),
                ),
                FilterChip(
                  label: Text(t('Disimpan', 'Saved')),
                  selected: _savedOnly,
                  onSelected: (v) {
                    setState(() => _savedOnly = v);
                    _load();
                  },
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
            child: KoriCompanionStrip(
              badge: 'Kori · MATCH',
              moodStep: 6,
              message: t(
                'Kori menampilkan magang, beasiswa, & lowongan yang paling dekat dengan Skill Passport-mu.',
                'Kori matches internships, scholarships, and jobs to your Skill Passport.',
              ),
            ),
          ),
          Expanded(
            child: _loading
                ? KoriLoadingView(
                    moodStep: 6,
                    message: t('Kori sedang mencari peluang terbaik…', 'Kori is finding best opportunities…'),
                  )
                : _error != null
                    ? Padding(
                        padding: const EdgeInsets.all(20),
                        child: ErrorBanner(message: _error!, onRetry: _load),
                      )
                    : _items.isEmpty
                        ? EmptyStateView(
                            icon: Icons.work_off_outlined,
                            title: t('Peluang Tidak Ditemukan', 'No Opportunities Found'),
                            description: t(
                              'Coba ubah filter kategori atau kata kunci pencarian Anda.',
                              'Try adjusting your category filter or search terms.',
                            ),
                          )
                        : RefreshIndicator(
                            onRefresh: _load,
                            child: ListView.separated(
                              padding: const EdgeInsets.all(16),
                              itemCount: _items.length,
                              separatorBuilder: (_, _) => const SizedBox(height: 12),
                              itemBuilder: (context, idx) {
                                final opp = _items[idx];
                                return Card(
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(18),
                                    onTap: () => context.push('/opportunities/${opp.id}', extra: opp),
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
                                                  color: AppColors.cobaltSoft,
                                                  borderRadius: BorderRadius.circular(999),
                                                ),
                                                child: Text(
                                                  opp.proveMatchScore != null
                                                      ? '${opp.proveMatchScore}% Match'
                                                      : opp.type,
                                                  style: const TextStyle(
                                                    fontSize: 11,
                                                    fontWeight: FontWeight.w700,
                                                    color: AppColors.skyAccent,
                                                  ),
                                                ),
                                              ),
                                              const SizedBox(width: 8),
                                              Expanded(
                                                child: Text(
                                                  '${opp.type} · ${opp.workType}',
                                                  overflow: TextOverflow.ellipsis,
                                                  style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
                                                ),
                                              ),
                                              IconButton(
                                                onPressed: () async {
                                                  final saved = await widget.repo.toggleSavedOpportunity(opp.id);
                                                  setState(() {
                                                    _items[idx] = opp.copyWith(isSaved: saved);
                                                  });
                                                },
                                                icon: Icon(
                                                  opp.isSaved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded,
                                                  color: opp.isSaved ? AppColors.skyAccent : AppColors.inkMuted,
                                                ),
                                              ),
                                            ],
                                          ),
                                          Text(
                                            opp.title,
                                            style: const TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700),
                                          ),
                                          const SizedBox(height: 3),
                                          Text(
                                            '${opp.organization} · ${opp.location}',
                                            style: const TextStyle(fontSize: 12.5, color: AppColors.inkSecondary),
                                          ),
                                          if (opp.compatibilityExplanation != null) ...[
                                            const SizedBox(height: 8),
                                            Text(
                                              opp.compatibilityExplanation!,
                                              maxLines: 2,
                                              overflow: TextOverflow.ellipsis,
                                              style: const TextStyle(fontSize: 12, color: AppColors.inkMuted),
                                            ),
                                          ],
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
      ),
      ),
    );
  }
}

class OpportunityDetailScreen extends StatelessWidget {
  const OpportunityDetailScreen({
    super.key,
    required this.opportunity,
    required this.locale,
  });

  final OpportunityItem opportunity;
  final LocaleController locale;

  @override
  Widget build(BuildContext context) {
    final t = locale.t;
    return Scaffold(
      appBar: AppBar(title: Text(opportunity.title)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    opportunity.title,
                    style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    '${opportunity.organization} · ${opportunity.location} · ${opportunity.workType}',
                    style: const TextStyle(fontSize: 13, color: AppColors.skyAccent, fontWeight: FontWeight.w600),
                  ),
                  if (opportunity.proveMatchScore != null) ...[
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppColors.cobaltSoft,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        '${t('Skor Kecocokan', 'Match Score')}: ${opportunity.proveMatchScore}% (${opportunity.matchStatus ?? '-'})\n${opportunity.compatibilityExplanation ?? ''}',
                        style: const TextStyle(fontSize: 12.5, height: 1.45),
                      ),
                    ),
                  ],
                  const SizedBox(height: 12),
                  Text(opportunity.description, style: const TextStyle(fontSize: 13.5, height: 1.5)),
                  if (opportunity.missingCompetencies.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    Text(
                      t('Kompetensi yang Perlu Dilengkapi', 'Missing Competencies'),
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                    ),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: opportunity.missingCompetencies
                          .map((c) => Chip(label: Text(c), labelStyle: const TextStyle(fontSize: 11.5)))
                          .toList(),
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 18),
          FilledButton.icon(
            onPressed: () {
              final uri = Uri.tryParse(opportunity.url);
              if (uri != null) {
                launchUrl(uri, mode: LaunchMode.externalApplication);
              }
            },
            icon: const Icon(Icons.open_in_new_rounded, size: 18),
            label: Text(t('Buka Tautan Pendaftaran Resmi', 'Open Official Application Link')),
          ),
        ],
      ),
    );
  }
}
