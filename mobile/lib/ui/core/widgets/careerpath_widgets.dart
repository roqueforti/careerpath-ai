import 'dart:async';
import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';

class CareerPathBrandMark extends StatelessWidget {
  const CareerPathBrandMark({
    super.key,
    this.dark = false,
    this.size = 34,
  });

  final bool dark;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            color: dark ? Colors.white.withValues(alpha: 0.14) : AppColors.royalCobalt,
            borderRadius: BorderRadius.circular(10),
            border: dark ? Border.all(color: Colors.white.withValues(alpha: 0.25)) : null,
          ),
          child: Icon(
            Icons.explore_rounded,
            color: Colors.white,
            size: size * 0.56,
          ),
        ),
        const SizedBox(width: 10),
        Text(
          'CareerPath',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            letterSpacing: -0.3,
            color: dark ? Colors.white : AppColors.inkPrimary,
          ),
        ),
      ],
    );
  }
}

class LanguageTogglePill extends StatelessWidget {
  const LanguageTogglePill({
    super.key,
    required this.locale,
    this.dark = false,
  });

  final LocaleController locale;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: locale,
      builder: (context, _) {
        return Container(
          padding: const EdgeInsets.all(2),
          decoration: BoxDecoration(
            color: dark ? Colors.white.withValues(alpha: 0.12) : AppColors.daylightBg,
            borderRadius: BorderRadius.circular(999),
            border: Border.all(
              color: dark ? Colors.white.withValues(alpha: 0.24) : AppColors.borderLight,
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              _LangChip(
                label: 'ID',
                selected: locale.isIndonesian,
                dark: dark,
                onTap: () => locale.setLanguage(AppLanguage.id),
              ),
              _LangChip(
                label: 'EN',
                selected: !locale.isIndonesian,
                dark: dark,
                onTap: () => locale.setLanguage(AppLanguage.en),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _LangChip extends StatelessWidget {
  const _LangChip({
    required this.label,
    required this.selected,
    required this.dark,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final bool dark;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 160),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: selected ? Colors.white : Colors.transparent,
          borderRadius: BorderRadius.circular(999),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: selected
                ? AppColors.midnightSapphire
                : (dark ? Colors.white70 : AppColors.inkMuted),
          ),
        ),
      ),
    );
  }
}

class MaturityBadge extends StatelessWidget {
  const MaturityBadge({
    super.key,
    required this.maturity,
    this.score,
  });

  final String maturity;
  final int? score;

  String get _levelCode {
    switch (maturity) {
      case 'READY':
        return 'L4 READY';
      case 'DEVELOP':
        return 'L3 DEVELOP';
      case 'PLAN':
        return 'L2 PLAN';
      default:
        return 'L1 EXPLORE';
    }
  }

  Color get _fg {
    switch (maturity) {
      case 'READY':
        return AppColors.emeraldValid;
      case 'DEVELOP':
        return AppColors.skyAccent;
      case 'PLAN':
        return AppColors.skyAccent;
      default:
        return AppColors.inkSecondary;
    }
  }

  Color get _bg {
    switch (maturity) {
      case 'READY':
        return AppColors.emeraldBg;
      case 'DEVELOP':
      case 'PLAN':
        return AppColors.cobaltSoft;
      default:
        return AppColors.daylightBg;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: _bg,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: _fg.withValues(alpha: 0.28)),
      ),
      child: Text(
        score != null ? '$_levelCode · $score/100' : _levelCode,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: _fg,
        ),
      ),
    );
  }
}

class MaturityRingGauge extends StatelessWidget {
  const MaturityRingGauge({
    super.key,
    required this.score,
    required this.levelCode,
    this.size = 110,
  });

  final int score;
  final String levelCode;
  final double size;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _MaturityRingPainter(score: score),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                '$score',
                style: TextStyle(
                  fontSize: size * 0.25,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                  height: 1.0,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                levelCode,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.warmAmber,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _MaturityRingPainter extends CustomPainter {
  _MaturityRingPainter({required this.score});

  final int score;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (math.min(size.width, size.height) / 2) - 8;
    const stroke = 8.0;

    final trackPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.16)
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    canvas.drawCircle(center, radius, trackPaint);

    final sweepPaint = Paint()
      ..color = AppColors.warmAmber
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = stroke;

    final fraction = (score.clamp(0, 100)) / 100.0;
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      2 * math.pi * fraction,
      false,
      sweepPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _MaturityRingPainter oldDelegate) =>
      oldDelegate.score != score;
}

class RiasecRadarChart extends StatelessWidget {
  const RiasecRadarChart({
    super.key,
    required this.values,
    required this.labels,
    this.size = 220,
  });

  /// Normalized 0.0..1.0 values per axis.
  final List<double> values;
  final List<String> labels;
  final double size;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _RiasecRadarPainter(values: values, labels: labels),
      ),
    );
  }
}

class _RiasecRadarPainter extends CustomPainter {
  _RiasecRadarPainter({required this.values, required this.labels});

  final List<double> values;
  final List<String> labels;

  @override
  void paint(Canvas canvas, Size size) {
    final count = values.length;
    if (count < 3) return;

    final center = Offset(size.width / 2, size.height / 2);
    final maxR = (math.min(size.width, size.height) / 2) - 24;

    final gridPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.14)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;

