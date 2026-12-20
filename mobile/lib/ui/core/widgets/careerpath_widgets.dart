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
