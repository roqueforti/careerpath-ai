import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/repositories/career_workspace_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

/// 6-step persistent onboarding wizard synced directly with /api/auth/onboarding.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({
    super.key,
    required this.authRepo,
    required this.workspaceRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final CareerWorkspaceRepository workspaceRepo;
  final LocaleController locale;

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  int _step = 1;
  bool _loading = true;
  bool _saving = false;
  String? _error;

  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _locationCtrl = TextEditingController();
  final _bioCtrl = TextEditingController();

  String _educationLevel = 'MAHASISWA';
  final _schoolCtrl = TextEditingController();
  final _programCtrl = TextEditingController();
  final _gradYearCtrl = TextEditingController();

  final _interestsCtrl = TextEditingController();
  final _fieldsCtrl = TextEditingController();
  final _initialCareerCtrl = TextEditingController();

  final _studyGoalCtrl = TextEditingController();
  final _aspirationCtrl = TextEditingController();
  final _shortGoalCtrl = TextEditingController();
  final _longGoalCtrl = TextEditingController();

  final _skillsCtrl = TextEditingController();
  final _projectsCtrl = TextEditingController();
  final _experienceCtrl = TextEditingController();
  final _certsCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadDraft();
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _locationCtrl.dispose();
    _bioCtrl.dispose();
    _schoolCtrl.dispose();
    _programCtrl.dispose();
    _gradYearCtrl.dispose();
    _interestsCtrl.dispose();
    _fieldsCtrl.dispose();
    _initialCareerCtrl.dispose();
    _studyGoalCtrl.dispose();
    _aspirationCtrl.dispose();
    _shortGoalCtrl.dispose();
    _longGoalCtrl.dispose();
    _skillsCtrl.dispose();
    _projectsCtrl.dispose();
    _experienceCtrl.dispose();
    _certsCtrl.dispose();
    super.dispose();
  }

  String get _classifiedStage {
    switch (_educationLevel) {
      case 'SMP':
        return 'EXPLORE';
      case 'SMA':
      case 'SMK':
      case 'MA':
        return 'PLAN';
      case 'MAHASISWA_AKHIR':
        return 'TRANSITION';
      default:
        return 'DEVELOP';
    }
  }

  Future<void> _loadDraft() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final profile = await widget.workspaceRepo.fetchOnboardingDraft();
      _nameCtrl.text = profile.fullName;
      _phoneCtrl.text = profile.phone;
      _locationCtrl.text = profile.location;
      _bioCtrl.text = profile.bio;
      _educationLevel = profile.educationLevel.isEmpty ? 'MAHASISWA' : profile.educationLevel;
      _schoolCtrl.text = profile.schoolName;
      _programCtrl.text = profile.studyProgram;
      _gradYearCtrl.text = profile.graduationYear?.toString() ?? '';
      _interestsCtrl.text = profile.interests;
      _fieldsCtrl.text = profile.preferredFields;
      _initialCareerCtrl.text = profile.initialCareerInterests;
      _studyGoalCtrl.text = profile.studyGoal;
      _aspirationCtrl.text = profile.careerAspiration;
      _shortGoalCtrl.text = profile.shortTermGoal;
      _longGoalCtrl.text = profile.longTermGoal;
      _skillsCtrl.text = profile.existingSkills;
      _projectsCtrl.text = profile.projectsSummary;
      _experienceCtrl.text = profile.experienceSummary;
      _certsCtrl.text = profile.certificationsSummary;
      _step = profile.onboardingStep.clamp(1, 6);
    } on ApiException catch (e) {
      _error = e.message;
    } catch (_) {
      _error = 'Gagal memuat draf onboarding.';
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Map<String, dynamic> _buildPayload(int nextStep) {
    final gradYear = int.tryParse(_gradYearCtrl.text.trim());
    return {
      'fullName': _nameCtrl.text.trim(),
      'phone': _phoneCtrl.text.trim(),
      'location': _locationCtrl.text.trim(),
      'bio': _bioCtrl.text.trim(),
      'educationLevel': _educationLevel,
      'schoolName': _schoolCtrl.text.trim(),
      'studyProgram': _programCtrl.text.trim(),
      'graduationYear': gradYear,
      'interests': _interestsCtrl.text.trim(),
      'preferredFields': _fieldsCtrl.text.trim(),
      'initialCareerInterests': _initialCareerCtrl.text.trim(),
      'studyGoal': _studyGoalCtrl.text.trim(),
      'careerAspiration': _aspirationCtrl.text.trim(),
      'shortTermGoal': _shortGoalCtrl.text.trim(),
      'longTermGoal': _longGoalCtrl.text.trim(),
      'existingSkills': _skillsCtrl.text.trim(),
      'projectsSummary': _projectsCtrl.text.trim(),
      'experienceSummary': _experienceCtrl.text.trim(),
      'certificationsSummary': _certsCtrl.text.trim(),
      'careerStage': _classifiedStage,
      'onboardingStep': nextStep,
    };
  }

  Future<void> _nextOrSubmit() async {
    setState(() {
      _saving = true;
      _error = null;
    });

    try {
      if (_step < 6) {
        final target = _step + 1;
        await widget.workspaceRepo.saveOnboardingStep(_buildPayload(target));
        if (mounted) setState(() => _step = target);
      } else {
        await widget.workspaceRepo.submitOnboarding(_buildPayload(6));
        widget.authRepo.markOnboardingCompleted(
          fullName: _nameCtrl.text.trim(),
          educationLevel: _educationLevel,
        );
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.locale,
      builder: (context, _) {
        final t = widget.locale.t;
        final titles = [
          t('1. Informasi Pribadi', '1. Personal Info'),
          t('2. Profil Pendidikan', '2. Education'),
          t('3. Minat Karier', '3. Career Interests'),
          t('4. Tujuan Karier', '4. Career Goals'),
          t('5. Skill & Pengalaman', '5. Skills & Experience'),
          t('6. Tinjauan & Kirim', '6. Review & Submit'),
        ];

        return Scaffold(
          appBar: AppBar(
            title: Text(t('Onboarding Profil', 'Profile Onboarding')),
            actions: [
              TextButton(
                onPressed: _saving ? null : () => widget.authRepo.logout(),
                child: Text(t('Keluar', 'Logout')),
              ),
            ],
          ),
          body: _loading
              ? const Center(child: CircularProgressIndicator())
              : Column(
                  children: [
                    LinearProgressIndicator(
                      value: _step / 6.0,
                      backgroundColor: AppColors.cobaltSoft,
                      color: AppColors.royalCobalt,
                    ),
                    Expanded(
                      child: SingleChildScrollView(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              titles[_step - 1],
                              style: const TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.w700,
                                color: AppColors.inkPrimary,
                              ),
                            ),
                            const SizedBox(height: 12),
                            if (_error != null) ...[
                              ErrorBanner(message: _error!, onRetry: _loadDraft),
                              const SizedBox(height: 12),
                            ],
                            if (_step == 1) ...[
                              TextField(
                                controller: _nameCtrl,
                                decoration: InputDecoration(labelText: t('Nama Lengkap', 'Full Name')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _phoneCtrl,
                                keyboardType: TextInputType.phone,
                                decoration: InputDecoration(labelText: t('Nomor Telepon', 'Phone Number')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _locationCtrl,
                                decoration: InputDecoration(labelText: t('Kota Domisili', 'City / Location')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _bioCtrl,
                                maxLines: 3,
                                decoration: InputDecoration(labelText: t('Ringkasan Diri', 'Short Bio')),
                              ),
                            ] else if (_step == 2) ...[
                              DropdownButtonFormField<String>(
                                initialValue: _educationLevel,
                                decoration: InputDecoration(labelText: t('Jenjang Pendidikan', 'Education Level')),
                                items: const [
                                  DropdownMenuItem(value: 'SMP', child: Text('SMP / MTs')),
                                  DropdownMenuItem(value: 'SMA', child: Text('SMA / MA')),
                                  DropdownMenuItem(value: 'SMK', child: Text('SMK Vokasi')),
                                  DropdownMenuItem(value: 'MAHASISWA', child: Text('Mahasiswa')),
                                  DropdownMenuItem(value: 'MAHASISWA_AKHIR', child: Text('Mahasiswa Akhir')),
                                ],
                                onChanged: (v) {
                                  if (v != null) setState(() => _educationLevel = v);
                                },
                              ),
                              const SizedBox(height: 10),
                              Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: AppColors.cobaltSoft,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  '${t('Tahap karier terklasifikasi', 'Classified Career Stage')}: $_classifiedStage',
                                  style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.royalCobalt,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _schoolCtrl,
                                decoration: InputDecoration(labelText: t('Sekolah / Universitas', 'School / University')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _programCtrl,
                                decoration: InputDecoration(labelText: t('Jurusan / Program Studi', 'Major / Program')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _gradYearCtrl,
                                keyboardType: TextInputType.number,
                                decoration: InputDecoration(labelText: t('Perkiraan Tahun Lulus', 'Graduation Year')),
                              ),
                            ] else if (_step == 3) ...[
                              TextField(
                                controller: _interestsCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(
                                  labelText: t('Area Minat Utama', 'Primary Interest Areas'),
                                  hintText: 'Contoh: Software Engineering, Data Analytics',
                                ),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _fieldsCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Bidang Profesi Pilihan', 'Preferred Fields')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _initialCareerCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Minat Profesi Awal', 'Initial Career Ideas')),
                              ),
                            ] else if (_step == 4) ...[
                              TextField(
                                controller: _studyGoalCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Tujuan Studi / Pembelajaran', 'Study Goals')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _aspirationCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Aspirasi Karier Utama', 'Career Aspiration')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _shortGoalCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Target Jangka Pendek (3-6 Bulan)', 'Short-Term Goal')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _longGoalCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Target Jangka Panjang', 'Long-Term Goal')),
                              ),
                            ] else if (_step == 5) ...[
                              TextField(
                                controller: _skillsCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(
                                  labelText: t('Keahlian Saat Ini (pisahkan koma)', 'Existing Skills'),
                                ),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _projectsCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Ringkasan Proyek', 'Projects Summary')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _experienceCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Pengalaman / Organisasi', 'Experiences')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _certsCtrl,
                                maxLines: 2,
                                decoration: InputDecoration(labelText: t('Sertifikasi (jika ada)', 'Certifications')),
                              ),
                            ] else ...[
                              Card(
                                child: Padding(
                                  padding: const EdgeInsets.all(16),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        _nameCtrl.text.trim(),
                                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                                      ),
                                      const SizedBox(height: 4),
                                      Text('$_educationLevel · $_classifiedStage'),
                                      if (_schoolCtrl.text.trim().isNotEmpty)
                                        Text('${_schoolCtrl.text.trim()} · ${_programCtrl.text.trim()}'),
                                      const Divider(height: 20),
                                      Text('${t('Minat', 'Interests')}: ${_interestsCtrl.text}'),
                                      Text('${t('Aspirasi', 'Aspiration')}: ${_aspirationCtrl.text}'),
                                      Text('${t('Keahlian', 'Skills')}: ${_skillsCtrl.text}'),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                    SafeArea(
                      top: false,
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
                        child: Row(
                          children: [
                            if (_step > 1)
                              Expanded(
                                child: OutlinedButton(
                                  onPressed: _saving ? null : () => setState(() => _step -= 1),
                                  child: Text(t('Sebelumnya', 'Back')),
                                ),
                              ),
                            if (_step > 1) const SizedBox(width: 12),
                            Expanded(
                              flex: 2,
                              child: FilledButton(
                                onPressed: _saving ? null : _nextOrSubmit,
                                child: _saving
                                    ? const SizedBox(
                                        width: 18,
                                        height: 18,
                                        child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                      )
                                    : Text(
                                        _step < 6
                                            ? t('Simpan & Lanjut', 'Save & Next')
                                            : t('Selesaikan Profil', 'Complete Onboarding'),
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
      },
    );
  }
}