    for (final scale in [0.34, 0.67, 1.0]) {
      final ringPath = Path();
      for (var i = 0; i < count; i++) {
        final angle = -math.pi / 2 + (i * 2 * math.pi) / count;
        final p = Offset(
          center.dx + math.cos(angle) * maxR * scale,
          center.dy + math.sin(angle) * maxR * scale,
        );
        if (i == 0) {
          ringPath.moveTo(p.dx, p.dy);
        } else {
          ringPath.lineTo(p.dx, p.dy);
        }
      }
      ringPath.close();
      canvas.drawPath(ringPath, gridPaint);
    }

    var dominantIdx = 0;
    for (var i = 1; i < count; i++) {
      if (values[i] > values[dominantIdx]) dominantIdx = i;
    }

    final pts = <Offset>[];
    for (var i = 0; i < count; i++) {
      final angle = -math.pi / 2 + (i * 2 * math.pi) / count;
      final outer = Offset(
        center.dx + math.cos(angle) * maxR,
        center.dy + math.sin(angle) * maxR,
      );
      canvas.drawLine(center, outer, gridPaint);

      final v = values[i].clamp(0.08, 1.0);
      pts.add(Offset(
        center.dx + math.cos(angle) * maxR * v,
        center.dy + math.sin(angle) * maxR * v,
      ));

      final labelPos = Offset(
        center.dx + math.cos(angle) * (maxR + 15),
        center.dy + math.sin(angle) * (maxR + 15),
      );
      final isDominant = i == dominantIdx;
      final tp = TextPainter(
        text: TextSpan(
          text: i < labels.length ? labels[i] : '',
          style: TextStyle(
            fontSize: 10.5,
            fontWeight: FontWeight.w600,
            color: isDominant
                ? AppColors.warmAmber
                : Colors.white.withValues(alpha: 0.68),
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, Offset(labelPos.dx - tp.width / 2, labelPos.dy - tp.height / 2));
    }

    final path = Path()..moveTo(pts.first.dx, pts.first.dy);
    for (var i = 1; i < pts.length; i++) {
      path.lineTo(pts[i].dx, pts[i].dy);
    }
    path.close();

    final fillPaint = Paint()
      ..color = const Color(0xFFEFF6FF).withValues(alpha: 0.14)
      ..style = PaintingStyle.fill;
    final strokePaint = Paint()
      ..color = const Color(0xFFEFF6FF)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.65;

    canvas.drawPath(path, fillPaint);
    canvas.drawPath(path, strokePaint);

    for (var i = 0; i < pts.length; i++) {
      final isDominant = i == dominantIdx;
      final dotPaint = Paint()
        ..color = isDominant
            ? AppColors.warmAmber
            : Colors.white.withValues(alpha: 0.85);
      canvas.drawCircle(pts[i], isDominant ? 3.4 : 2.2, dotPaint);
    }
  }

  @override
  bool shouldRepaint(covariant _RiasecRadarPainter oldDelegate) =>
      oldDelegate.values != values || oldDelegate.labels != labels;
}

class ErrorBanner extends StatelessWidget {
  const ErrorBanner({
    super.key,
    required this.message,
    this.onRetry,
    this.retryLabel = 'Coba Lagi',
  });

  final String message;
  final VoidCallback? onRetry;
  final String retryLabel;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.crimsonBg,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.crimsonAlert.withValues(alpha: 0.3)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.error_outline_rounded, color: AppColors.crimsonAlert, size: 20),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  message,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.inkPrimary,
                    height: 1.4,
                  ),
                ),
                if (onRetry != null) ...[
                  const SizedBox(height: 8),
                  TextButton.icon(
                    onPressed: onRetry,
                    icon: const Icon(Icons.refresh_rounded, size: 16),
                    label: Text(retryLabel),
                    style: TextButton.styleFrom(
                      foregroundColor: AppColors.crimsonAlert,
                      padding: EdgeInsets.zero,
                      minimumSize: const Size(0, 32),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class EmptyStateView extends StatelessWidget {
  const EmptyStateView({
    super.key,
    required this.icon,
    required this.title,
    required this.description,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String title;
  final String description;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                color: AppColors.cobaltSoft,
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(icon, color: AppColors.skyAccent, size: 28),
            ),
            const SizedBox(height: 14),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: AppColors.inkPrimary,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              description,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 13,
                color: AppColors.inkSecondary,
                height: 1.45,
              ),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 18),
              FilledButton(
                onPressed: onAction,
                child: Text(actionLabel!),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class AtmosphericBackdrop extends StatelessWidget {
  const AtmosphericBackdrop({
    super.key,
    required this.imageAsset,
    required this.child,
    this.imageOpacity = 0.72,
  });

  final String imageAsset;
  final Widget child;
  final double imageOpacity;

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        ColoredBox(
          color: AppColors.midnightCanvas,
          child: AnimatedSwitcher(
            duration: const Duration(milliseconds: 520),
            switchInCurve: Curves.easeOutCubic,
            switchOutCurve: Curves.easeInCubic,
            child: Opacity(
              key: ValueKey(imageAsset),
              opacity: imageOpacity,
              child: Image.asset(
                imageAsset,
                fit: BoxFit.cover,
                width: double.infinity,
                height: double.infinity,
                gaplessPlayback: true,
              ),
            ),
          ),
        ),
        DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                AppColors.midnightCanvas.withValues(alpha: 0.72),
                AppColors.midnightCanvas.withValues(alpha: 0.38),
                AppColors.midnightCanvas.withValues(alpha: 0.88),
                AppColors.midnightCanvas,
              ],
              stops: const [0.0, 0.34, 0.76, 1.0],
            ),
          ),
        ),
        child,
      ],
    );
  }
}

