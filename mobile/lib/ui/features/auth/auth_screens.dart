import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';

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
          backgroundColor: AppColors.daylightBg,
          appBar: AppBar(
            backgroundColor: Colors.transparent,
            actions: [
              Padding(
                padding: const EdgeInsets.only(right: 16),
                child: LanguageTogglePill(locale: widget.locale),
              ),
            ],
          ),
          body: SafeArea(
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(24, 8, 24, 32),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const CareerPathBrandMark(),
                        const SizedBox(height: 24),
                        Text(
                          t('Masuk ke akun Anda', 'Sign in to CareerPath'),
                          style: const TextStyle(
                            fontSize: 26,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.5,
                            color: AppColors.inkPrimary,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          t(
                            'Lanjutkan asesmen RIASEC, rencana IDP, dan portofolio Skill Passport Anda.',
                            'Resume your RIASEC assessments, IDP milestones, and Skill Passport.',
                          ),
                          style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                        ),
                        const SizedBox(height: 24),
                        if (_error != null) ...[
                          ErrorBanner(message: _error!),
                          const SizedBox(height: 16),
                        ],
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
                        const SizedBox(height: 14),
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
                            child: Text(t('Lupa kata sandi?', 'Forgot password?')),
                          ),
                        ),
                        const SizedBox(height: 8),
                        SizedBox(
                          width: double.infinity,
                          child: FilledButton(
                            onPressed: _submitting ? null : _submit,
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
                        const SizedBox(height: 20),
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
          backgroundColor: AppColors.daylightBg,
          appBar: AppBar(
            backgroundColor: Colors.transparent,
            actions: [
              Padding(
                padding: const EdgeInsets.only(right: 16),
                child: LanguageTogglePill(locale: widget.locale),
              ),
            ],
          ),
          body: SafeArea(
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(24, 4, 24, 32),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t('Buat Akun CareerPath', 'Create CareerPath Account'),
                          style: const TextStyle(
                            fontSize: 25,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.5,
                            color: AppColors.inkPrimary,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          t(
                            'Tahap karier awal disesuaikan otomatis dengan jenjang pendidikan Anda.',
                            'Your starting career stage adapts to your education track.',
                          ),
                          style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary),
                        ),
                        const SizedBox(height: 20),
                        if (_error != null) ...[
                          ErrorBanner(message: _error!),
                          const SizedBox(height: 14),
                        ],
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
                            labelText: t('Jenjang Pendidikan Saat Ini', 'Education Level'),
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
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: _instCodeCtrl,
                          decoration: InputDecoration(
                            labelText: t('Kode Institusi / Sekolah (Opsional)', 'Institution Code (Optional)'),
                            prefixIcon: const Icon(Icons.apartment_rounded, size: 20),
                          ),
                        ),
                        const SizedBox(height: 20),
                        SizedBox(
                          width: double.infinity,
                          child: FilledButton(
                            onPressed: _submitting ? null : _submit,
                            child: _submitting
                                ? const SizedBox(
                                    width: 20,
                                    height: 20,
                                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                  )
                                : Text(t('Daftar & Lanjutkan Onboarding', 'Register & Continue')),
                          ),
                        ),
                        const SizedBox(height: 16),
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
      appBar: AppBar(title: Text(t('Atur Ulang Kata Sandi', 'Reset Password'))),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              t(
                'Masukkan email terdaftar Anda untuk menerima tautan pemulihan kata sandi.',
                'Enter your registered email address to receive a password recovery link.',
              ),
              style: const TextStyle(fontSize: 13, color: AppColors.inkSecondary, height: 1.5),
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
                  style: const TextStyle(fontSize: 13, color: AppColors.emeraldValid),
                ),
              ),
              const SizedBox(height: 12),
            ],
            TextField(
              controller: _emailCtrl,
              keyboardType: TextInputType.emailAddress,
              decoration: InputDecoration(labelText: t('Alamat Email', 'Email Address')),
            ),
            const SizedBox(height: 18),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                onPressed: _loading ? null : _send,
                child: _loading
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                      )
                    : Text(t('Kirim Tautan Pemulihan', 'Send Recovery Link')),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
