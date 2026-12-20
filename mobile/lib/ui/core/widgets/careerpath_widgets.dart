import 'dart:math' as math;
import 'dart:ui';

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
    final maxR = (math.min(size.width, size.height) / 2) - 26;

    final gridPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.16)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;

    for (var ring = 1; ring <= 4; ring++) {
      canvas.drawCircle(center, maxR * (ring / 4), gridPaint);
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
      final tp = TextPainter(
        text: TextSpan(
          text: i < labels.length ? labels[i] : '',
          style: const TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: AppColors.inkSecondary,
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
      ..color = AppColors.skyAccent.withValues(alpha: 0.24)
      ..style = PaintingStyle.fill;
    final strokePaint = Paint()
      ..color = AppColors.skyAccent
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;

    canvas.drawPath(path, fillPaint);
    canvas.drawPath(path, strokePaint);

    final dotPaint = Paint()..color = AppColors.skyAccent;
    for (final pt in pts) {
      canvas.drawCircle(pt, 3.8, dotPaint);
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
        Positioned(
          top: -90,
          right: -70,
          child: IgnorePointer(
            child: Container(
              width: 240,
              height: 240,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    AppColors.royalCobalt.withValues(alpha: 0.30),
                    AppColors.royalCobalt.withValues(alpha: 0.0),
                  ],
                ),
              ),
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
    return ClipRRect(
      borderRadius: BorderRadius.circular(borderRadius),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: blurSigma, sigmaY: blurSigma),
        child: Container(
          decoration: BoxDecoration(
            color: const Color(0xFF0B1426).withValues(alpha: 0.86),
            borderRadius: BorderRadius.circular(borderRadius),
            border: Border.all(color: Colors.white.withValues(alpha: 0.16)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.45),
                blurRadius: 32,
                offset: const Offset(0, 16),
              ),
            ],
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (showAccentBar)
                Container(
                  height: 2.2,
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      colors: [
                        Color(0xFF0640E5),
                        Color(0xFF60A5FA),
                        Color(0xFFFDE68A),
                      ],
                    ),
                  ),
                ),
              Padding(padding: padding, child: child),
            ],
          ),
        ),
      ),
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

    return MidnightGlassCard(
      showAccentBar: true,
      padding: const EdgeInsets.fromLTRB(18, 16, 18, 18),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'RIASEC · O*NET 15-2051',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 1.4,
                        color: AppColors.skyAccent,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      t('Peta Potensi', 'Potential Map'),
                      style: const TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w700,
                        color: Colors.white,
                        letterSpacing: -0.3,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(
                  color: const Color(0xFF0640E5).withValues(alpha: 0.30),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: AppColors.skyAccent.withValues(alpha: 0.38),
                  ),
                ),
                child: Text(
                  '${st.code} ACTIVE',
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFFDBEAFE),
                    letterSpacing: 0.6,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 168,
            child: TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: 1),
              duration: const Duration(milliseconds: 350),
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
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.only(top: 12),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(color: Colors.white.withValues(alpha: 0.12)),
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${st.code} · ${t(st.roleId, st.roleEn)}',
                        style: const TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w600,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        t('Skor kematangan karier', 'Career maturity score'),
                        style: TextStyle(
                          fontSize: 11,
                          color: Colors.white.withValues(alpha: 0.58),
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
                          fontSize: 23,
                          fontWeight: FontWeight.w800,
                          color: AppColors.warmAmber,
                        ),
                      ),
                      TextSpan(
                        text: '/100',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: Colors.white.withValues(alpha: 0.45),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: AppColors.midnightCanvas,
              borderRadius: BorderRadius.circular(999),
              border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
            ),
            child: Row(
              children: List.generate(_stages.length, (idx) {
                final active = idx == _stageIdx;
                return Expanded(
                  child: GestureDetector(
                    onTap: () => setState(() => _stageIdx = idx),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(vertical: 7),
                      decoration: BoxDecoration(
                        color: active
                            ? const Color(0xFF0640E5)
                            : Colors.transparent,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        _stages[idx].code,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: active
                              ? Colors.white
                              : Colors.white.withValues(alpha: 0.62),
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
