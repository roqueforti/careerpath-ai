import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/models/user_model.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/repositories/career_workspace_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({
    super.key,
    required this.authRepo,
    required this.workspaceRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final CareerWorkspaceRepository workspaceRepo;
  final LocaleController locale;

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  UserProfileDetail? _profile;
  UserAccountSettings _settings = const UserAccountSettings();
  bool _loading = true;
  bool _loggingOut = false;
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
        widget.workspaceRepo.fetchProfile(),
        widget.workspaceRepo.fetchSettings(),
      ]);
      if (mounted) {
        setState(() {
          _profile = results[0] as UserProfileDetail;
          _settings = results[1] as UserAccountSettings;
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _openEditProfileSheet() async {
    final p = _profile;
    if (p == null) return;
    final t = widget.locale.t;
    final nameCtrl = TextEditingController(text: p.fullName);
    final schoolCtrl = TextEditingController(text: p.schoolName);
    final majorCtrl = TextEditingController(text: p.studyProgram);
    final skillsCtrl = TextEditingController(text: p.existingSkills);
    bool saving = false;

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.fromLTRB(20, 20, 20, MediaQuery.of(ctx).viewInsets.bottom + 24),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t('Edit Profil Karier', 'Edit Profile'), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                const SizedBox(height: 12),
                TextField(controller: nameCtrl, decoration: InputDecoration(labelText: t('Nama Lengkap', 'Full Name'))),
                const SizedBox(height: 10),
                TextField(controller: schoolCtrl, decoration: InputDecoration(labelText: t('Sekolah / Kampus', 'School / University'))),
                const SizedBox(height: 10),
                TextField(controller: majorCtrl, decoration: InputDecoration(labelText: t('Jurusan / Prodi', 'Major'))),
                const SizedBox(height: 10),
                TextField(controller: skillsCtrl, maxLines: 2, decoration: InputDecoration(labelText: t('Keahlian', 'Skills'))),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: saving
                        ? null
                        : () async {
                            setModalState(() => saving = true);
                            try {
                              await widget.workspaceRepo.updateProfile({
                                'fullName': nameCtrl.text.trim(),
                                'schoolName': schoolCtrl.text.trim(),
                                'studyProgram': majorCtrl.text.trim(),
                                'existingSkills': skillsCtrl.text.trim(),
                              });
                              await widget.authRepo.refreshMe();
                              if (ctx.mounted) Navigator.pop(ctx);
                              _load();
                            } on ApiException catch (e) {
                              setModalState(() => saving = false);
                              if (mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
                              }
                            }
                          },
                    child: Text(t('Simpan Perubahan', 'Save Changes')),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _openPasswordDialog() async {
    final t = widget.locale.t;
    final oldCtrl = TextEditingController();
    final newCtrl = TextEditingController();
    bool saving = false;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          title: Text(t('Ubah Kata Sandi', 'Change Password')),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(controller: oldCtrl, obscureText: true, decoration: InputDecoration(labelText: t('Kata Sandi Lama', 'Current Password'))),
              const SizedBox(height: 10),
              TextField(controller: newCtrl, obscureText: true, decoration: InputDecoration(labelText: t('Kata Sandi Baru (min 8 huruf+angka)', 'New Password'))),
            ],
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: Text(t('Batal', 'Cancel'))),
            FilledButton(
              onPressed: saving
                  ? null
                  : () async {
                      setModalState(() => saving = true);
                      try {
                        await widget.workspaceRepo.changePassword(
                          oldPassword: oldCtrl.text,
                          newPassword: newCtrl.text,
                        );
                        if (ctx.mounted) Navigator.pop(ctx);
                        if (mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(content: Text(t('Kata sandi berhasil diperbarui.', 'Password updated.'))),
                          );
                        }
                      } on ApiException catch (e) {
                        setModalState(() => saving = false);
                        if (mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
                        }
                      }
                    },
              child: Text(t('Perbarui', 'Update')),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _confirmLogout() async {
    final t = widget.locale.t;
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(t('Konfirmasi Keluar Akun', 'Confirm Sign Out')),
        content: Text(
          t(
            'Sesi login Anda di server dan perangkat ini akan dicabut secara aman.',
            'Your server session and encrypted token on this device will be revoked.',
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(t('Batal', 'Cancel'))),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: FilledButton.styleFrom(backgroundColor: AppColors.crimsonSolid, foregroundColor: Colors.white),
            child: Text(t('Ya, Keluar', 'Sign Out')),
          ),
        ],
      ),
    );

    if (ok == true) {
      setState(() => _loggingOut = true);
      await widget.authRepo.logout();
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final p = _profile;

    return Scaffold(
      appBar: AppBar(
        title: Text(t('Akun & Pengaturan', 'Account & Settings')),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: LanguageTogglePill(locale: widget.locale),
          ),
        ],
      ),
      body: _loading
          ? AtmosphericBackdrop(
              imageAsset: 'assets/images/hero-careerpath-bg.jpg',
              imageOpacity: 0.34,
              child: KoriLoadingView(
                moodStep: 1,
                message: t('Kori sedang memuat profil & pengaturanmu…', 'Kori is loading your profile…'),
              ),
            )
          : _error != null && p == null
              ? Padding(
                  padding: const EdgeInsets.all(20),
                  child: ErrorBanner(message: _error!, onRetry: _load),
                )
              : AtmosphericBackdrop(
                  imageAsset: 'assets/images/hero-careerpath-bg.jpg',
                  imageOpacity: 0.34,
                  child: ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      KoriCompanionStrip(
                        badge: 'Kori · Akun',
                        moodStep: 6,
                        message: t(
                          'Pastikan data profil, preferensi AI, dan pengingat IDP selalu sesuai target terbarumu.',
                          'Keep your profile, AI context settings, and IDP reminders up to date.',
                        ),
                      ),
                      const SizedBox(height: 12),
                      if (p != null) ...[
                        MidnightGlassCard(
                          showAccentBar: true,
                          padding: const EdgeInsets.all(18),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  CircleAvatar(
                                    radius: 26,
                                    backgroundColor: AppColors.royalCobalt,
                                    child: Text(
                                      p.fullName.isNotEmpty ? p.fullName[0].toUpperCase() : 'U',
                                      style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700),
                                    ),
                                  ),
                                  const SizedBox(width: 14),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(p.fullName, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                                        Text(p.email, style: const TextStyle(fontSize: 12.5, color: AppColors.inkSecondary)),
                                        const SizedBox(height: 4),
                                        MaturityBadge(maturity: p.careerMaturity, score: p.careerMaturityScore),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                              const Divider(height: 22),
                              Text('${p.educationLevel} · ${p.schoolName.isNotEmpty ? p.schoolName : '-'}'),
                              if (p.studyProgram.isNotEmpty) Text(p.studyProgram, style: const TextStyle(color: AppColors.inkSecondary, fontSize: 12.5)),
                              const SizedBox(height: 12),
                              OutlinedButton.icon(
                                onPressed: _openEditProfileSheet,
                                icon: const Icon(Icons.edit_outlined, size: 17),
                                label: Text(t('Edit Profil Karier', 'Edit Profile')),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 14),
                      ],
                    Card(
                      child: Column(
                        children: [
                          SwitchListTile(
                            title: Text(t('Izinkan AI Membaca Konteks Profil', 'AI Context Sharing')),
                            value: _settings.aiContextEnabled,
                            onChanged: (v) async {
                              final next = UserAccountSettings(
                                preferredLanguage: _settings.preferredLanguage,
                                emailNotifications: _settings.emailNotifications,
                                deadlineReminders: _settings.deadlineReminders,
                                mentorNotifications: _settings.mentorNotifications,
                                opportunityAlerts: _settings.opportunityAlerts,
                                profileVisibility: _settings.profileVisibility,
                                aiContextEnabled: v,
                              );
                              setState(() => _settings = next);
                              await widget.workspaceRepo.updateSettings(next);
                            },
                          ),
                          const Divider(),
                          SwitchListTile(
                            title: Text(t('Pengingat Tenggat IDP', 'IDP Deadline Reminders')),
                            value: _settings.deadlineReminders,
                            onChanged: (v) async {
                              final next = UserAccountSettings(
                                preferredLanguage: _settings.preferredLanguage,
                                emailNotifications: _settings.emailNotifications,
                                deadlineReminders: v,
                                mentorNotifications: _settings.mentorNotifications,
                                opportunityAlerts: _settings.opportunityAlerts,
                                profileVisibility: _settings.profileVisibility,
                                aiContextEnabled: _settings.aiContextEnabled,
                              );
                              setState(() => _settings = next);
                              await widget.workspaceRepo.updateSettings(next);
                            },
                          ),
                          const Divider(),
                          ListTile(
                            leading: const Icon(Icons.lock_reset_rounded),
                            title: Text(t('Ubah Kata Sandi', 'Change Password')),
                            trailing: const Icon(Icons.chevron_right_rounded),
                            onTap: _openPasswordDialog,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton.icon(
                        onPressed: _loggingOut ? null : _confirmLogout,
                        style: FilledButton.styleFrom(
                          backgroundColor: AppColors.crimsonBg,
                          foregroundColor: AppColors.crimsonAlert,
                        ),
                        icon: _loggingOut
                            ? const SizedBox(
                                width: 18,
                                height: 18,
                                child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.crimsonAlert),
                              )
                            : const Icon(Icons.logout_rounded),
                        label: Text(t('Keluar dari Akun', 'Sign Out')),
                      ),
                    ),
                  ],
                ),
                ),
    );
  }
}