class MidnightGlassCard extends StatelessWidget {
  const MidnightGlassCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
    this.borderRadius = 26,
    this.showAccentBar = false,
    this.blurSigma = 18,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double borderRadius;
  final bool showAccentBar;
  final double blurSigma;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFF0D182C).withValues(alpha: 0.86),
        borderRadius: BorderRadius.circular(borderRadius > 20 ? 18 : borderRadius),
        border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
      ),
      padding: padding,
      child: child,
    );
  }
}

class InteractivePotentialMapCard extends StatefulWidget {
  const InteractivePotentialMapCard({
    super.key,
    required this.locale,
  });

  final LocaleController locale;

  @override
  State<InteractivePotentialMapCard> createState() =>
      _InteractivePotentialMapCardState();
}

class _InteractivePotentialMapCardState
    extends State<InteractivePotentialMapCard> {
  int _stageIdx = 2;

  static const _stages = [
    (
      code: 'L1',
      score: 28,
      roleId: 'Eksplorasi Minat',
      roleEn: 'Interest Discovery',
      axes: [0.54, 0.72, 0.46, 0.68, 0.42, 0.50],
    ),
    (
      code: 'L2',
      score: 54,
      roleId: 'Perencanaan Jalur',
      roleEn: 'Pathway Planning',
      axes: [0.64, 0.84, 0.52, 0.70, 0.56, 0.68],
    ),
    (
      code: 'L3',
      score: 76,
      roleId: 'Data Engineer',
      roleEn: 'Data Engineer',
      axes: [0.76, 0.94, 0.48, 0.60, 0.66, 0.84],
    ),
    (
      code: 'L4',
      score: 91,
      roleId: 'Siap Rekrutmen',
      roleEn: 'Industry Ready',
      axes: [0.84, 0.96, 0.58, 0.74, 0.76, 0.90],
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final t = widget.locale.t;
    final st = _stages[_stageIdx];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 6),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      t('Peta Potensi', 'Potential Map'),
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w500,
                        color: Colors.white,
                        letterSpacing: -0.2,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'O*NET 15-2051 · Holland RIASEC',
                      style: TextStyle(
                        fontSize: 11.5,
                        color: Colors.white.withValues(alpha: 0.6),
                      ),
                    ),
                  ],
                ),
              ),
              RichText(
                text: TextSpan(
                  children: [
                    TextSpan(
                      text: '${st.score}',
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                        color: Colors.white,
                      ),
                    ),
                    TextSpan(
                      text: '/100',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: Colors.white.withValues(alpha: 0.48),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          SizedBox(
            height: 168,
            child: TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: 1),
              duration: const Duration(milliseconds: 300),
              key: ValueKey(_stageIdx),
              curve: Curves.easeOutCubic,
              builder: (context, anim, _) {
                final animatedVals = st.axes
                    .map((v) => 0.25 + (v - 0.25) * anim)
                    .toList();
                return RiasecRadarChart(
                  values: animatedVals,
                  labels: const ['R', 'I', 'A', 'S', 'E', 'C'],
                  size: 166,
                );
              },
            ),
          ),
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.only(top: 10),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    '${st.code} · ${t(st.roleId, st.roleEn)}',
                    style: const TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w500,
                      color: Colors.white,
                    ),
                  ),
                ),
                Text(
                  t('Tahap Kesiapan', 'Readiness Tier'),
                  style: TextStyle(
                    fontSize: 11.5,
                    color: Colors.white.withValues(alpha: 0.56),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          Container(
            decoration: BoxDecoration(
              border: Border(
                bottom: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
              ),
            ),
            child: Row(
              children: List.generate(_stages.length, (idx) {
                final active = idx == _stageIdx;
                return Expanded(
                  child: GestureDetector(
                    onTap: () => setState(() => _stageIdx = idx),
                    behavior: HitTestBehavior.opaque,
                    child: Container(
                      padding: const EdgeInsets.only(bottom: 8),
                      decoration: BoxDecoration(
                        border: Border(
                          bottom: BorderSide(
                            color: active
                                ? const Color(0xFFEFF6FF)
                                : Colors.transparent,
                            width: 2,
                          ),
                        ),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        _stages[idx].code,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: active ? FontWeight.w600 : FontWeight.w400,
                          color: active
                              ? Colors.white
                              : Colors.white.withValues(alpha: 0.56),
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
        ],
      ),
    );
  }
}

/// Expressive motion choreography modes for Kori Penguin.
enum KoriMotion {
  waveGreeting,
  waddleDance,
  happyHop,
  curiousPeek,
  cheerSalute,
  spinTwirl,
  thinkerBob,
  wingStretch,
}

int _hashSeed(String? key) {
  if (key == null || key.isEmpty) return 0;
  var acc = 0;
  for (final code in key.codeUnits) {
    acc = (acc * 31 + code) & 0x7fffffff;
  }
  return acc;
}

KoriMotion _initialMotionForInstance(int step, String? seedKey, int instanceId) {
  final base = switch (step) {
    1 => 0,
    2 => 3,
    3 => 1,
    4 => 2,
    5 => 7,
    6 => 4,
    7 => 6,
    8 => 5,
    _ => 0,
  };
  final idx = (base + _hashSeed(seedKey) + instanceId * 3) % KoriMotion.values.length;
  return KoriMotion.values[idx];
}

/// Shared animated Kori Penguin mascot with per-instance varied choreography.
class KoriPenguinMascot extends StatefulWidget {
  const KoriPenguinMascot({
    super.key,
    this.moodStep = 3,
    this.size = 76,
    this.seedKey,
    this.onTap,
  });

  final int moodStep;
  final double size;
  final String? seedKey;
  final VoidCallback? onTap;

  @override
  State<KoriPenguinMascot> createState() => _KoriPenguinMascotState();
}

class _KoriPenguinMascotState extends State<KoriPenguinMascot>
    with SingleTickerProviderStateMixin {
  static int _nextInstanceSeed = 0;

  late final int _instanceId;
  late final AnimationController _choreoCtrl;
  late KoriMotion _motion;
  Timer? _ambientTimer;

  @override
  void initState() {
    super.initState();
    _instanceId = _nextInstanceSeed++;
    _motion = _initialMotionForInstance(widget.moodStep, widget.seedKey, _instanceId);
    // Stagger animation duration & cycle cadence per mounted Kori so siblings never sync.
    final durationMs = 2250 + (_instanceId % 4) * 320;
    _choreoCtrl = AnimationController(
      vsync: this,
      duration: Duration(milliseconds: durationMs),
    );
    _choreoCtrl.addStatusListener((status) {
      if (status == AnimationStatus.completed && mounted) {
        _scheduleAmbientCycle();
      }
    });
    _choreoCtrl.forward();
  }

  void _scheduleAmbientCycle() {
    _ambientTimer?.cancel();
    final pauseMs = 2900 + (_instanceId % 5) * 650;
    _ambientTimer = Timer(Duration(milliseconds: pauseMs), () {
      if (!mounted) return;
      _playNextMotion(cycle: true);
    });
  }

  void _playNextMotion({bool cycle = true}) {
    _ambientTimer?.cancel();
    setState(() {
      if (cycle) {
        final stride = _instanceId.isEven ? 3 : 5; // coprime with 8
        final nextIdx = (_motion.index + stride) % KoriMotion.values.length;
        _motion = KoriMotion.values[nextIdx];
      }
    });
    _choreoCtrl.forward(from: 0);
  }

  @override
  void didUpdateWidget(covariant KoriPenguinMascot oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.moodStep != widget.moodStep || oldWidget.seedKey != widget.seedKey) {
      _ambientTimer?.cancel();
      _motion = _initialMotionForInstance(widget.moodStep, widget.seedKey, _instanceId);
      _choreoCtrl.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _ambientTimer?.cancel();
    _choreoCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () {
        _playNextMotion(cycle: true);
        widget.onTap?.call();
      },
      child: AnimatedBuilder(
        animation: _choreoCtrl,
        builder: (context, _) {
          return SizedBox(
            width: widget.size,
            height: widget.size * 1.1,
            child: CustomPaint(
              painter: _KoriPenguinPainter(
                step: widget.moodStep,
                motion: _motion,
                progress: _choreoCtrl.value,
                mirrorDir: _instanceId.isOdd ? -1.0 : 1.0,
              ),
            ),
          );
        },
      ),
    );
  }
}

class _KoriPose {
  const _KoriPose({
    required this.offsetX,
    required this.offsetY,
    required this.bodyTilt,
    required this.scaleX,
    required this.scaleY,
    required this.leftWingAngle,
    required this.rightWingAngle,
    required this.leftFootLift,
    required this.rightFootLift,
    required this.footTilt,
    required this.tuftLag,
    required this.blinkAmount,
    required this.happyEyes,
    required this.sparkOpacity,
    required this.chirpOpen,
  });

  final double offsetX;
  final double offsetY;
  final double bodyTilt;
  final double scaleX;
  final double scaleY;
  final double leftWingAngle;
  final double rightWingAngle;
  final double leftFootLift;
  final double rightFootLift;
  final double footTilt;
  final double tuftLag;
  final double blinkAmount;
  final bool happyEyes;
  final double sparkOpacity;
  final double chirpOpen;
}

class _KoriPenguinPainter extends CustomPainter {
  _KoriPenguinPainter({
    required this.step,
    required this.motion,
    required this.progress,
    this.mirrorDir = 1.0,
  });

  final int step;
  final KoriMotion motion;
  final double progress;
  final double mirrorDir;

  _KoriPose _computePose() {
    final t = progress.clamp(0.0, 1.0);
    final env = math.sin(t * math.pi).clamp(0.0, 1.0);

    // Quick natural mid-routine eye blink curve.
    double pulseBlink(double center) {
      final d = ((t - center).abs() / 0.055).clamp(0.0, 1.0);
      return 1.0 - d;
    }

    switch (motion) {
      case KoriMotion.waveGreeting:
        final wave = math.sin(t * math.pi * 6);
        final sway = math.sin(t * math.pi * 3) * mirrorDir;
        final waveRightInstead = mirrorDir < 0;
        return _KoriPose(
          offsetX: sway * 1.4 * env,
          offsetY: -math.sin(t * math.pi * 4).abs() * 3.0 * env,
          bodyTilt: sway * 0.075 * env,
          scaleX: 1.0 - 0.02 * env,
          scaleY: 1.0 + 0.025 * env,
          leftWingAngle: waveRightInstead
              ? -2.30 + env * (0.18 + sway * 0.14)
              : -2.30 + env * (1.42 + wave * 0.45),
          rightWingAngle: waveRightInstead
              ? 2.30 - env * (1.42 + wave * 0.45)
              : 2.30 - env * (0.18 + sway * 0.14),
          leftFootLift: waveRightInstead ? math.max(0.0, math.sin(t * math.pi * 4)) * 2.4 * env : 0.0,
          rightFootLift: waveRightInstead ? 0.0 : math.max(0.0, math.sin(t * math.pi * 4)) * 2.4 * env,
          footTilt: sway * 0.06 * env,
          tuftLag: -sway * 0.10 * env,
          blinkAmount: pulseBlink(0.55),
          happyEyes: step == 6,
          sparkOpacity: 0.0,
          chirpOpen: env * 0.35,
        );

      case KoriMotion.waddleDance:
        final rock = math.sin(t * math.pi * 6) * mirrorDir;
        return _KoriPose(
          offsetX: rock * 3.2 * env,
          offsetY: -rock.abs() * 2.8 * env,
          bodyTilt: rock * 0.15 * env,
          scaleX: 1.0 + rock.abs() * 0.03 * env,
          scaleY: 1.0 - rock.abs() * 0.025 * env,
          leftWingAngle: -2.28 + env * (0.42 - rock * 0.38),
          rightWingAngle: 2.28 - env * (0.42 + rock * 0.38),
          leftFootLift: math.max(0.0, rock) * 3.6 * env,
          rightFootLift: math.max(0.0, -rock) * 3.6 * env,
          footTilt: rock * 0.18 * env,
          tuftLag: -rock * 0.18 * env,
          blinkAmount: pulseBlink(0.45),
          happyEyes: step == 6,
          sparkOpacity: 0.0,
          chirpOpen: rock.abs() * 0.3,
        );

      case KoriMotion.happyHop:
        // Double hop with squash anticipation & airborne stretch.
        final double bounceWave = math.sin(t * math.pi * 2);
        final airborne = bounceWave.abs();
        final crouch = (t < 0.12 || (t > 0.44 && t < 0.56)) ? math.sin(t * math.pi * 8).abs() : 0.0;
        final lift = airborne * 8.5 * env;
        return _KoriPose(
          offsetX: 0.0,
          offsetY: crouch * 2.0 - lift,
          bodyTilt: math.sin(t * math.pi * 4) * 0.05 * mirrorDir * env,
          scaleX: 1.0 + crouch * 0.07 - airborne * 0.05 * env,
          scaleY: 1.0 - crouch * 0.08 + airborne * 0.06 * env,
          leftWingAngle: -2.28 + env * (0.35 + airborne * 1.45),
          rightWingAngle: 2.28 - env * (0.35 + airborne * 1.45),
          leftFootLift: airborne * 3.5 * env,
          rightFootLift: airborne * 3.5 * env,
          footTilt: -airborne * 0.18 * env,
          tuftLag: airborne * 0.15 * env,
          blinkAmount: 0.0,
          happyEyes: airborne > 0.45 || step == 6,
          sparkOpacity: (airborne * env).clamp(0.0, 1.0),
          chirpOpen: airborne * 0.75,
        );

      case KoriMotion.curiousPeek:
        final peekCurve = math.sin(t * math.pi * 2) * mirrorDir;
        final tilt = peekCurve * 0.17 * env;
        final doubleBlink = math.max(pulseBlink(0.32), pulseBlink(0.68));
        return _KoriPose(
          offsetX: peekCurve * 2.4 * env,
          offsetY: -env * 1.6,
          bodyTilt: tilt,
          scaleX: 1.0,
          scaleY: 1.0 + env * 0.02,
          leftWingAngle: -2.25 + math.max(0.0, peekCurve) * 0.95 * env,
          rightWingAngle: 2.25 - math.max(0.0, -peekCurve) * 0.95 * env,
          leftFootLift: 0.0,
          rightFootLift: 0.0,
          footTilt: tilt * 0.4,
          tuftLag: -tilt * 0.8,
          blinkAmount: doubleBlink,
          happyEyes: false,
          sparkOpacity: 0.0,
          chirpOpen: 0.0,
        );

      case KoriMotion.cheerSalute:
        final cheerPulse = math.sin(t * math.pi * 5).abs();
        return _KoriPose(
          offsetX: math.sin(t * math.pi * 5) * 1.5 * mirrorDir * env,
          offsetY: -cheerPulse * 4.2 * env,
          bodyTilt: math.sin(t * math.pi * 5) * 0.07 * mirrorDir * env,
          scaleX: 1.0 - cheerPulse * 0.03 * env,
          scaleY: 1.0 + cheerPulse * 0.04 * env,
          leftWingAngle: -2.25 + env * (1.35 + cheerPulse * 0.35),
          rightWingAngle: 2.25 - env * (1.35 + cheerPulse * 0.35),
          leftFootLift: cheerPulse * 2.2 * env,
          rightFootLift: cheerPulse * 2.2 * env,
          footTilt: math.sin(t * math.pi * 10) * 0.14 * env,
          tuftLag: -math.sin(t * math.pi * 5) * 0.12 * mirrorDir * env,
          blinkAmount: 0.0,
          happyEyes: env > 0.20 || step == 6,
          sparkOpacity: env,
          chirpOpen: env * 0.85,
        );

      case KoriMotion.spinTwirl:
        // Ice-skate slide & simulated 3D spin twirl with wings spread out.
        final spinAngle = t * math.pi * 2;
        final squeezeX = (0.35 + 0.65 * math.cos(spinAngle).abs()).clamp(0.35, 1.0);
        final slideX = math.sin(t * math.pi * 2) * 4.2 * mirrorDir * env;
        return _KoriPose(
          offsetX: slideX,
          offsetY: -env * 4.5,
          bodyTilt: math.sin(t * math.pi * 2) * 0.10 * mirrorDir * env,
          scaleX: squeezeX,
          scaleY: 1.0 + (1.0 - squeezeX) * 0.08,
          leftWingAngle: -2.25 + env * 0.88,
          rightWingAngle: 2.25 - env * 0.88,
          leftFootLift: env * 2.8,
          rightFootLift: env * 1.4,
          footTilt: -0.15 * mirrorDir * env,
          tuftLag: -math.sin(t * math.pi * 4) * 0.22 * env,
          blinkAmount: 0.0,
          happyEyes: env > 0.15,
          sparkOpacity: env * 0.9,
          chirpOpen: env * 0.45,
        );

      case KoriMotion.thinkerBob:
        // Thoughtful nod holding one wing near chin, then bright idea glint.
        final nod = math.sin(t * math.pi * 3) * 0.8;
        final raiseLeft = mirrorDir >= 0;
        return _KoriPose(
          offsetX: 1.6 * mirrorDir * env,
          offsetY: nod * 1.8 * env,
          bodyTilt: 0.11 * mirrorDir * env,
          scaleX: 1.0,
          scaleY: 1.0 + 0.02 * env,
          leftWingAngle: raiseLeft ? -2.28 + env * 1.22 : -2.28,
          rightWingAngle: raiseLeft ? 2.28 : 2.28 - env * 1.22,
          leftFootLift: 0.0,
          rightFootLift: 0.0,
          footTilt: 0.05 * mirrorDir * env,
          tuftLag: -0.14 * mirrorDir * env,
          blinkAmount: pulseBlink(0.42),
          happyEyes: t > 0.72 && t < 0.90,
          sparkOpacity: t > 0.58 ? ((t - 0.58) / 0.22).clamp(0.0, 1.0) * env : 0.0,
          chirpOpen: 0.0,
        );

      case KoriMotion.wingStretch:
        // Wide wing stretch + gentle tiptoe lift & calm sway.
        final stretch = math.sin(t * math.pi).clamp(0.0, 1.0);
        return _KoriPose(
          offsetX: math.sin(t * math.pi * 2) * 1.5 * mirrorDir * stretch,
          offsetY: -stretch * 3.8,
          bodyTilt: math.sin(t * math.pi * 2) * 0.06 * mirrorDir * stretch,
          scaleX: 1.0 - stretch * 0.04,
          scaleY: 1.0 + stretch * 0.06,
          leftWingAngle: -2.30 + stretch * 0.92,
          rightWingAngle: 2.30 - stretch * 0.92,
          leftFootLift: stretch * 1.8,
          rightFootLift: stretch * 1.8,
          footTilt: -stretch * 0.12,
          tuftLag: -math.sin(t * math.pi * 2) * 0.10 * stretch,
          blinkAmount: pulseBlink(0.25),
          happyEyes: stretch > 0.55,
          sparkOpacity: stretch * 0.45,
          chirpOpen: stretch * 0.3,
        );
    }
  }

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final pose = _computePose();

    final outerPlumage = Paint()..color = const Color(0xFF0C1E46);
    final cobaltHighlight = Paint()..color = const Color(0xFF1D4ED8);
    final bellyWhite = Paint()..color = const Color(0xFFEFF6FF);
    final beakOrange = Paint()..color = const Color(0xFFF59E0B);
    final goldAccent = Paint()..color = const Color(0xFFFDE68A);
    final eyeDark = Paint()..color = const Color(0xFF09111F);
    final cheekBlush = Paint()..color = const Color(0xFFFCA5A5).withValues(alpha: 0.45);
    final outline = Paint()
      ..color = const Color(0xFF93C5FD).withValues(alpha: 0.58)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;

    // Ground shadow scales subtly with jump height.
    final shadowScale = (1.0 - ((-pose.offsetY).clamp(0.0, 10.0) * 0.035)).clamp(0.65, 1.0);
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset(w * 0.50 + pose.offsetX * 0.4, h * 0.94),
        width: w * 0.44 * shadowScale,
        height: h * 0.055 * shadowScale,
      ),
      Paint()..color = const Color(0xFF040915).withValues(alpha: 0.45 * shadowScale),
    );

    // Expressive amber sparkles on Hop / Cheer peaks.
    if (pose.sparkOpacity > 0.05) {
      final sparkPaint = Paint()
        ..color = const Color(0xFFFDE68A).withValues(alpha: pose.sparkOpacity * 0.9)
        ..style = PaintingStyle.fill;
      void drawStar(Offset c, double r) {
        final p = Path()
          ..moveTo(c.dx, c.dy - r)
          ..lineTo(c.dx + r * 0.34, c.dy - r * 0.34)
          ..lineTo(c.dx + r, c.dy)
          ..lineTo(c.dx + r * 0.34, c.dy + r * 0.34)
          ..lineTo(c.dx, c.dy + r)
          ..lineTo(c.dx - r * 0.34, c.dy + r * 0.34)
          ..lineTo(c.dx - r, c.dy)
          ..lineTo(c.dx - r * 0.34, c.dy - r * 0.34)
          ..close();
        canvas.drawPath(p, sparkPaint);
      }

      drawStar(Offset(w * 0.14, h * 0.16), w * 0.055);
      drawStar(Offset(w * 0.86, h * 0.14), w * 0.048);
    }

    canvas.save();
    // Pivot body around bottom center for natural squash/stretch & waddle tilt.
    canvas.translate(w * 0.50 + pose.offsetX, h * 0.86 + pose.offsetY);
    canvas.rotate(pose.bodyTilt);
    canvas.scale(pose.scaleX, pose.scaleY);
    canvas.translate(-w * 0.50, -h * 0.86);

    // Left & Right animated feet.
    canvas.save();
    canvas.translate(w * 0.345, h * 0.89 - pose.leftFootLift);
    canvas.rotate(-pose.footTilt);
    canvas.drawOval(Rect.fromCenter(center: Offset.zero, width: w * 0.19, height: h * 0.10), beakOrange);
    canvas.restore();

    canvas.save();
    canvas.translate(w * 0.655, h * 0.89 - pose.rightFootLift);
    canvas.rotate(pose.footTilt);
    canvas.drawOval(Rect.fromCenter(center: Offset.zero, width: w * 0.19, height: h * 0.10), beakOrange);
    canvas.restore();

    // Right flipper (animated independently).
    canvas.save();
    canvas.translate(w * 0.76, h * 0.48);
    canvas.rotate(pose.rightWingAngle);
    canvas.drawOval(Rect.fromLTWH(-w * 0.04, -h * 0.25, w * 0.16, h * 0.30), cobaltHighlight);
    canvas.drawOval(Rect.fromLTWH(-w * 0.04, -h * 0.25, w * 0.16, h * 0.30), outline);
    canvas.restore();

    // Left flipper (animated independently).
    canvas.save();
    canvas.translate(w * 0.24, h * 0.48);
    canvas.rotate(pose.leftWingAngle);
    canvas.drawOval(Rect.fromLTWH(-w * 0.12, -h * 0.25, w * 0.16, h * 0.30), cobaltHighlight);
    canvas.drawOval(Rect.fromLTWH(-w * 0.12, -h * 0.25, w * 0.16, h * 0.30), outline);
    canvas.restore();

    // Top head feather tuft with inertia lag.
    canvas.save();
    canvas.translate(w * 0.50, h * 0.14);
    canvas.rotate(pose.tuftLag);
    canvas.translate(-w * 0.50, -h * 0.14);
    final tuft = Path()
      ..moveTo(w * 0.48, h * 0.14)
      ..quadraticBezierTo(w * 0.52, h * 0.03, w * 0.59, h * 0.09)
      ..quadraticBezierTo(w * 0.54, h * 0.13, w * 0.53, h * 0.15)
      ..close();
    canvas.drawPath(tuft, cobaltHighlight);
    canvas.restore();

    // Torso & head plumage.
    final bodyRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(w * 0.20, h * 0.13, w * 0.60, h * 0.75),
      Radius.circular(w * 0.29),
    );
    canvas.drawRRect(bodyRect, outerPlumage);
    canvas.drawRRect(bodyRect, outline);

    canvas.drawOval(
      Rect.fromLTWH(w * 0.27, h * 0.42, w * 0.46, h * 0.41),
      bellyWhite,
    );

    canvas.drawOval(Rect.fromLTWH(w * 0.27, h * 0.22, w * 0.25, h * 0.24), bellyWhite);
    canvas.drawOval(Rect.fromLTWH(w * 0.48, h * 0.22, w * 0.25, h * 0.24), bellyWhite);

    canvas.drawOval(Rect.fromLTWH(w * 0.28, h * 0.36, w * 0.09, h * 0.055), cheekBlush);
    canvas.drawOval(Rect.fromLTWH(w * 0.63, h * 0.36, w * 0.09, h * 0.055), cheekBlush);

    // Expressive eyes: happy crescent arcs, blinking eyelids, or glossy open eyes.
    if (pose.happyEyes) {
      final happyEye = Paint()
        ..color = const Color(0xFF09111F)
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeWidth = 2.2;
      canvas.drawArc(Rect.fromLTWH(w * 0.33, h * 0.29, w * 0.11, h * 0.08), 3.14, 3.14, false, happyEye);
      canvas.drawArc(Rect.fromLTWH(w * 0.56, h * 0.29, w * 0.11, h * 0.08), 3.14, 3.14, false, happyEye);
    } else if (pose.blinkAmount > 0.55) {
      final blinkPaint = Paint()
        ..color = const Color(0xFF09111F)
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeWidth = 2.0;
      canvas.drawLine(Offset(w * 0.34, h * 0.32), Offset(w * 0.44, h * 0.32), blinkPaint);
      canvas.drawLine(Offset(w * 0.56, h * 0.32), Offset(w * 0.66, h * 0.32), blinkPaint);
    } else {
      final openness = (1.0 - pose.blinkAmount * 0.85).clamp(0.25, 1.0);
      canvas.save();
      canvas.translate(0, h * 0.32 * (1 - openness));
      canvas.scale(1.0, openness);
      canvas.drawCircle(Offset(w * 0.39, h * 0.32), w * 0.05, eyeDark);
      canvas.drawCircle(Offset(w * 0.61, h * 0.32), w * 0.05, eyeDark);
      canvas.drawCircle(Offset(w * 0.405, h * 0.305), w * 0.017, bellyWhite);
      canvas.drawCircle(Offset(w * 0.625, h * 0.305), w * 0.017, bellyWhite);
      canvas.restore();
    }

    // Beak with subtle joyful chirp modulation.
    final beak = Path()
      ..moveTo(w * 0.44, h * 0.36)
      ..quadraticBezierTo(w * 0.50, h * 0.34, w * 0.56, h * 0.36)
      ..quadraticBezierTo(w * 0.50, h * (0.43 + pose.chirpOpen * 0.02), w * 0.44, h * 0.36)
      ..close();
    canvas.drawPath(beak, beakOrange);

    // Chest navigator diamond pin.
    final badgePin = Path()
      ..moveTo(w * 0.50, h * 0.55)
      ..lineTo(w * 0.55, h * 0.61)
      ..lineTo(w * 0.50, h * 0.67)
      ..lineTo(w * 0.45, h * 0.61)
      ..close();
    canvas.drawPath(badgePin, cobaltHighlight);
    canvas.drawCircle(
      Offset(w * 0.50, h * 0.61),
      w * (0.016 + pose.sparkOpacity * 0.008),
      goldAccent,
    );

    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _KoriPenguinPainter oldDelegate) =>
      oldDelegate.step != step ||
      oldDelegate.motion != motion ||
      oldDelegate.progress != progress ||
      oldDelegate.mirrorDir != mirrorDir;
}

