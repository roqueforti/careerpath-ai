import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';

class OnboardingMascotGuide extends StatefulWidget {
  const OnboardingMascotGuide({
    super.key,
    required this.step,
    required this.careerStage,
    required this.locale,
  });

  final int step;
  final String careerStage;
  final LocaleController locale;

  @override
  State<OnboardingMascotGuide> createState() => _OnboardingMascotGuideState();
}

class _OnboardingMascotGuideState extends State<OnboardingMascotGuide>
    with SingleTickerProviderStateMixin {
  bool _showTip = false;
  late final AnimationController _waveCtrl;

  @override
  void initState() {
    super.initState();
    _waveCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..forward();
  }

  @override
  void dispose() {
    _waveCtrl.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant OnboardingMascotGuide oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.step != widget.step) {
      _showTip = false;
      _waveCtrl.forward(from: 0);
    }
  }

  ({String title, String message, String tip}) _guidanceForStep() {
    final t = widget.locale.t;
    switch (widget.step) {
      case 1:
        return (
          title: t('Hai! Aku Kori, pemandu kariermu.', 'Hi! I am Kori, your career guide.'),
          message: t(
            'Mulai dengan nama lengkap dan pilih kota domisili dari daftar agar rekomendasi magang serta kampus relevan dengan daerahmu.',
            'Start with your full name and pick your city so internship and campus suggestions stay relevant.',
          ),
          tip: t(
            'Nomor HP dan bio boleh singkat saja. Kamu selalu bisa memperbaruinya di halaman Profil nanti.',
            'Phone and short bio are flexible. You can update them anytime from your Profile.',
          ),
        );
      case 2:
        return (
          title: t('Sekarang atur jalur pendidikanmu.', 'Now set your education track.'),
          message: t(
            'Jenjang sekolah atau kuliah menentukan Career Stage awal (${widget.careerStage}) secara objektif tanpa bergantung pada usia.',
            'Your school or university level classifies your starting Career Stage (${widget.careerStage}) without relying on age.',
          ),
          tip: t(
            'Pilih jurusan dan perkiraan tahun lulus dari dropdown supaya lebih cepat.',
            'Use the dropdowns for major and expected graduation year for faster setup.',
          ),
        );
      case 3:
        return (
          title: t('Ceritakan bidang yang bikin kamu penasaran.', 'Pick the fields that spark your curiosity.'),
          message: t(
            'Cukup pilih bidang minat dari daftar yang ada. Nanti di modul ASSESS, kamu tetap bisa menguji minat RIASEC secara mendalam.',
            'Pick your preferred fields from the curated options. You can refine everything in ASSESS later.',
          ),
          tip: t(
            'Jika bidangmu unik, pilih opsi "Lainnya (Tulis Sendiri)" di paling bawah daftar.',
            'If your niche is unique, choose "Other (Write Custom)" at the bottom of any list.',
          ),
        );
      case 4:
        return (
          title: t('Tentukan arah tujuan jangka pendekmu.', 'Set your short and long-term direction.'),
          message: t(
            'Tujuan yang kamu pilih di sini akan dipakai modul DEVELOP untuk menyusun target belajar mingguan (IDP).',
            'Your chosen goals guide the DEVELOP module when shaping weekly IDP study milestones.',
          ),
          tip: t(
            'Pilih target 3 sampai 6 bulan yang paling realistis untuk fase belajarmu sekarang.',
            'Choose the 3 to 6 month milestone that best fits your current semester or track.',
          ),
        );
      case 5:
        return (
          title: t('Tandai keahlian atau pengalaman awalmu.', 'Highlight skills or early experience.'),
          message: t(
            'Ketuk chip skill yang sudah kamu kuasai. Belum ada proyek atau sertifikat? Tidak masalah, pilih opsi pemula saja.',
            'Tap skills you already practice. No formal projects or certificates yet? Just pick the starter option.',
          ),
          tip: t(
            'Organisasi sekolah, UKM kampus, maupun proyek tugas kuliah sudah dihitung sebagai modal awal yang bagus.',
            'School clubs, student orgs, and class projects count strongly toward your baseline.',
          ),
        );
      default:
        return (
          title: t('Sedikit lagi selesai!', 'Almost ready to launch!'),
          message: t(
            'Periksa ringkasan profil di bawah. Jika sudah sesuai, tekan Selesaikan Profil untuk membuka Dashboard kariermu.',
            'Review your summary below. Once everything looks accurate, submit to unlock your CareerPath Dashboard.',
          ),
          tip: t(
            'Setelah masuk Dashboard, langkah pertama yang disarankan adalah mengerjakan asesmen Holland RIASEC.',
            'Once inside your Dashboard, your next recommended step is taking the Holland RIASEC assessment.',
          ),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final g = _guidanceForStep();
    final t = widget.locale.t;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        GestureDetector(
          onTap: () {
            _waveCtrl.forward(from: 0);
            setState(() => _showTip = !_showTip);
          },
          child: AnimatedBuilder(
            animation: _waveCtrl,
            builder: (context, _) {
              return SizedBox(
                width: 78,
                height: 86,
                child: CustomPaint(
                  painter: _KoriMascotPainter(
                    step: widget.step,
                    waveProgress: _waveCtrl.value,
                  ),
                ),
              );
            },
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFF0F1B33),
              borderRadius: const BorderRadius.only(
                topLeft: Radius.circular(6),
                topRight: Radius.circular(18),
                bottomLeft: Radius.circular(18),
                bottomRight: Radius.circular(18),
              ),
              border: Border.all(color: AppColors.skyAccent.withValues(alpha: 0.34)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: AppColors.royalCobalt.withValues(alpha: 0.28),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Text(
                        'Kori · Navigator',
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.skyAccent,
                        ),
                      ),
                    ),
                    const Spacer(),
                    InkWell(
                      borderRadius: BorderRadius.circular(8),
                      onTap: () => setState(() => _showTip = !_showTip),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        child: Text(
                          _showTip ? t('Tutup tips', 'Hide tip') : t('Lihat tips', 'Show tip'),
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: AppColors.warmAmber,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  g.title,
                  style: const TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  g.message,
                  style: TextStyle(
                    fontSize: 12,
                    height: 1.45,
                    color: Colors.white.withValues(alpha: 0.8),
                  ),
                ),
                if (_showTip) ...[
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: AppColors.midnightCanvas,
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
                    ),
                    child: Text(
                      g.tip,
                      style: const TextStyle(
                        fontSize: 11.5,
                        height: 1.4,
                        color: Color(0xFFDBEAFE),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _KoriMascotPainter extends CustomPainter {
  _KoriMascotPainter({required this.step, required this.waveProgress});

  final int step;
  final double waveProgress;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    final envelope = math.sin(waveProgress * math.pi).clamp(0.0, 1.0);
    final waveAngle = -0.78 + math.sin(waveProgress * math.pi * 6) * 0.42 * envelope;
    final bobY = -math.sin(waveProgress * math.pi * 4).abs() * 2.5 * envelope;

    canvas.save();
    canvas.translate(0, bobY);

    final outerPlumage = Paint()..color = const Color(0xFF0C1E46);
    final cobaltHighlight = Paint()..color = const Color(0xFF1D4ED8);
    final bellyWhite = Paint()..color = const Color(0xFFEFF6FF);
    final beakOrange = Paint()..color = const Color(0xFFF59E0B);
    final goldAccent = Paint()..color = const Color(0xFFFDE68A);
    final eyeDark = Paint()..color = const Color(0xFF09111F);
    final cheekBlush = Paint()..color = const Color(0xFFFCA5A5).withValues(alpha: 0.42);
    final outline = Paint()
      ..color = const Color(0xFF93C5FD).withValues(alpha: 0.55)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;

    // Webbed penguin feet at bottom
    canvas.drawOval(Rect.fromLTWH(w * 0.25, h * 0.84, w * 0.19, h * 0.10), beakOrange);
    canvas.drawOval(Rect.fromLTWH(w * 0.56, h * 0.84, w * 0.19, h * 0.10), beakOrange);

    // Right resting flipper
    canvas.save();
    canvas.translate(w * 0.78, h * 0.49);
    canvas.rotate(0.28);
    canvas.drawOval(Rect.fromLTWH(-w * 0.05, 0, w * 0.15, h * 0.30), cobaltHighlight);
    canvas.restore();

    // Left waving flipper ("dada-dada!") pivoted at left shoulder
    canvas.save();
    canvas.translate(w * 0.24, h * 0.48);
    canvas.rotate(waveAngle);
    canvas.drawOval(Rect.fromLTWH(-w * 0.12, -h * 0.25, w * 0.16, h * 0.30), cobaltHighlight);
    canvas.drawOval(Rect.fromLTWH(-w * 0.12, -h * 0.25, w * 0.16, h * 0.30), outline);
    canvas.restore();

    // Cute head tuft feather
    final tuft = Path()
      ..moveTo(w * 0.48, h * 0.14)
      ..quadraticBezierTo(w * 0.52, h * 0.03, w * 0.59, h * 0.09)
      ..quadraticBezierTo(w * 0.54, h * 0.13, w * 0.53, h * 0.15)
      ..close();
    canvas.drawPath(tuft, cobaltHighlight);

    // Plump penguin body silhouette
    final bodyRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(w * 0.20, h * 0.13, w * 0.60, h * 0.75),
      Radius.circular(w * 0.29),
    );
    canvas.drawRRect(bodyRect, outerPlumage);
    canvas.drawRRect(bodyRect, outline);

    // White belly patch
    canvas.drawOval(
      Rect.fromLTWH(w * 0.27, h * 0.42, w * 0.46, h * 0.41),
      bellyWhite,
    );

    // Penguin arched white face mask (two overlapping ovals)
    canvas.drawOval(Rect.fromLTWH(w * 0.27, h * 0.22, w * 0.25, h * 0.24), bellyWhite);
    canvas.drawOval(Rect.fromLTWH(w * 0.48, h * 0.22, w * 0.25, h * 0.24), bellyWhite);

    // Rosy penguin cheeks
    canvas.drawOval(Rect.fromLTWH(w * 0.28, h * 0.36, w * 0.09, h * 0.055), cheekBlush);
    canvas.drawOval(Rect.fromLTWH(w * 0.63, h * 0.36, w * 0.09, h * 0.055), cheekBlush);

    // Expressive eyes
    if (step == 6) {
      final happyEye = Paint()
        ..color = const Color(0xFF09111F)
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeWidth = 2.2;
      canvas.drawArc(Rect.fromLTWH(w * 0.33, h * 0.29, w * 0.11, h * 0.08), 3.14, 3.14, false, happyEye);
      canvas.drawArc(Rect.fromLTWH(w * 0.56, h * 0.29, w * 0.11, h * 0.08), 3.14, 3.14, false, happyEye);
    } else {
      canvas.drawCircle(Offset(w * 0.39, h * 0.32), w * 0.05, eyeDark);
      canvas.drawCircle(Offset(w * 0.61, h * 0.32), w * 0.05, eyeDark);
      canvas.drawCircle(Offset(w * 0.405, h * 0.305), w * 0.017, bellyWhite);
      canvas.drawCircle(Offset(w * 0.625, h * 0.305), w * 0.017, bellyWhite);
    }

    // Orange-gold penguin beak
    final beak = Path()
      ..moveTo(w * 0.44, h * 0.36)
      ..quadraticBezierTo(w * 0.50, h * 0.34, w * 0.56, h * 0.36)
      ..quadraticBezierTo(w * 0.50, h * 0.44, w * 0.44, h * 0.36)
      ..close();
    canvas.drawPath(beak, beakOrange);

    // Small CareerPath compass pin on penguin belly
    final badgePin = Path()
      ..moveTo(w * 0.50, h * 0.55)
      ..lineTo(w * 0.55, h * 0.61)
      ..lineTo(w * 0.50, h * 0.67)
      ..lineTo(w * 0.45, h * 0.61)
      ..close();
    canvas.drawPath(badgePin, cobaltHighlight);
    canvas.drawCircle(Offset(w * 0.50, h * 0.61), w * 0.016, goldAccent);

    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _KoriMascotPainter oldDelegate) =>
      oldDelegate.step != step || oldDelegate.waveProgress != waveProgress;
}

class DropdownWithCustomField extends StatefulWidget {
  const DropdownWithCustomField({
    super.key,
    required this.label,
    required this.value,
    required this.options,
    required this.onChanged,
    required this.customOptionLabel,
    required this.customHint,
    this.selectHint,
  });

  final String label;
  final String value;
  final List<String> options;
  final ValueChanged<String> onChanged;
  final String customOptionLabel;
  final String customHint;
  final String? selectHint;

  @override
  State<DropdownWithCustomField> createState() => _DropdownWithCustomFieldState();
}

class _DropdownWithCustomFieldState extends State<DropdownWithCustomField> {
  static const _customKey = '__CUSTOM__';
  late final TextEditingController _customCtrl;
  bool _manualCustom = false;

  @override
  void initState() {
    super.initState();
    _customCtrl = TextEditingController(text: widget.value);
    _manualCustom = widget.value.isNotEmpty && !widget.options.contains(widget.value);
  }

  @override
  void didUpdateWidget(covariant DropdownWithCustomField oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.value != oldWidget.value && widget.value != _customCtrl.text) {
      _customCtrl.text = widget.value;
      _manualCustom = widget.value.isNotEmpty && !widget.options.contains(widget.value);
    }
  }

  @override
  void dispose() {
    _customCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isPreset = widget.options.contains(widget.value);
    final selectedValue = _manualCustom || (widget.value.isNotEmpty && !isPreset)
        ? _customKey
        : (isPreset ? widget.value : null);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        DropdownButtonFormField<String>(
          initialValue: selectedValue,
          isExpanded: true,
          decoration: InputDecoration(
            labelText: widget.label,
            hintText: widget.selectHint,
          ),
          items: [
            ...widget.options.map(
              (opt) => DropdownMenuItem<String>(
                value: opt,
                child: Text(opt, maxLines: 1, overflow: TextOverflow.ellipsis),
              ),
            ),
            DropdownMenuItem<String>(
              value: _customKey,
              child: Text(widget.customOptionLabel),
            ),
          ],
          onChanged: (val) {
            if (val == null) return;
            if (val == _customKey) {
              setState(() => _manualCustom = true);
              if (widget.options.contains(widget.value)) {
                _customCtrl.clear();
                widget.onChanged('');
              }
            } else {
              setState(() => _manualCustom = false);
              _customCtrl.text = val;
              widget.onChanged(val);
            }
          },
        ),
        if (selectedValue == _customKey) ...[
          const SizedBox(height: 8),
          TextField(
            controller: _customCtrl,
            decoration: InputDecoration(
              hintText: widget.customHint,
            ),
            onChanged: widget.onChanged,
          ),
        ],
      ],
    );
  }
}

class SkillPresetChips extends StatefulWidget {
  const SkillPresetChips({
    super.key,
    required this.label,
    required this.value,
    required this.presets,
    required this.onChanged,
    required this.customHint,
  });

  final String label;
  final String value;
  final List<String> presets;
  final ValueChanged<String> onChanged;
  final String customHint;

  @override
  State<SkillPresetChips> createState() => _SkillPresetChipsState();
}

class _SkillPresetChipsState extends State<SkillPresetChips> {
  final _addCtrl = TextEditingController();

  @override
  void dispose() {
    _addCtrl.dispose();
    super.dispose();
  }

  List<String> get _selectedList {
    return widget.value
        .split(',')
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();
  }

  void _toggleSkill(String skill) {
    final current = _selectedList;
    final exists = current.any((s) => s.toLowerCase() == skill.toLowerCase());
    if (exists) {
      current.removeWhere((s) => s.toLowerCase() == skill.toLowerCase());
    } else {
      current.add(skill);
    }
    widget.onChanged(current.join(', '));
  }

  void _addCustom() {
    final next = _addCtrl.text.trim();
    if (next.isEmpty) return;
    final current = _selectedList;
    if (!current.any((s) => s.toLowerCase() == next.toLowerCase())) {
      current.add(next);
      widget.onChanged(current.join(', '));
    }
    _addCtrl.clear();
  }

  @override
  Widget build(BuildContext context) {
    final active = _selectedList;
    final customOnly = active
        .where((s) => !widget.presets.any((p) => p.toLowerCase() == s.toLowerCase()))
        .toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          widget.label,
          style: const TextStyle(
            fontSize: 12.5,
            fontWeight: FontWeight.w600,
            color: AppColors.inkSecondary,
          ),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            ...widget.presets.map((skill) {
              final selected = active.any((s) => s.toLowerCase() == skill.toLowerCase());
              return FilterChip(
                label: Text(skill),
                selected: selected,
                onSelected: (_) => _toggleSkill(skill),
              );
            }),
            ...customOnly.map(
              (skill) => InputChip(
                label: Text(skill),
                selected: true,
                onDeleted: () => _toggleSkill(skill),
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _addCtrl,
                textInputAction: TextInputAction.done,
                onSubmitted: (_) => _addCustom(),
                decoration: InputDecoration(hintText: widget.customHint),
              ),
            ),
            const SizedBox(width: 8),
            IconButton.filledTonal(
              onPressed: _addCustom,
              icon: const Icon(Icons.add_rounded),
            ),
          ],
        ),
      ],
    );
  }
}

