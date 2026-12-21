import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/config/app_config.dart';
import '../../../core/l10n/app_strings.dart';
import '../../../core/network/api_client.dart';
import '../../../core/theme/app_theme.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../core/widgets/careerpath_widgets.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({
    super.key,
    required this.authRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final LocaleController locale;

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();

  bool _obscure = true;
  bool _submitting = false;
  String? _error;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _submitting = true;
      _error = null;
    });

    try {
      await widget.authRepo.login(
        email: _emailCtrl.text,
        password: _passwordCtrl.text,
      );
    } on ApiException catch (e) {
      if (mounted) {
        final suffix = e.remainingAttempts != null
            ? ' (Sisa percobaan: ${e.remainingAttempts})'
            : '';
        setState(() => _error = '${e.message}$suffix');
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Gagal terhubung ke server autentikasi.');
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.locale,
      builder: (context, _) {
        final t = widget.locale.t;
        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          appBar: AppBar(
            backgroundColor: const Color(0xFF09111F),
            surfaceTintColor: Colors.transparent,
            elevation: 0,
            titleSpacing: 0,
            title: const CareerPathBrandMark(dark: true, size: 28),
            actions: [
              Padding(
                padding: const EdgeInsets.only(right: 16),
                child: LanguageTogglePill(locale: widget.locale, dark: true),
              ),
            ],
          ),
          body: AtmosphericBackdrop(
            imageAsset: 'assets/images/hero-careerpath-bg.jpg',
            imageOpacity: 0.56,
            child: SafeArea(
              top: false,
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 440),
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(20, 10, 20, 28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t('Masuk ke akun Anda', 'Sign in to CareerPath'),
                          style: const TextStyle(
                            fontSize: 26,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.6,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          t(
                            'Lanjutkan asesmen RIASEC, rencana IDP, dan portofolio Skill Passport Anda.',
                            'Resume your RIASEC assessments, IDP milestones, and Skill Passport.',
                          ),
                          style: TextStyle(
                            fontSize: 13,
                            height: 1.45,
                            color: Colors.white.withValues(alpha: 0.76),
                          ),
                        ),
                        const SizedBox(height: 14),
                        KoriCompanionStrip(
                          badge: 'Kori · Welcome Back',
                          moodStep: 6,
                          seamless: true,
                          message: t(
                            'Senang melihatmu lagi! Masuk pakai Google atau email untuk lanjut.',
                            'Great to see you again! Sign in with Google or email to continue.',
                          ),
                        ),
                        const SizedBox(height: 16),
                        MidnightGlassCard(
                          padding: const EdgeInsets.fromLTRB(20, 20, 20, 20),
                          borderRadius: 20,
                          child: Form(
                            key: _formKey,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (_error != null) ...[
                                  ErrorBanner(message: _error!),
                                  const SizedBox(height: 14),
                                ],
                                _GoogleAuthButton(
                                  authRepo: widget.authRepo,
                                  locale: widget.locale,
                                  source: 'login',
                                  onError: (msg) => setState(() => _error = msg),
                                ),
                                Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 14),
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: Divider(color: Colors.white.withValues(alpha: 0.12)),
                                      ),
                                      Padding(
                                        padding: const EdgeInsets.symmetric(horizontal: 12),
                                        child: Text(
                                          t('atau masuk dengan email', 'or sign in with email'),
                                          style: TextStyle(
                                            fontSize: 11.5,
                                            color: Colors.white.withValues(alpha: 0.55),
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        child: Divider(color: Colors.white.withValues(alpha: 0.12)),
                                      ),
                                    ],
                                  ),
                                ),
                                TextFormField(
                                  controller: _emailCtrl,
                                  keyboardType: TextInputType.emailAddress,
                                  textInputAction: TextInputAction.next,
                                  decoration: InputDecoration(
                                    labelText: t('Alamat Email', 'Email Address'),
                                    hintText: 'nama@kampus.ac.id',
                                    prefixIcon: const Icon(Icons.mail_outline_rounded, size: 20),
                                  ),
                                  validator: (v) {
                                    if (v == null || !v.contains('@')) {
                                      return t('Masukkan alamat email yang valid.', 'Enter a valid email.');
                                    }
                                    return null;
                                  },
                                ),
                                const SizedBox(height: 12),
                                TextFormField(
                                  controller: _passwordCtrl,
                                  obscureText: _obscure,
                                  textInputAction: TextInputAction.done,
                                  onFieldSubmitted: (_) => _submitting ? null : _submit(),
                                  decoration: InputDecoration(
                                    labelText: t('Kata Sandi', 'Password'),
                                    prefixIcon: const Icon(Icons.lock_outline_rounded, size: 20),
                                    suffixIcon: IconButton(
                                      onPressed: () => setState(() => _obscure = !_obscure),
                                      icon: Icon(
                                        _obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                                        size: 20,
                                      ),
                                    ),
                                  ),
                                  validator: (v) {
                                    if (v == null || v.isEmpty) {
                                      return t('Kata sandi wajib diisi.', 'Password is required.');
                                    }
                                    return null;
                                  },
                                ),
                                Align(
                                  alignment: Alignment.centerRight,
                                  child: TextButton(
                                    onPressed: () => context.push('/forgot-password'),
                                    style: TextButton.styleFrom(
                                      foregroundColor: AppColors.skyAccent,
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                                    ),
                                    child: Text(t('Lupa kata sandi?', 'Forgot password?')),
                                  ),
                                ),
                                const SizedBox(height: 6),
                                SizedBox(
                                  width: double.infinity,
                                  child: FilledButton(
                                    onPressed: _submitting ? null : _submit,
                                    style: FilledButton.styleFrom(
                                      minimumSize: const Size(0, 50),
                                      backgroundColor: const Color(0xFF0640E5),
                                      foregroundColor: Colors.white,
                                      side: BorderSide(
                                        color: AppColors.skyAccent.withValues(alpha: 0.42),
                                      ),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(14),
                                      ),
                                    ),
                                    child: _submitting
                                        ? const SizedBox(
                                            width: 20,
                                            height: 20,
                                            child: CircularProgressIndicator(
                                              strokeWidth: 2,
                                              color: Colors.white,
                                            ),
                                          )
                                        : Text(t('Masuk Sekarang', 'Sign In')),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 18),
                        Center(
                          child: Wrap(
                            alignment: WrapAlignment.center,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              Text(
                                t('Belum memiliki akun?', 'New to CareerPath?'),
                                style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                              ),
                              TextButton(
                                onPressed: () => context.pushReplacement('/register'),
                                style: TextButton.styleFrom(foregroundColor: AppColors.skyAccent),
                                child: Text(t('Daftar gratis', 'Create account')),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({
    super.key,
    required this.authRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final LocaleController locale;

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _instCodeCtrl = TextEditingController();

  String _educationLevel = 'MAHASISWA';
  bool _obscure = true;
  bool _showInstitutionField = false;
  bool _submitting = false;
  String? _error;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    _instCodeCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() {
      _submitting = true;
      _error = null;
    });

    try {
      await widget.authRepo.register(
        fullName: _nameCtrl.text,
        email: _emailCtrl.text,
        password: _passwordCtrl.text,
        educationLevel: _educationLevel,
        institutionCode: _instCodeCtrl.text,
      );
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } catch (_) {
      if (mounted) setState(() => _error = 'Gagal memproses pendaftaran akun.');
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.locale,
      builder: (context, _) {
        final t = widget.locale.t;
        return Scaffold(
          backgroundColor: AppColors.midnightCanvas,
          appBar: AppBar(
            backgroundColor: const Color(0xFF09111F),
            surfaceTintColor: Colors.transparent,
            elevation: 0,
            titleSpacing: 0,
            title: const CareerPathBrandMark(dark: true, size: 28),
            actions: [
              Padding(
                padding: const EdgeInsets.only(right: 16),
                child: LanguageTogglePill(locale: widget.locale, dark: true),
              ),
            ],
          ),
          body: AtmosphericBackdrop(
            imageAsset: 'assets/images/stage-mentor-bg.jpg',
            imageOpacity: 0.54,
            child: SafeArea(
              top: false,
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 440),
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(20, 10, 20, 28),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t('Buat Akun CareerPath', 'Create CareerPath Account'),
                          style: const TextStyle(
                            fontSize: 26,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.6,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          t(
                            'Aktifkan asesmen RIASEC, peta okupasi, dan Skill Passport dalam satu akun.',
                            'Unlock RIASEC testing, career mapping, and your Skill Passport.',
                          ),
                          style: TextStyle(
                            fontSize: 13,
                            height: 1.45,
                            color: Colors.white.withValues(alpha: 0.76),
                          ),
                        ),
                        const SizedBox(height: 14),
                        KoriCompanionStrip(
                          badge: 'Kori · Navigator',
                          moodStep: 1,
                          seamless: true,
                          message: t(
                            'Daftar cepat lewat Google atau email, lalu Kori akan memandumu mengisi profil awal.',
                            'Sign up via Google or email, and Kori will guide your initial profile.',
                          ),
                        ),
                        const SizedBox(height: 16),
                        MidnightGlassCard(
                          padding: const EdgeInsets.fromLTRB(20, 20, 20, 20),
                          borderRadius: 20,
                          child: Form(
                            key: _formKey,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                if (_error != null) ...[
                                  ErrorBanner(message: _error!),
                                  const SizedBox(height: 14),
                                ],
                                _GoogleAuthButton(
                                  authRepo: widget.authRepo,
                                  locale: widget.locale,
                                  source: 'register',
                                  educationLevel: _educationLevel,
                                  onError: (msg) => setState(() => _error = msg),
                                ),
                                Padding(
                                  padding: const EdgeInsets.symmetric(vertical: 14),
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: Divider(color: Colors.white.withValues(alpha: 0.12)),
                                      ),
                                      Padding(
                                        padding: const EdgeInsets.symmetric(horizontal: 12),
                                        child: Text(
                                          t('atau daftar dengan email', 'or sign up with email'),
                                          style: TextStyle(
                                            fontSize: 11.5,
                                            color: Colors.white.withValues(alpha: 0.55),
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        child: Divider(color: Colors.white.withValues(alpha: 0.12)),
                                      ),
                                    ],
                                  ),
                                ),
                                TextFormField(
                                  controller: _nameCtrl,
                                  textInputAction: TextInputAction.next,
                                  decoration: InputDecoration(
                                    labelText: t('Nama Lengkap', 'Full Name'),
                                    prefixIcon: const Icon(Icons.person_outline_rounded, size: 20),
                                  ),
                                  validator: (v) {
                                    if (v == null || v.trim().length < 2) {
                                      return t('Minimal 2 karakter.', 'At least 2 characters.');
                                    }
                                    return null;
                                  },
                                ),
                                const SizedBox(height: 12),
                                TextFormField(
                                  controller: _emailCtrl,
                                  keyboardType: TextInputType.emailAddress,
                                  textInputAction: TextInputAction.next,
                                  decoration: InputDecoration(
                                    labelText: t('Alamat Email', 'Email Address'),
                                    prefixIcon: const Icon(Icons.mail_outline_rounded, size: 20),
                                  ),
                                  validator: (v) {
                                    if (v == null || !v.contains('@')) {
                                      return t('Masukkan alamat email yang valid.', 'Enter a valid email.');
                                    }
                                    return null;
                                  },
                                ),
                                const SizedBox(height: 12),
                                DropdownButtonFormField<String>(
                                  initialValue: _educationLevel,
                                  decoration: InputDecoration(
                                    labelText: t('Jenjang Pendidikan', 'Education Level'),
                                    prefixIcon: const Icon(Icons.school_outlined, size: 20),
                                  ),
                                  items: const [
                                    DropdownMenuItem(value: 'SMP', child: Text('SMP / MTs (Explore)')),
                                    DropdownMenuItem(value: 'SMA', child: Text('SMA / MA (Plan)')),
                                    DropdownMenuItem(value: 'SMK', child: Text('SMK Vokasi (Plan)')),
                                    DropdownMenuItem(value: 'MAHASISWA', child: Text('Mahasiswa (Develop)')),
                                    DropdownMenuItem(
                                      value: 'MAHASISWA_AKHIR',
                                      child: Text('Mahasiswa Tingkat Akhir (Transition)'),
                                    ),
                                  ],
                                  onChanged: (v) {
                                    if (v != null) setState(() => _educationLevel = v);
                                  },
                                ),
                                const SizedBox(height: 12),
                                TextFormField(
                                  controller: _passwordCtrl,
                                  obscureText: _obscure,
                                  textInputAction: TextInputAction.done,
                                  decoration: InputDecoration(
                                    labelText: t('Kata Sandi (Min. 8 huruf & angka)', 'Password (min 8 chars + digit)'),
                                    prefixIcon: const Icon(Icons.lock_outline_rounded, size: 20),
                                    suffixIcon: IconButton(
                                      onPressed: () => setState(() => _obscure = !_obscure),
                                      icon: Icon(
                                        _obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                                        size: 20,
                                      ),
                                    ),
                                  ),
                                  validator: (v) {
                                    if (v == null || v.length < 8 || !RegExp(r'[A-Za-z]').hasMatch(v) || !RegExp(r'[0-9]').hasMatch(v)) {
                                      return t(
                                        'Minimal 8 karakter dengan kombinasi huruf dan angka.',
                                        'At least 8 chars mixing letters and numbers.',
                                      );
                                    }
                                    return null;
                                  },
                                ),
                                const SizedBox(height: 8),
                                if (!_showInstitutionField)
                                  Align(
                                    alignment: Alignment.centerLeft,
                                    child: TextButton.icon(
                                      onPressed: () => setState(() => _showInstitutionField = true),
                                      style: TextButton.styleFrom(
                                        foregroundColor: AppColors.skyAccent,
                                        padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
                                      ),
                                      icon: const Icon(Icons.add_rounded, size: 16),
                                      label: Text(
                                        t('Punya kode institusi? (Opsional)', 'Have an institution code? (Optional)'),
                                        style: const TextStyle(fontSize: 12),
                                      ),
                                    ),
                                  )
                                else ...[
                                  const SizedBox(height: 4),
                                  TextFormField(
                                    controller: _instCodeCtrl,
                                    decoration: InputDecoration(
                                      labelText: t('Kode Institusi / Sekolah (Opsional)', 'Institution Code (Optional)'),
                                      prefixIcon: const Icon(Icons.apartment_rounded, size: 20),
                                    ),
                                  ),
                                ],
                                const SizedBox(height: 14),
                                SizedBox(
                                  width: double.infinity,
                                  child: FilledButton(
                                    onPressed: _submitting ? null : _submit,
                                    style: FilledButton.styleFrom(
                                      minimumSize: const Size(0, 50),
                                      backgroundColor: const Color(0xFF0640E5),
                                      foregroundColor: Colors.white,
                                      side: BorderSide(
                                        color: AppColors.skyAccent.withValues(alpha: 0.42),
                                      ),
                                      shape: RoundedRectangleBorder(
                                        borderRadius: BorderRadius.circular(14),
                                      ),
                                    ),
                                    child: _submitting
                                        ? const SizedBox(
                                            width: 20,
                                            height: 20,
                                            child: CircularProgressIndicator(
                                              strokeWidth: 2,
                                              color: Colors.white,
                                            ),
                                          )
                                        : Text(t('Daftar & Lanjutkan Onboarding', 'Register & Continue')),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 14),
                        Center(
                          child: Wrap(
                            alignment: WrapAlignment.center,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              Text(
                                t('Sudah terdaftar?', 'Already registered?'),
                                style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                              ),
                              TextButton(
                                onPressed: () => context.pushReplacement('/login'),
                                style: TextButton.styleFrom(foregroundColor: AppColors.skyAccent),
                                child: Text(t('Masuk', 'Sign in')),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({
    super.key,
    required this.authRepo,
    required this.locale,
  });

  final AuthRepository authRepo;
  final LocaleController locale;

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final _emailCtrl = TextEditingController();
  bool _loading = false;
  String? _statusMessage;
  String? _error;

  @override
  void dispose() {
    _emailCtrl.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final email = _emailCtrl.text.trim();
    if (!email.contains('@')) {
      setState(() => _error = 'Masukkan alamat email yang valid.');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
      _statusMessage = null;
    });

    try {
      final msg = await widget.authRepo.requestPasswordReset(email);
      if (mounted) setState(() => _statusMessage = msg);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    return Scaffold(
      backgroundColor: AppColors.midnightCanvas,
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        title: Text(t('Atur Ulang Kata Sandi', 'Reset Password')),
      ),
      body: AtmosphericBackdrop(
        imageAsset: 'assets/images/stage-workbench-bg.jpg',
        imageOpacity: 0.54,
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: MidnightGlassCard(
                  showAccentBar: true,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        t(
                          'Masukkan email terdaftar Anda untuk menerima tautan pemulihan kata sandi.',
                          'Enter your registered email address to receive a password recovery link.',
                        ),
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppColors.inkSecondary,
                          height: 1.5,
                        ),
                      ),
                      const SizedBox(height: 16),
                      if (_error != null) ...[
                        ErrorBanner(message: _error!),
                        const SizedBox(height: 12),
                      ],
                      if (_statusMessage != null) ...[
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: AppColors.emeraldBg,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Text(
                            _statusMessage!,
                            style: const TextStyle(
                              fontSize: 13,
                              color: AppColors.emeraldValid,
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                      ],
                      TextField(
                        controller: _emailCtrl,
                        keyboardType: TextInputType.emailAddress,
                        decoration: InputDecoration(
                          labelText: t('Alamat Email', 'Email Address'),
                        ),
                      ),
                      const SizedBox(height: 18),
                      SizedBox(
                        width: double.infinity,
                        child: FilledButton(
                          onPressed: _loading ? null : _send,
                          style: FilledButton.styleFrom(
                            backgroundColor: const Color(0xFFEFF6FF),
                            foregroundColor: AppColors.midnightCanvas,
                          ),
                          child: _loading
                              ? const SizedBox(
                                  width: 20,
                                  height: 20,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: AppColors.midnightCanvas,
                                  ),
                                )
                              : Text(
                                  t('Kirim Tautan Pemulihan', 'Send Recovery Link'),
                                ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _GoogleAuthButton extends StatefulWidget {
  const _GoogleAuthButton({
    required this.authRepo,
    required this.locale,
    required this.source,
    required this.onError,
    this.educationLevel = 'MAHASISWA',
  });

  final AuthRepository authRepo;
  final LocaleController locale;
  final String source;
  final String educationLevel;
  final ValueChanged<String> onError;

  @override
  State<_GoogleAuthButton> createState() => _GoogleAuthButtonState();
}

class _GoogleAuthButtonState extends State<_GoogleAuthButton> {
  bool _launching = false;

  @override
  void initState() {
    super.initState();
    widget.authRepo.addListener(_onAuthChanged);
  }

  @override
  void dispose() {
    widget.authRepo.removeListener(_onAuthChanged);
    super.dispose();
  }

  void _onAuthChanged() {
    if (!mounted) return;
    final err = widget.authRepo.oauthError;
    if (err != null) {
      setState(() => _launching = false);
      widget.onError(err);
      widget.authRepo.clearOAuthError();
    } else if (!widget.authRepo.oauthInFlight && _launching) {
      setState(() => _launching = false);
    }
  }

  Future<void> _startGoogleOAuth() async {
    final t = widget.locale.t;
    widget.authRepo.clearOAuthError();
    setState(() => _launching = true);

    try {
      final configured = await widget.authRepo.isGoogleLoginConfigured();
      if (!configured) {
        if (mounted) {
          setState(() => _launching = false);
          widget.onError(
            t(
              'Login Google belum aktif di server (GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum disetel).',
              'Google Sign-In is not configured on the server yet.',
            ),
          );
        }
        return;
      }

      final authUri = Uri.parse('${AppConfig.apiBaseUrl}/api/auth/google/start').replace(
        queryParameters: {
          'platform': 'mobile',
          'source': widget.source,
          'educationLevel': widget.educationLevel,
        },
      );

      var opened = await launchUrl(
        authUri,
        mode: LaunchMode.inAppBrowserView,
        browserConfiguration: const BrowserConfiguration(showTitle: true),
      );
      if (!opened) {
        opened = await launchUrl(authUri, mode: LaunchMode.externalApplication);
      }
      if (!opened && mounted) {
        setState(() => _launching = false);
        widget.onError(
          t('Tidak dapat membuka browser untuk login Google.', 'Could not open browser for Google login.'),
        );
      } else if (mounted) {
        setState(() => _launching = false);
      }
    } on ApiException catch (e) {
      if (mounted) {
        setState(() => _launching = false);
        widget.onError(e.message);
      }
    } catch (_) {
      if (mounted) {
        setState(() => _launching = false);
        widget.onError(
          t('Gagal terhubung ke layanan Google Sign-In.', 'Unable to reach Google Sign-In service.'),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final busy = _launching || widget.authRepo.oauthInFlight;
    final label = widget.source == 'register'
        ? t('Daftar dengan Google', 'Sign up with Google')
        : t('Masuk dengan Google', 'Sign in with Google');

    return SizedBox(
      width: double.infinity,
      child: OutlinedButton(
        onPressed: busy ? null : _startGoogleOAuth,
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(0, 48),
          foregroundColor: Colors.white,
          side: BorderSide(color: Colors.white.withValues(alpha: 0.20)),
          backgroundColor: const Color(0xFF101D36).withValues(alpha: 0.90),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (busy)
              const SizedBox(
                width: 16,
                height: 16,
                child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
              )
            else
              const SizedBox(
                width: 18,
                height: 18,
                child: CustomPaint(painter: _GoogleLogoPainter()),
              ),
            const SizedBox(width: 10),
            Text(busy ? t('Menghubungkan ke Google…', 'Connecting to Google…') : label),
          ],
        ),
      ),
    );
  }
}

class _GoogleLogoPainter extends CustomPainter {
  const _GoogleLogoPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width;
    final stroke = s * 0.21;
    final rect = Rect.fromLTWH(stroke * 0.6, stroke * 0.6, s - stroke * 1.2, s - stroke * 1.2);
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.butt;

    paint.color = const Color(0xFFEA4335);
    canvas.drawArc(rect, -math.pi * 0.80, math.pi * 0.60, false, paint);

    paint.color = const Color(0xFFFBBC05);
    canvas.drawArc(rect, math.pi * 0.72, math.pi * 0.48, false, paint);

    paint.color = const Color(0xFF34A853);
    canvas.drawArc(rect, math.pi * 0.16, math.pi * 0.56, false, paint);

    paint.color = const Color(0xFF4285F4);
    canvas.drawArc(rect, -0.05, math.pi * 0.26, false, paint);

    final barPaint = Paint()
      ..color = const Color(0xFF4285F4)
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.butt;
    canvas.drawLine(
      Offset(s * 0.52, s * 0.50),
      Offset(s * 0.94, s * 0.50),
      barPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
