import 'dart:typed_data';

import 'package:file_picker/file_picker.dart';
import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/idp_model.dart';
import '../../../data/models/portfolio_model.dart';
import '../../../data/repositories/modules_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class PortfolioScreen extends StatefulWidget {
  const PortfolioScreen({
    super.key,
    required this.repo,
    required this.locale,
  });

  final ModulesRepository repo;
  final LocaleController locale;

  @override
  State<PortfolioScreen> createState() => _PortfolioScreenState();
}

class _PortfolioScreenState extends State<PortfolioScreen> {
  UserPortfolioData? _portfolio;
  SkillPassportSummary? _passport;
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
      final res = await widget.repo.fetchPortfolioAndPassport();
      if (mounted) {
        setState(() {
          _portfolio = res.portfolio;
          _passport = res.passport;
          _competencies = res.competencies;
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _openAddItemSheet() async {
    final t = widget.locale.t;
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final urlCtrl = TextEditingController();
    String category = 'PROJECT';
    String? compId = _competencies.isNotEmpty ? _competencies.first.id : null;
    PlatformFile? pickedFile;
    Uint8List? pickedBytes;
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
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      t('Unggah Karya & Bukti', 'Upload Project & Evidence'),
                      style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: titleCtrl,
                      decoration: InputDecoration(labelText: t('Judul Karya / Sertifikat', 'Title')),
                    ),
                    const SizedBox(height: 10),
                    DropdownButtonFormField<String>(
                      initialValue: category,
                      decoration: InputDecoration(labelText: t('Kategori', 'Category')),
                      items: const [
                        DropdownMenuItem(value: 'PROJECT', child: Text('Proyek')),
                        DropdownMenuItem(value: 'CERTIFICATE', child: Text('Sertifikat')),
                        DropdownMenuItem(value: 'EXPERIENCE', child: Text('Pengalaman / Magang')),
                      ],
                      onChanged: (v) {
                        if (v != null) setModalState(() => category = v);
                      },
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: descCtrl,
                      maxLines: 2,
                      decoration: InputDecoration(labelText: t('Deskripsi Peran & Dampak', 'Description')),
                    ),
                    if (_competencies.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      DropdownButtonFormField<String>(
                        initialValue: compId,
                        decoration: InputDecoration(labelText: t('Kompetensi Terkait', 'Competency')),
                        items: _competencies
                            .take(25)
                            .map((c) => DropdownMenuItem(value: c.id, child: Text(c.name, overflow: TextOverflow.ellipsis)))
                            .toList(),
                        onChanged: (v) => setModalState(() => compId = v),
                      ),
                    ],
                    const SizedBox(height: 10),
                    TextField(
                      controller: urlCtrl,
                      decoration: InputDecoration(labelText: t('Tautan Repositori / Demo (Opsional)', 'Project URL (Optional)')),
                    ),
                    const SizedBox(height: 12),
                    OutlinedButton.icon(
                      onPressed: () async {
                        final selected = await FilePicker.pickFile(
                          type: FileType.custom,
                          allowedExtensions: ['pdf', 'png', 'jpg', 'jpeg', 'webp'],
                        );
                        if (selected != null) {
                          final bytes = await selected.readAsBytes();
                          setModalState(() {
                            pickedFile = selected;
                            pickedBytes = bytes;
                          });
                        }
                      },
                      icon: const Icon(Icons.attach_file_rounded, size: 18),
                      label: Text(
                        pickedFile != null
                            ? '${t('Terpilih', 'Selected')}: ${pickedFile!.name}'
                            : t('Pilih Berkas PDF / Gambar', 'Pick PDF / Image Evidence'),
                      ),
                    ),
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
                                  await widget.repo.createPortfolioItemWithEvidence(
                                    title: titleCtrl.text.trim(),
                                    description: descCtrl.text.trim(),
                                    category: category,
                                    projectUrl: urlCtrl.text.trim(),
                                    competencyId: compId,
                                    fileBytes: pickedBytes,
                                    filePath: pickedFile?.path,
                                    fileName: pickedFile?.name,
                                  );
                                  if (ctx.mounted) Navigator.pop(ctx);
                                  _load();
                                } on ApiException catch (e) {
                                  setModalState(() => saving = false);
                                  if (mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text(e.message)),
                                    );
                                  }
                                }
                              },
                        child: Text(t('Simpan ke Portofolio', 'Save to Portfolio')),
                      ),
                    ),
                  ],
                ),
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
    return DefaultTabController(
      length: 2,
      child: Column(
        children: [
          TabBar(
            tabs: [
              Tab(text: t('Portofolio Karya', 'Portfolio')),
              Tab(text: 'Skill Passport'),
            ],
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 10, 16, 4),
            child: KoriCompanionStrip(
              badge: 'Kori · PROVE',
              moodStep: 5,
              message: t(
                'Unggah proyek atau sertifikat terbaikmu agar bisa divalidasi pembimbing di Skill Passport.',
                'Upload projects or certificates for advisor validation in your Skill Passport.',
              ),
            ),
          ),
          Expanded(
            child: _loading
                ? KoriLoadingView(
                    moodStep: 5,
                    message: t('Kori sedang membuka portofoliomu…', 'Kori is loading your portfolio…'),
                  )
                : _error != null
                    ? Padding(
                        padding: const EdgeInsets.all(20),
                        child: ErrorBanner(message: _error!, onRetry: _load),
                      )
                    : TabBarView(
                        children: [
                          Scaffold(
                            backgroundColor: Colors.transparent,
                            floatingActionButton: FloatingActionButton.extended(
                              onPressed: _openAddItemSheet,
                              icon: const Icon(Icons.upload_file_rounded),
                              label: Text(t('Tambah Karya', 'Add Proof')),
                            ),
                            body: RefreshIndicator(
                              onRefresh: _load,
                              child: (_portfolio?.items.isEmpty ?? true)
                                  ? ListView(
                                      children: [
                                        EmptyStateView(
                                          icon: Icons.folder_special_outlined,
                                          title: t('Portofolio Masih Kosong', 'No Portfolio Entries Yet'),
                                          description: t(
                                            'Unggah proyek atau sertifikat untuk membangun bukti Skill Passport Anda.',
                                            'Upload projects or certificates to build your verified Skill Passport.',
                                          ),
                                          actionLabel: t('Tambah Karya Pertama', 'Upload First Entry'),
                                          onAction: _openAddItemSheet,
                                        ),
                                      ],
                                    )
                                  : ListView.separated(
                                      padding: const EdgeInsets.fromLTRB(16, 16, 16, 88),
                                      itemCount: _portfolio!.items.length,
                                      separatorBuilder: (_, _) => const SizedBox(height: 12),
                                      itemBuilder: (context, idx) {
                                        final item = _portfolio!.items[idx];
                                        return Card(
                                          child: Padding(
                                            padding: const EdgeInsets.all(16),
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Row(
                                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                                  children: [
                                                    Text(
                                                      item.category,
                                                      style: const TextStyle(
                                                        fontSize: 11,
                                                        fontWeight: FontWeight.w700,
                                                        color: AppColors.royalCobalt,
                                                      ),
                                                    ),
                                                    Text(
                                                      '${item.evidence.length} ${t('bukti', 'files')}',
                                                      style: const TextStyle(fontSize: 11, color: AppColors.inkMuted),
                                                    ),
                                                  ],
                                                ),
                                                const SizedBox(height: 6),
                                                Text(
                                                  item.title,
                                                  style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                                                ),
                                                const SizedBox(height: 4),
                                                Text(
                                                  item.description,
                                                  maxLines: 2,
                                                  overflow: TextOverflow.ellipsis,
                                                  style: const TextStyle(fontSize: 12.5, color: AppColors.inkSecondary),
                                                ),
                                                if (item.evidence.isNotEmpty) ...[
                                                  const SizedBox(height: 10),
                                                  Wrap(
                                                    spacing: 6,
                                                    runSpacing: 6,
                                                    children: item.evidence
                                                        .map(
                                                          (ev) => Chip(
                                                            avatar: Icon(
                                                              ev.isValidated
                                                                  ? Icons.verified_rounded
                                                                  : Icons.hourglass_top_rounded,
                                                              size: 14,
                                                              color: ev.isValidated
                                                                  ? AppColors.emeraldValid
                                                                  : AppColors.amberInk,
                                                            ),
                                                            label: Text(ev.title),
                                                            labelStyle: const TextStyle(fontSize: 11),
                                                          ),
                                                        )
                                                        .toList(),
                                                  ),
                                                ],
                                              ],
                                            ),
                                          ),
                                        );
                                      },
                                    ),
                            ),
                          ),
                          RefreshIndicator(
                            onRefresh: _load,
                            child: ListView(
                              padding: const EdgeInsets.all(16),
                              children: [
                                _PassportTierCard(
                                  title: t('Tervalidasi Pembimbing', 'Mentor Validated'),
                                  color: AppColors.emeraldValid,
                                  bg: AppColors.emeraldBg,
                                  items: _passport?.mentorValidated ?? const [],
                                ),
                                const SizedBox(height: 12),
                                _PassportTierCard(
                                  title: t('Didukung Bukti Karya', 'Evidence Backed'),
                                  color: AppColors.skyAccent,
                                  bg: AppColors.cobaltSoft,
                                  items: _passport?.evidenceBacked ?? const [],
                                ),
                                const SizedBox(height: 12),
                                _PassportTierCard(
                                  title: t('Klaim Kompetensi Awal', 'Claimed Competencies'),
                                  color: AppColors.inkSecondary,
                                  bg: AppColors.daylightBg,
                                  items: _passport?.claimed ?? const [],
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
  }
}

class _PassportTierCard extends StatelessWidget {
  const _PassportTierCard({
    required this.title,
    required this.color,
    required this.bg,
    required this.items,
  });

  final String title;
  final Color color;
  final Color bg;
  final List<PassportCompetency> items;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: color)),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(999)),
                  child: Text('${items.length}', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: color)),
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (items.isEmpty)
              const Text('-', style: TextStyle(color: AppColors.inkMuted))
            else
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: items
                    .map((e) => Chip(label: Text(e.name), labelStyle: const TextStyle(fontSize: 11.5)))
                    .toList(),
              ),
          ],
        ),
      ),
    );
  }
}