/// Non-repetitive corner architectural compass & route arc motif.
class CompassCornerMotif extends StatelessWidget {
  const CompassCornerMotif({super.key, required this.step});

  final int step;

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: SizedBox(
        width: 220,
        height: 220,
        child: CustomPaint(
          painter: _CompassArcMotifPainter(step: step),
        ),
      ),
    );
  }
}

class _CompassArcMotifPainter extends CustomPainter {
  _CompassArcMotifPainter({required this.step});

  final int step;

  @override
  void paint(Canvas canvas, Size size) {
    final origin = Offset(size.width * 0.92, size.height * 0.08);

    final outerRing = Paint()
      ..color = AppColors.skyAccent.withValues(alpha: 0.14)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;

    final innerRing = Paint()
      ..color = Colors.white.withValues(alpha: 0.08)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.0;

    canvas.drawCircle(origin, size.width * 0.85, outerRing);
    canvas.drawCircle(origin, size.width * 0.58, innerRing);
    canvas.drawCircle(origin, size.width * 0.34, outerRing);

    // Subtle directional tick marks along outer arc
    final tickPaint = Paint()
      ..color = AppColors.warmAmber.withValues(alpha: 0.38)
      ..strokeWidth = 1.4
      ..strokeCap = StrokeCap.round;

    for (var i = 0; i <= 8; i++) {
      final angle = math.pi * 0.56 + (i * math.pi * 0.055);
      final r1 = size.width * 0.82;
      final r2 = size.width * (i % 2 == 0 ? 0.89 : 0.86);
      canvas.drawLine(
        Offset(origin.dx + math.cos(angle) * r1, origin.dy + math.sin(angle) * r1),
        Offset(origin.dx + math.cos(angle) * r2, origin.dy + math.sin(angle) * r2),
        tickPaint,
      );
    }

    // Active milestone waypoint dot rotating with onboarding step
    final activeAngle = math.pi * 0.62 + ((step - 1) / 5.0) * math.pi * 0.32;
    final waypoint = Offset(
      origin.dx + math.cos(activeAngle) * size.width * 0.58,
      origin.dy + math.sin(activeAngle) * size.width * 0.58,
    );
    canvas.drawCircle(
      waypoint,
      4.5,
      Paint()..color = AppColors.warmAmber.withValues(alpha: 0.88),
    );
  }

