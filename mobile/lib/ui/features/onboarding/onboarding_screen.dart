import 'dart:ui';

import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/repositories/career_workspace_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';
import 'onboarding_widgets.dart';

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
  String _location = '';
  String _bio = '';

  String _educationLevel = 'MAHASISWA';
  final _schoolCtrl = TextEditingController();
  String _studyProgram = '';
  int? _graduationYear;

  String _interests = '';
  String _preferredFields = '';
  String _initialCareerInterests = '';

  String _studyGoal = '';
  String _careerAspiration = '';
  String _shortTermGoal = '';
  String _longTermGoal = '';

  String _existingSkills = '';
  String _projectsSummary = '';
  String _experienceSummary = '';
  String _certificationsSummary = '';

  @override
  void initState() {
    super.initState();
    _loadDraft();
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _schoolCtrl.dispose();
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
      case 'UMUM':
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
      _location = profile.location;
      _bio = profile.bio;
      _educationLevel = profile.educationLevel.isEmpty ? 'MAHASISWA' : profile.educationLevel;
      _schoolCtrl.text = profile.schoolName;
      _studyProgram = profile.studyProgram;
      _graduationYear = profile.graduationYear;
      _interests = profile.interests;
      _preferredFields = profile.preferredFields;
      _initialCareerInterests = profile.initialCareerInterests;
      _studyGoal = profile.studyGoal;
      _careerAspiration = profile.careerAspiration;
      _shortTermGoal = profile.shortTermGoal;
      _longTermGoal = profile.longTermGoal;
      _existingSkills = profile.existingSkills;
      _projectsSummary = profile.projectsSummary;
      _experienceSummary = profile.experienceSummary;
      _certificationsSummary = profile.certificationsSummary;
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
    return {
      'fullName': _nameCtrl.text.trim(),
      'phone': _phoneCtrl.text.trim(),
      'location': _location.trim(),
      'bio': _bio.trim(),
      'educationLevel': _educationLevel,
      'schoolName': _schoolCtrl.text.trim(),
      'studyProgram': _studyProgram.trim(),
      'graduationYear': _graduationYear,
      'interests': _interests.trim(),
      'preferredFields': _preferredFields.trim(),
      'initialCareerInterests': _initialCareerInterests.trim(),
      'studyGoal': _studyGoal.trim(),
      'careerAspiration': _careerAspiration.trim(),
      'shortTermGoal': _shortTermGoal.trim(),
      'longTermGoal': _longTermGoal.trim(),
      'existingSkills': _existingSkills.trim(),
      'projectsSummary': _projectsSummary.trim(),
      'experienceSummary': _experienceSummary.trim(),
      'certificationsSummary': _certificationsSummary.trim(),
      'careerStage': _classifiedStage,
      'onboardingStep': nextStep,
    };
  }

  Future<void> _nextOrSubmit() async {
    if (_step == 1 && _nameCtrl.text.trim().length < 2) {
      setState(() {
        _error = widget.locale.t(
          'Nama lengkap minimal 2 karakter wajib diisi.',
          'Full name (min. 2 characters) is required.',
        );
      });
      return;
    }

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

  String get _backdropAsset {
    if (_step <= 2) return 'assets/images/hero-careerpath-bg.jpg';
    if (_step <= 4) return 'assets/images/stage-workbench-bg.jpg';
    return 'assets/images/stage-mentor-bg.jpg';
  }

  Future<void> _goToStep(int targetStep) async {
    if (targetStep == _step || _saving) return;
    if (_step == 1 && targetStep > 1 && _nameCtrl.text.trim().length < 2) {
      setState(() {
        _error = widget.locale.t(
          'Nama lengkap minimal 2 karakter wajib diisi.',
          'Full name (min. 2 characters) is required.',
        );
      });
      return;
    }
    setState(() {
      _saving = true;
      _error = null;
    });
    try {
      await widget.workspaceRepo.saveOnboardingStep(_buildPayload(targetStep));
      if (mounted) setState(() => _step = targetStep);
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
        final customLabel = t('Lainnya (Tulis Sendiri)', 'Other (Write Custom)');
        final titles = [
          t('1. Informasi Pribadi', '1. Personal Info'),
          t('2. Profil Pendidikan', '2. Education'),
          t('3. Minat Karier', '3. Career Interests'),
          t('4. Tujuan Karier', '4. Career Goals'),
          t('5. Skill & Pengalaman', '5. Skills & Experience'),
          t('6. Tinjauan & Kirim', '6. Review & Submit'),
        ];

        final cities = [
          'Jakarta',
          'Bandung',
          'Surabaya',
          'Malang',
          'Yogyakarta',
          'Semarang',
          'Medan',
          'Makassar',
          'Denpasar',
        ];
        final bioPresets = [
          t(
            'Pelajar aktif yang sedang mengeksplorasi minat & jurusan',
            'Active student exploring interests and majors',
          ),
          t(
            'Siswa SMA/SMK yang menyiapkan studi lanjut atau karier vokasi',
            'High school student preparing for university or vocational track',
          ),
          t(
            'Mahasiswa yang fokus membangun portofolio dan kesiapan magang',
            'University student building portfolio and internship readiness',
          ),
          t(
            'Fresh graduate / lulusan yang menyiapkan transisi kerja',
            'Fresh graduate preparing for industry transition',
          ),
        ];
        final programPresets = [
          'IPA / Saintek',
          'IPS / Soshum',
          'Teknik Komputer & Jaringan (TKJ)',
          'Rekayasa Perangkat Lunak (RPL)',
          'Teknik Informatika / Ilmu Komputer',
          'Sistem Informasi / Bisnis Digital',
          'Desain Komunikasi Visual (DKV)',
          'Manajemen / Bisnis / Akuntansi',
          'Teknik Elektro / Mesin / Industri',
          'Kedokteran / Keperawatan / Kesehatan',
          'Pendidikan / Keguruan',
          t('Umum / Belum Memilih Jurusan', 'General / Undecided'),
        ];
        final interestPresets = [
          'Teknologi & Rekayasa Perangkat Lunak',
          'Data, Kecerdasan Buatan & Analitik',
          'Desain Produk, UI/UX & Kreatif Digital',
          'Bisnis, Manajemen & Kewirausahaan',
          'Keuangan, Perbankan & Akuntansi',
          'Teknik Industri, Energi & Manufaktur',
          'Kesehatan, Bioteknologi & Farmasi',
          'Pendidikan, Psikologi & Layanan Sosial',
          'Komunikasi, Media & Pemasaran Digital',
        ];
        final fieldPresets = [
          'Software & Web Engineering',
          'Data Analytics & Machine Learning',
          'UI/UX Design & Product Management',
          'Cybersecurity & Cloud Infrastructure',
          'Digital Marketing & Business Growth',
          'Finance, Auditing & Consulting',
          'Industrial & Systems Engineering',
          'Education, Research & Counseling',
        ];
        final explorationPresets = [
          t(
            'Membangun aplikasi, sistem digital, atau produk teknologi',
            'Building applications, digital systems, or tech products',
          ),
          t(
            'Menganalisis data, riset, dan pemecahan masalah kompleks',
            'Analyzing data, research, and complex problem solving',
          ),
          t(
            'Merancang visual, pengalaman pengguna, dan konten kreatif',
            'Designing visuals, user experience, and creative content',
          ),
          t(
            'Memimpin tim, mengelola bisnis, atau merancang strategi',
            'Leading teams, managing business, or strategic planning',
          ),
          t(
            'Membantu orang lain melalui edukasi, konseling, atau layanan',
            'Helping people through education, counseling, or service',
          ),
        ];
        final studyGoalPresets = [
          t(
            'Memahami fondasi bidang karier dan memilih jurusan yang tepat',
            'Understand career foundations and select the right major',
          ),
          t(
            'Menguasai keterampilan teknis utama melalui proyek terstruktur',
            'Master core technical skills through structured projects',
          ),
          t(
            'Mempersiapkan seleksi PTN, beasiswa, atau program unggulan',
            'Prepare for university admission or scholarship programs',
          ),
          t(
            'Memperdalam spesialisasi untuk tugas akhir dan sertifikasi profesi',
            'Deepen specialization for final thesis and certifications',
          ),
        ];
        final aspirationPresets = [
          'Software / Full-Stack Product Engineer',
          'Data Analyst / Data Scientist',
          'UI/UX Designer / Product Manager',
          'Business Analyst / Finance Specialist',
          'Industrial / Systems Engineer',
          'Educator / Career Counselor / Researcher',
          'Digital Entrepreneur / Tech Founder',
        ];
        final shortGoalPresets = [
          t(
            'Menuntaskan asesmen RIASEC dan memilih 1 target profesi utama',
            'Finish RIASEC assessment and pick 1 primary career target',
          ),
          t(
            'Menyelesaikan rencana belajar IDP dan 1 hingga 2 proyek portofolio',
            'Complete IDP milestones and 1 to 2 portfolio projects',
          ),
          t(
            'Meraih sertifikasi keahlian dan mendaftar magang atau beasiswa',
            'Earn skill certification and apply for internships or scholarships',
          ),
          t(
            'Memperkuat nilai akademik serta aktif di organisasi atau lomba',
            'Improve academic scores and join student clubs or competitions',
          ),
        ];
        final longGoalPresets = [
          t(
            'Diterima magang atau bekerja di perusahaan teknologi dan industri',
            'Secure internship or full-time engineering/industry role',
          ),
          t(
            'Lolos program studi atau beasiswa universitas impian',
            'Admitted to target university program or scholarship',
          ),
          t(
            'Memiliki Skill Passport lengkap yang divalidasi pembimbing',
            'Build advisor-verified Skill Passport ready for hiring',
          ),
          t(
            'Membangun inovasi atau usaha digital mandiri yang berkelanjutan',
            'Launch independent digital innovation or venture',
          ),
        ];
        final projectPresets = [
          t('Belum ada proyek (siap mulai dari modul DEVELOP)', 'No projects yet (ready to start in DEVELOP)'),
          t('Proyek tugas sekolah atau kuliah berbasis tim', 'Team school or university coursework project'),
          t('Proyek website, aplikasi, desain, atau riset mandiri', 'Independent website, app, design, or research project'),
          t('Karya kompetisi, hackathon, atau karya ilmiah', 'Competition, hackathon, or scientific paper output'),
        ];
        final experiencePresets = [
          t('Belum ada pengalaman formal (baru mulai membangun)', 'No formal experience yet (just getting started)'),
          t('Aktif di OSIS, Himpunan Mahasiswa, atau UKM kampus', 'Active in student council or campus organizations'),
          t('Pernah menjadi panitia acara atau mengikuti perlombaan', 'Event committee or competition participant'),
          t('Pernah mengikuti magang, PKL, atau kerja lepas', 'Completed internship, vocational placement, or freelance'),
        ];
        final certPresets = [
          t('Belum memiliki sertifikasi resmi', 'No official certifications yet'),
          t('Sertifikasi Kompetensi Kejuruan / BNSP / LSP', 'Vocational / BNSP Competency Certification'),
          t('Sertifikat Kursus Online (Dicoding, Coursera, Google)', 'Online Course Certificate (Dicoding, Coursera, Google)'),
          t('Sertifikat Bootcamp, Pelatihan, atau Olimpiade', 'Bootcamp, Workshop, or Olympiad Certificate'),
        ];

        final gradYears = List<int>.generate(10, (i) => 2024 + i);

        final shortLabels = [
          t('Pribadi', 'Bio'),
          t('Studi', 'Study'),
          t('Minat', 'Interest'),
          t('Tujuan', 'Goals'),
          t('Skill', 'Skills'),
          t('Selesai', 'Review'),
        ];

        final stepIcons = [
          Icons.person_outline_rounded,
          Icons.school_outlined,
          Icons.explore_outlined,
          Icons.flag_outlined,
          Icons.workspace_premium_outlined,
          Icons.verified_outlined,
        ];

        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          extendBodyBehindAppBar: true,
          appBar: AppBar(
            backgroundColor: Colors.transparent,
            surfaceTintColor: Colors.transparent,
            elevation: 0,
            title: Row(
              children: [
                Text(t('Profil Awal', 'Onboarding')),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.royalCobalt.withValues(alpha: 0.35),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: AppColors.skyAccent.withValues(alpha: 0.4)),
                  ),
                  child: Text(
                    '$_step/6 · $_classifiedStage',
                    style: const TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w700,
                      color: AppColors.warmAmber,
                    ),
                  ),
                ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: _saving ? null : () => widget.authRepo.logout(),
                child: Text(t('Keluar', 'Logout')),
              ),
            ],
          ),
          body: _loading
              ? AtmosphericBackdrop(
                  imageAsset: _backdropAsset,
                  imageOpacity: 0.48,
                  child: KoriLoadingView(
                    moodStep: 1,
                    message: t(
                      'Kori sedang menyiapkan panduan profilmu…',
                      'Kori is preparing your onboarding guide…',
                    ),
                  ),
                )
              : AtmosphericBackdrop(
                  imageAsset: _backdropAsset,
                  imageOpacity: 0.56,
                  child: Stack(
                    children: [
                      Positioned(
                        top: 0,
                        right: 0,
                        child: CompassCornerMotif(step: _step),
                      ),
                      SafeArea(
                        bottom: false,
                        child: Column(
                          children: [
                            Padding(
                              padding: const EdgeInsets.fromLTRB(18, 6, 18, 10),
                              child: JourneyRouteStepper(
                                currentStep: _step,
                                labels: shortLabels,
                                onSelectStep: _goToStep,
                              ),
                            ),
                            Expanded(
                              child: SingleChildScrollView(
                                padding: const EdgeInsets.fromLTRB(16, 4, 16, 20),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    OnboardingMascotGuide(
                                      step: _step,
                                      careerStage: _classifiedStage,
                                      locale: widget.locale,
                                    ),
                                    const SizedBox(height: 14),
                                    MidnightGlassCard(
                                      padding: const EdgeInsets.fromLTRB(18, 18, 18, 20),
                                      borderRadius: 22,
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Container(
                                                width: 34,
                                                height: 34,
                                                decoration: BoxDecoration(
                                                  color: AppColors.royalCobalt.withValues(alpha: 0.25),
                                                  borderRadius: BorderRadius.circular(10),
                                                  border: Border.all(
                                                    color: AppColors.skyAccent.withValues(alpha: 0.35),
                                                  ),
                                                ),
                                                child: Icon(
                                                  stepIcons[_step - 1],
                                                  size: 18,
                                                  color: AppColors.skyAccent,
                                                ),
                                              ),
                                              const SizedBox(width: 10),
                                              Expanded(
                                                child: Text(
                                                  titles[_step - 1],
                                                  style: const TextStyle(
                                                    fontSize: 17.5,
                                                    fontWeight: FontWeight.w700,
                                                    color: Colors.white,
                                                  ),
                                                ),
                                              ),
                                            ],
                                          ),
                                          const SizedBox(height: 14),
                                          if (_error != null) ...[
                                            ErrorBanner(message: _error!, onRetry: _loadDraft),
                                            const SizedBox(height: 14),
                                          ],
                            if (_step == 1) ...[
                              TextField(
                                controller: _nameCtrl,
                                decoration: InputDecoration(labelText: t('Nama Lengkap *', 'Full Name *')),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _phoneCtrl,
                                keyboardType: TextInputType.phone,
                                decoration: InputDecoration(
                                  labelText: t('Nomor Telepon / WhatsApp', 'Phone Number'),
                                  hintText: '0812xxxxxxxx',
                                ),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Kota Domisili', 'City / Location'),
                                selectHint: t('Pilih kota Anda', 'Select your city'),
                                value: _location,
                                options: cities,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis nama kota / kabupaten', 'Enter city / regency'),
                                onChanged: (v) => setState(() => _location = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Ringkasan Latar Belakang', 'Short Bio Summary'),
                                selectHint: t('Pilih deskripsi diri yang paling sesuai', 'Pick closest summary'),
                                value: _bio,
                                options: bioPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis ringkasan singkat tentang dirimu', 'Write your short bio'),
                                onChanged: (v) => setState(() => _bio = v),
                              ),
                            ] else if (_step == 2) ...[
                              DropdownButtonFormField<String>(
                                initialValue: _educationLevel,
                                decoration: InputDecoration(labelText: t('Jenjang Pendidikan', 'Education Level')),
                                items: const [
                                  DropdownMenuItem(value: 'SMP', child: Text('SMP / MTs (EXPLORE)')),
                                  DropdownMenuItem(value: 'SMA', child: Text('SMA (PLAN)')),
                                  DropdownMenuItem(value: 'SMK', child: Text('SMK Vokasi (PLAN)')),
                                  DropdownMenuItem(value: 'MA', child: Text('MA (PLAN)')),
                                  DropdownMenuItem(value: 'MAHASISWA', child: Text('Mahasiswa (DEVELOP)')),
                                  DropdownMenuItem(value: 'MAHASISWA_AKHIR', child: Text('Mahasiswa Akhir (TRANSITION)')),
                                  DropdownMenuItem(value: 'UMUM', child: Text('Lulusan / Umum (TRANSITION)')),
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
                                    color: AppColors.skyAccent,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 12),
                              TextField(
                                controller: _schoolCtrl,
                                decoration: InputDecoration(
                                  labelText: t('Sekolah / Universitas', 'School / University'),
                                  hintText: t('Contoh: Politeknik Negeri Malang / SMAN 1', 'e.g. State University / High School'),
                                ),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Jurusan / Program Studi', 'Major / Study Program'),
                                selectHint: t('Pilih jurusan atau peminatan', 'Select major or track'),
                                value: _studyProgram,
                                options: programPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis nama jurusan / prodi', 'Enter major name'),
                                onChanged: (v) => setState(() => _studyProgram = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownButtonFormField<int>(
                                initialValue: gradYears.contains(_graduationYear) ? _graduationYear : null,
                                decoration: InputDecoration(
                                  labelText: t('Perkiraan Tahun Lulus', 'Expected Graduation Year'),
                                  hintText: t('Pilih tahun lulus', 'Select year'),
                                ),
                                items: gradYears
                                    .map((yr) => DropdownMenuItem<int>(value: yr, child: Text('$yr')))
                                    .toList(),
                                onChanged: (v) => setState(() => _graduationYear = v),
                              ),
                            ] else if (_step == 3) ...[
                              DropdownWithCustomField(
                                label: t('Area Minat Utama', 'Primary Interest Area'),
                                selectHint: t('Pilih bidang minat utama', 'Select primary interest'),
                                value: _interests,
                                options: interestPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis area minatmu', 'Enter your interest area'),
                                onChanged: (v) => setState(() => _interests = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Bidang Profesi Pilihan', 'Preferred Career Field'),
                                selectHint: t('Pilih bidang profesi yang diinginkan', 'Select preferred field'),
                                value: _preferredFields,
                                options: fieldPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis bidang profesi', 'Enter preferred field'),
                                onChanged: (v) => setState(() => _preferredFields = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Ketertarikan Karier Awal', 'Initial Career Focus'),
                                selectHint: t('Pilih aktivitas kerja yang paling menarik', 'Pick what excites you most'),
                                value: _initialCareerInterests,
                                options: explorationPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis ide karier awalmu', 'Describe your initial career idea'),
                                onChanged: (v) => setState(() => _initialCareerInterests = v),
                              ),
                            ] else if (_step == 4) ...[
                              DropdownWithCustomField(
                                label: t('Tujuan Studi / Pembelajaran', 'Study Goal'),
                                selectHint: t('Pilih fokus belajar utamamu', 'Select study goal'),
                                value: _studyGoal,
                                options: studyGoalPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis tujuan studimu', 'Enter study goal'),
                                onChanged: (v) => setState(() => _studyGoal = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Aspirasi Karier Utama', 'Career Aspiration'),
                                selectHint: t('Pilih peran karier jangka panjang', 'Select career aspiration'),
                                value: _careerAspiration,
                                options: aspirationPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis aspirasi kariermu', 'Enter career aspiration'),
                                onChanged: (v) => setState(() => _careerAspiration = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Target Jangka Pendek (3–6 Bulan)', 'Short-Term Goal (3–6 Months)'),
                                selectHint: t('Pilih target terdekatmu', 'Select short-term target'),
                                value: _shortTermGoal,
                                options: shortGoalPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis target 3–6 bulanmu', 'Enter short-term goal'),
                                onChanged: (v) => setState(() => _shortTermGoal = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Target Jangka Panjang (1–3 Tahun)', 'Long-Term Goal (1–3 Years)'),
                                selectHint: t('Pilih visi 1–3 tahun ke depan', 'Select long-term goal'),
                                value: _longTermGoal,
                                options: longGoalPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis target jangka panjangmu', 'Enter long-term goal'),
                                onChanged: (v) => setState(() => _longTermGoal = v),
                              ),
                            ] else if (_step == 5) ...[
                              SkillPresetChips(
                                label: t('Pilih Keahlian yang Sudah Dimiliki', 'Select Existing Skills'),
                                value: _existingSkills,
                                presets: const [
                                  'Python',
                                  'JavaScript / TypeScript',
                                  'SQL & Database',
                                  'UI/UX & Figma',
                                  'Analisis Data / Excel',
                                  'Desain Grafis / Video',
                                  'Public Speaking',
                                  'Kepemimpinan Tim',
                                  'Manajemen Proyek',
                                ],
                                customHint: t('Tambah keahlian lain lalu tekan +', 'Add another skill and tap +'),
                                onChanged: (v) => setState(() => _existingSkills = v),
                              ),
                              const SizedBox(height: 14),
                              DropdownWithCustomField(
                                label: t('Ringkasan Proyek', 'Projects Summary'),
                                selectHint: t('Pilih riwayat proyek saat ini', 'Select project status'),
                                value: _projectsSummary,
                                options: projectPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Ceritakan proyek yang pernah dibuat', 'Describe your projects'),
                                onChanged: (v) => setState(() => _projectsSummary = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Pengalaman / Organisasi', 'Experiences & Orgs'),
                                selectHint: t('Pilih pengalaman utamamu', 'Select main experience'),
                                value: _experienceSummary,
                                options: experiencePresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis pengalaman organisasi / magang', 'Describe your experience'),
                                onChanged: (v) => setState(() => _experienceSummary = v),
                              ),
                              const SizedBox(height: 12),
                              DropdownWithCustomField(
                                label: t('Sertifikasi (Jika Ada)', 'Certifications (Optional)'),
                                selectHint: t('Pilih jenis sertifikasi atau belum ada', 'Select certification status'),
                                value: _certificationsSummary,
                                options: certPresets,
                                customOptionLabel: customLabel,
                                customHint: t('Tulis nama sertifikasi', 'Enter certification title'),
                                onChanged: (v) => setState(() => _certificationsSummary = v),
                              ),
                            ] else ...[
                              ReviewDossierSection(
                                stepNum: 1,
                                title: t('Data Pribadi', 'Personal Info'),
                                icon: Icons.person_outline_rounded,
                                editLabel: t('Ubah', 'Edit'),
                                onEdit: () => setState(() => _step = 1),
                                rows: [
                                  (t('Nama', 'Name'), _nameCtrl.text.trim()),
                                  (t('Domisili', 'City'), _location),
                                  (t('Telepon', 'Phone'), _phoneCtrl.text.trim()),
                                ],
                              ),
                              ReviewDossierSection(
                                stepNum: 2,
                                title: t('Pendidikan & Tahap', 'Education & Stage'),
                                icon: Icons.school_outlined,
                                editLabel: t('Ubah', 'Edit'),
                                onEdit: () => setState(() => _step = 2),
                                rows: [
                                  (t('Jenjang', 'Level'), '$_educationLevel · $_classifiedStage'),
                                  (t('Institusi', 'School'), _schoolCtrl.text.trim()),
                                  (t('Jurusan', 'Major'), '$_studyProgram (${_graduationYear ?? '-'})'),
                                ],
                              ),
                              ReviewDossierSection(
                                stepNum: 3,
                                title: t('Minat & Fokus', 'Career Interests'),
                                icon: Icons.explore_outlined,
                                editLabel: t('Ubah', 'Edit'),
                                onEdit: () => setState(() => _step = 3),
                                rows: [
                                  (t('Area Minat', 'Interests'), _interests),
                                  (t('Bidang', 'Fields'), _preferredFields),
                                ],
                              ),
                              ReviewDossierSection(
                                stepNum: 4,
                                title: t('Tujuan Karier', 'Career Goals'),
                                icon: Icons.flag_outlined,
                                editLabel: t('Ubah', 'Edit'),
                                onEdit: () => setState(() => _step = 4),
                                rows: [
                                  (t('Aspirasi', 'Aspiration'), _careerAspiration),
                                  (t('Target 3-6B', 'Short-Term'), _shortTermGoal),
                                ],
                              ),
                              ReviewDossierSection(
                                stepNum: 5,
                                title: t('Skill & Karya', 'Skills & Exp'),
                                icon: Icons.workspace_premium_outlined,
                                editLabel: t('Ubah', 'Edit'),
                                onEdit: () => setState(() => _step = 5),
                                rows: [
                                  (t('Keahlian', 'Skills'), _existingSkills),
                                  (t('Proyek', 'Projects'), _projectsSummary),
                                ],
                              ),
                            ],
                          ],
                        ),
                      ),
                                  ],
                                ),
                              ),
                            ),
                            ClipRect(
                              child: BackdropFilter(
                                filter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
                                child: Container(
                                  padding: EdgeInsets.fromLTRB(
                                    18,
                                    12,
                                    18,
                                    MediaQuery.paddingOf(context).bottom + 14,
                                  ),
                                  decoration: BoxDecoration(
                                    color: AppColors.midnightCanvas.withValues(alpha: 0.84),
                                    border: Border(
                                      top: BorderSide(color: Colors.white.withValues(alpha: 0.12)),
                                    ),
                                  ),
                                  child: Row(
                                    children: [
                                      if (_step > 1)
                                        Expanded(
                                          child: OutlinedButton(
                                            onPressed: _saving ? null : () => setState(() => _step -= 1),
                                            style: OutlinedButton.styleFrom(
                                              foregroundColor: Colors.white,
                                              side: BorderSide(color: Colors.white.withValues(alpha: 0.24)),
                                            ),
                                            child: Text(t('Sebelumnya', 'Back')),
                                          ),
                                        ),
                                      if (_step > 1) const SizedBox(width: 12),
                                      Expanded(
                                        flex: 2,
                                        child: FilledButton(
                                          onPressed: _saving ? null : _nextOrSubmit,
                                          style: FilledButton.styleFrom(
                                            backgroundColor: const Color(0xFFEFF6FF),
                                            foregroundColor: AppColors.midnightCanvas,
                                          ),
                                          child: _saving
                                              ? const SizedBox(
                                                  width: 18,
                                                  height: 18,
                                                  child: CircularProgressIndicator(
                                                    strokeWidth: 2,
                                                    color: AppColors.midnightCanvas,
                                                  ),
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
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
        );
      },
    );
  }
}