/// Atmospheric full-area loading stage featuring Kori Penguin instead of plain blank spinners.
class KoriLoadingView extends StatelessWidget {
  const KoriLoadingView({
    super.key,
    required this.message,
    this.submessage,
    this.moodStep = 6,
  });

  final String message;
  final String? submessage;
  final int moodStep;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 320),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Stack(
                alignment: Alignment.center,
                children: [
                  Container(
                    width: 118,
                    height: 118,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: AppColors.skyAccent.withValues(alpha: 0.22),
                        width: 1.2,
                      ),
                    ),
                  ),
                  Container(
                    width: 96,
                    height: 96,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: AppColors.royalCobalt.withValues(alpha: 0.16),
                    ),
                  ),
                  KoriPenguinMascot(moodStep: 8, size: 88, seedKey: message),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                message,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
              ),
              if (submessage != null) ...[
                const SizedBox(height: 6),
                Text(
                  submessage!,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    height: 1.4,
                    color: Colors.white.withValues(alpha: 0.74),
                  ),
                ),
              ],
              const SizedBox(height: 16),
              ClipRRect(
                borderRadius: BorderRadius.circular(999),
                child: const SizedBox(
                  width: 150,
                  child: LinearProgressIndicator(
                    minHeight: 4.5,
                    backgroundColor: AppColors.cobaltSoft,
                    color: AppColors.warmAmber,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Compact Kori companion card shown across Dashboard, Modules, Auth, and Account pages.
class KoriCompanionStrip extends StatelessWidget {
  const KoriCompanionStrip({
    super.key,
    required this.message,
    this.badge = 'Kori',
    this.moodStep = 3,
    this.seamless = false,
    this.actionLabel,
    this.onAction,
  });

  final String message;
  final String badge;
  final int moodStep;
  final bool seamless;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final row = Row(
      children: [
        KoriPenguinMascot(
          moodStep: moodStep,
          size: seamless ? 54 : 50,
          seedKey: badge,
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                badge,
                style: const TextStyle(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.warmAmber,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                message,
                style: TextStyle(
                  fontSize: 12,
                  height: 1.4,
                  color: Colors.white.withValues(alpha: seamless ? 0.90 : 0.88),
                ),
              ),
            ],
          ),
        ),
        if (actionLabel != null && onAction != null) ...[
          const SizedBox(width: 8),
          TextButton(
            onPressed: onAction,
            style: TextButton.styleFrom(
              foregroundColor: AppColors.skyAccent,
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              minimumSize: const Size(0, 32),
            ),
            child: Text(actionLabel!, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
          ),
        ],
      ],
    );

    if (seamless) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 2),
        child: row,
      );
    }

    return Container(
      padding: const EdgeInsets.fromLTRB(12, 10, 14, 10),
      decoration: BoxDecoration(
        color: const Color(0xFF0D182C).withValues(alpha: 0.88),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.skyAccent.withValues(alpha: 0.24)),
      ),
      child: row,
    );
  }
}