  @override
  bool shouldRepaint(covariant _CompassArcMotifPainter oldDelegate) =>
      oldDelegate.step != step;
}

/// Interactive 6-node horizontal journey track replacing plain progress bar.
class JourneyRouteStepper extends StatelessWidget {
  const JourneyRouteStepper({
    super.key,
    required this.currentStep,
    required this.labels,
    required this.onSelectStep,
  });

  final int currentStep;
  final List<String> labels;
  final ValueChanged<int> onSelectStep;

  @override
  Widget build(BuildContext context) {
    const icons = [
      Icons.person_outline_rounded,
      Icons.school_outlined,
      Icons.explore_outlined,
      Icons.flag_outlined,
      Icons.workspace_premium_outlined,
      Icons.verified_outlined,
    ];

    return Column(
      children: [
        Row(
          children: List.generate(6, (idx) {
            final stepNum = idx + 1;
            final active = stepNum == currentStep;
            final done = stepNum < currentStep;
            return Expanded(
              child: Row(
                children: [
                  if (idx > 0)
                    Expanded(
                      child: Container(
                        height: 2,
                        color: done || active
                            ? AppColors.skyAccent.withValues(alpha: 0.72)
                            : Colors.white.withValues(alpha: 0.14),
                      ),
                    ),
                  GestureDetector(
                    onTap: () => onSelectStep(stepNum),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 220),
                      width: active ? 36 : 30,
                      height: active ? 36 : 30,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        color: active
                            ? AppColors.royalCobalt
                            : done
                                ? AppColors.emeraldBg
                                : const Color(0xFF0D182C),
                        border: Border.all(
                          color: active
                              ? const Color(0xFFEFF6FF)
                              : done
                                  ? AppColors.emeraldValid.withValues(alpha: 0.65)
                                  : Colors.white.withValues(alpha: 0.18),
                          width: active ? 1.8 : 1.2,
                        ),
                      ),
                      child: Icon(
                        done ? Icons.check_rounded : icons[idx],
                        size: active ? 18 : 15,
                        color: active
                            ? Colors.white
                            : done
                                ? AppColors.emeraldValid
                                : Colors.white.withValues(alpha: 0.62),
                      ),
                    ),
                  ),
                  if (idx < 5)
                    Expanded(
                      child: Container(
                        height: 2,
                        color: done
                            ? AppColors.skyAccent.withValues(alpha: 0.72)
                            : Colors.white.withValues(alpha: 0.14),
                      ),
                    ),
                ],
              ),
            );
          }),
        ),
        const SizedBox(height: 8),
        Row(
          children: List.generate(6, (idx) {
            final stepNum = idx + 1;
            final active = stepNum == currentStep;
            return Expanded(
              child: Text(
                idx < labels.length ? labels[idx] : '0$stepNum',
                textAlign: TextAlign.center,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                  color: active
                      ? Colors.white
                      : Colors.white.withValues(alpha: 0.56),
                ),
              ),
            );
          }),
        ),
      ],
    );
  }
}

class ReviewDossierSection extends StatelessWidget {
  const ReviewDossierSection({
    super.key,
    required this.stepNum,
    required this.title,
    required this.icon,
    required this.rows,
    required this.editLabel,
    required this.onEdit,
  });

  final int stepNum;
  final String title;
  final IconData icon;
  final List<(String, String)> rows;
  final String editLabel;
  final VoidCallback onEdit;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.midnightCanvas.withValues(alpha: 0.72),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 16, color: AppColors.skyAccent),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  '0$stepNum · $title',
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
              ),
              TextButton.icon(
                onPressed: onEdit,
                icon: const Icon(Icons.edit_outlined, size: 14),
                label: Text(editLabel, style: const TextStyle(fontSize: 12)),
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.skyAccent,
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  minimumSize: const Size(0, 30),
                ),
              ),
            ],
          ),
          const Divider(height: 14),
          ...rows.map(
            (r) => Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SizedBox(
                    width: 96,
                    child: Text(
                      r.$1,
                      style: TextStyle(
                        fontSize: 11.5,
                        color: Colors.white.withValues(alpha: 0.56),
                      ),
                    ),
                  ),
                  Expanded(
                    child: Text(
                      r.$2.isEmpty ? '-' : r.$2,
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: Colors.white,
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
