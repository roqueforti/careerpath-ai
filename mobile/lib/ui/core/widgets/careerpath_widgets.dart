import 'dart:async';
import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import 'kori_3d_painter.dart';

export 'kori_3d_painter.dart' show KoriMotion;

class CareerPathBrandMark extends StatefulWidget {
  const CareerPathBrandMark({
    super.key,
    this.dark = false,
    this.size = 34,
  });

  final bool dark;
  final double size;

  @override
  State<CareerPathBrandMark> createState() => _CareerPathBrandMarkState();
}

class _CareerPathBrandMarkState extends State<CareerPathBrandMark>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  Timer? _ambientTimer;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1450),
    );
    _ctrl.addStatusListener((status) {
      if (status == AnimationStatus.completed && mounted) {
        _ambientTimer?.cancel();
        _ambientTimer = Timer(const Duration(milliseconds: 3800), () {
          if (mounted) _ctrl.forward(from: 0);
        });
      }
    });
    _ctrl.forward();
  }

  @override
  void dispose() {
    _ambientTimer?.cancel();
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        RepaintBoundary(
          child: SizedBox(
            width: widget.size,
            height: widget.size,
            child: AnimatedBuilder(
              animation: _ctrl,
              builder: (context, _) => CustomPaint(
                painter: _KutubBrandLogoPainter(
                  phase: _ctrl.value,
                  dark: widget.dark,
                ),
              ),
            ),
          ),
        ),
        const SizedBox(width: 10),
        Text(
          'Kutub',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            letterSpacing: -0.35,
            color: widget.dark ? Colors.white : AppColors.inkPrimary,
          ),
        ),
      ],
    );
  }
}

class _KutubBrandLogoPainter extends CustomPainter {
  const _KutubBrandLogoPainter({required this.phase, required this.dark});

  final double phase;
  final bool dark;

  @override
  void paint(Canvas canvas, Size size) {
    final s = math.min(size.width, size.height);
    canvas.save();
    canvas.scale(s / 512.0, s / 512.0);
    const center = Offset(256, 256);

    final ringPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 34
      ..strokeCap = StrokeCap.round
      ..shader = const LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Color(0xFFDBEAFE), Color(0xFF60A5FA), Color(0xFF2563EB)],
      ).createShader(const Rect.fromLTWH(76, 76, 360, 360));
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: 180),
      -math.pi / 2 + 0.50,
      math.pi * 2 - 1.00,
      false,
      ringPaint,
    );

    final orbitAngle = math.sin(phase * math.pi * 2) * 0.14;
    canvas.save();
    canvas.translate(256, 256);
    canvas.rotate(orbitAngle);
    canvas.translate(-256, -256);
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: 144),
      2.65,
      1.35,
      false,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 8
        ..strokeCap = StrokeCap.round
        ..color = const Color(0xFFDBEAFE).withValues(alpha: 0.52),
    );
    canvas.restore();

    canvas.save();
    canvas.translate(256, 256);
    canvas.rotate(-orbitAngle);
    canvas.translate(-256, -256);
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: 144),
      -0.48,
      1.35,
      false,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 8
        ..strokeCap = StrokeCap.round
        ..color = const Color(0xFF93C5FD).withValues(alpha: 0.48),
    );
    canvas.restore();

    // Springy magnetic north calibration settle decaying smoothly back to 0 at phase = 1.0
    final env = math.sin(phase * math.pi);
    final needleSway = math.sin(phase * math.pi * 3) * env * 0.24;
    canvas.save();
    canvas.translate(256, 256);
    canvas.rotate(needleSway);
    canvas.translate(-256, -256);

    void drawPoly(List<Offset> pts, Color color) {
      final path = Path()..addPolygon(pts, true);
      canvas.drawPath(path, Paint()..color = color);
    }

    drawPoly(const [Offset(104, 256), Offset(226, 226), Offset(256, 256)], const Color(0xFFEFF6FF));
    drawPoly(const [Offset(104, 256), Offset(256, 256), Offset(226, 286)], const Color(0xFF60A5FA));
    drawPoly(const [Offset(408, 256), Offset(256, 256), Offset(286, 226)], const Color(0xFF93C5FD));
    drawPoly(const [Offset(408, 256), Offset(286, 286), Offset(256, 256)], const Color(0xFF2563EB));
    drawPoly(const [Offset(256, 408), Offset(216, 282), Offset(256, 256)], const Color(0xFF93C5FD));
    drawPoly(const [Offset(256, 408), Offset(256, 256), Offset(296, 282)], const Color(0xFF1E3A8A));
    drawPoly(const [Offset(256, 30), Offset(212, 230), Offset(256, 256)], const Color(0xFFFDE68A));
    drawPoly(const [Offset(256, 30), Offset(256, 256), Offset(300, 230)], const Color(0xFFD97706));
    canvas.restore();

    final coreScale = 0.95 + 0.10 * (0.5 + 0.5 * math.sin(phase * math.pi * 4));
    canvas.save();
    canvas.translate(256, 256);
    canvas.scale(coreScale, coreScale);
    canvas.translate(-256, -256);
    drawPoly(
      const [Offset(256, 222), Offset(290, 256), Offset(256, 290), Offset(222, 256)],
      dark ? const Color(0xFF09111F) : const Color(0xFF0B1938),
    );
    drawPoly(
      const [Offset(256, 236), Offset(276, 256), Offset(256, 276), Offset(236, 256)],
      Colors.white,
    );
    drawPoly(
      const [Offset(256, 245), Offset(267, 256), Offset(256, 267), Offset(245, 256)],
      const Color(0xFF3B82F6),
    );
    canvas.restore();
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _KutubBrandLogoPainter oldDelegate) =>
      oldDelegate.phase != phase || oldDelegate.dark != dark;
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

enum KutubMotif {
  compass,
  crystal,
  isobars,
  orbit,
  prisms,
  aurora,
}

class AtmosphericBackdrop extends StatelessWidget {
  const AtmosphericBackdrop({
    super.key,
    this.imageAsset,
    required this.child,
    this.imageOpacity = 0.72,
    this.motif,
  });

  final String? imageAsset;
  final Widget child;
  final double imageOpacity;
  final KutubMotif? motif;

  KutubMotif get _resolvedMotif {
    if (motif != null) return motif!;
    final asset = imageAsset ?? '';
    if (asset.contains('workbench') || asset.contains('dial')) return KutubMotif.isobars;
    if (asset.contains('mentor') || asset.contains('orbit')) return KutubMotif.aurora;
    return KutubMotif.compass;
  }

  @override
  Widget build(BuildContext context) {
    final activeMotif = _resolvedMotif;
    final asset = imageAsset;
    return Stack(
      fit: StackFit.expand,
      children: [
        ColoredBox(
          color: AppColors.midnightCanvas,
          child: asset == null
              ? const SizedBox.expand()
              : AnimatedSwitcher(
                  duration: const Duration(milliseconds: 520),
                  switchInCurve: Curves.easeOutCubic,
                  switchOutCurve: Curves.easeInCubic,
                  child: Opacity(
                    key: ValueKey(asset),
                    opacity: imageOpacity,
                    child: Image.asset(
                      asset,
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
        IgnorePointer(
          child: TweenAnimationBuilder<double>(
            key: ValueKey(activeMotif),
            tween: Tween<double>(begin: 0.0, end: 1.0),
            duration: const Duration(milliseconds: 680),
            curve: Curves.easeOutCubic,
            builder: (context, t, _) => CustomPaint(
              painter: _KutubBackdropMotifPainter(motif: activeMotif, reveal: t),
              size: Size.infinite,
            ),
          ),
        ),
        child,
      ],
    );
  }
}

class _KutubBackdropMotifPainter extends CustomPainter {
  const _KutubBackdropMotifPainter({
    required this.motif,
    required this.reveal,
  });

  final KutubMotif motif;
  final double reveal;

  @override
  void paint(Canvas canvas, Size size) {
    final ice = AppColors.skyAccent.withValues(alpha: 0.30 * reveal);
    final cobalt = AppColors.royalCobalt.withValues(alpha: 0.42 * reveal);
    final amber = AppColors.warmAmber.withValues(alpha: 0.36 * reveal);

    final strokeIce = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4
      ..color = ice;

    final strokeCobalt = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..color = cobalt;

    final strokeAmber = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4
      ..color = amber;

    final fillAmber = Paint()
      ..style = PaintingStyle.fill
      ..color = AppColors.warmAmber.withValues(alpha: 0.30 * reveal);

    switch (motif) {
      case KutubMotif.compass:
        final c = Offset(size.width * 0.86, size.height * 0.16 + (1 - reveal) * 12);
        canvas.drawCircle(c, 130 * (0.85 + 0.15 * reveal), strokeIce);
        canvas.drawCircle(c, 92, strokeCobalt);
        canvas.drawLine(Offset(c.dx, c.dy - 145), Offset(c.dx, c.dy + 145), strokeIce);
        canvas.drawLine(Offset(c.dx - 110, c.dy), Offset(c.dx + 110, c.dy), strokeIce);
        final beacon = Path()
          ..moveTo(c.dx, c.dy - 118)
          ..lineTo(c.dx + 9, c.dy - 10)
          ..lineTo(c.dx, c.dy)
          ..lineTo(c.dx - 9, c.dy - 10)
          ..close();
        canvas.drawPath(beacon, fillAmber);
        break;

      case KutubMotif.crystal:
        final c = Offset(size.width * 0.82, size.height * 0.82 + (1 - reveal) * 14);
        for (int ring = 0; ring < 3; ring++) {
          final r = 56.0 + ring * 38.0;
          final hex = Path();
          for (int i = 0; i < 6; i++) {
            final a = (i * math.pi / 3) - math.pi / 2 + (1 - reveal) * 0.18;
            final p = Offset(c.dx + math.cos(a) * r, c.dy + math.sin(a) * r);
            if (i == 0) {
              hex.moveTo(p.dx, p.dy);
            } else {
              hex.lineTo(p.dx, p.dy);
            }
          }
          hex.close();
          canvas.drawPath(hex, ring == 1 ? strokeCobalt : strokeIce);
        }
        canvas.drawCircle(Offset(c.dx, c.dy - 132), 3.2, fillAmber);
        break;

      case KutubMotif.isobars:
        for (int i = 0; i < 3; i++) {
          final dxShift = (1 - reveal) * (16 + i * 6);
          final p = Path()
            ..moveTo(size.width + dxShift, size.height * (0.12 + i * 0.08))
            ..cubicTo(
              size.width * 0.65,
              size.height * (0.26 + i * 0.05),
              size.width * 0.58,
              size.height * (0.50 + i * 0.04),
              size.width + dxShift,
              size.height * (0.72 + i * 0.06),
            );
          canvas.drawPath(p, i == 2 ? strokeAmber : (i == 1 ? strokeCobalt : strokeIce));
        }
        break;

      case KutubMotif.orbit:
        final c = Offset(size.width * 0.78, size.height * 0.22);
        canvas.save();
        canvas.translate(c.dx, c.dy);
        canvas.rotate(-0.28 + (1 - reveal) * 0.10);
        canvas.drawOval(Rect.fromCenter(center: Offset.zero, width: 280, height: 112), strokeIce);
        canvas.drawOval(Rect.fromCenter(center: Offset.zero, width: 205, height: 78), strokeCobalt);
        final node = Path()
          ..moveTo(-110, -10)
          ..lineTo(-103, -3)
          ..lineTo(-110, 4)
          ..lineTo(-117, -3)
          ..close();
        canvas.drawPath(node, fillAmber);
        canvas.restore();
        break;

      case KutubMotif.prisms:
        final shift = (1 - reveal) * 14;
        final shardTop = Path()
          ..moveTo(size.width * 0.68, -10 + shift)
          ..lineTo(size.width + 10, size.height * 0.14)
          ..lineTo(size.width * 0.86, size.height * 0.30)
          ..lineTo(size.width * 0.56, size.height * 0.16)
          ..close();
        canvas.drawPath(shardTop, strokeIce);
        final shardBottom = Path()
          ..moveTo(0, size.height * 0.88 - shift)
          ..lineTo(size.width * 0.28, size.height * 0.74)
          ..lineTo(size.width * 0.38, size.height)
          ..close();
        canvas.drawPath(shardBottom, strokeCobalt);
        canvas.drawCircle(Offset(size.width * 0.86, size.height * 0.30), 3.0, fillAmber);
        break;

      case KutubMotif.aurora:
        final yOffset = (1 - reveal) * 10;
        final wave1 = Path()
          ..moveTo(-10, size.height * 0.18 + yOffset)
          ..quadraticBezierTo(
            size.width * 0.32,
            size.height * 0.05,
            size.width * 0.68,
            size.height * 0.17,
          )
          ..quadraticBezierTo(
            size.width * 0.86,
            size.height * 0.22,
            size.width + 10,
            size.height * 0.11,
          );
        final wave2 = Path()
          ..moveTo(-10, size.height * 0.24 + yOffset)
          ..quadraticBezierTo(
            size.width * 0.44,
            size.height * 0.12,
            size.width + 10,
            size.height * 0.20,
          );
        canvas.drawPath(wave1, strokeCobalt);
        canvas.drawPath(wave2, strokeAmber);
        break;
    }
  }

  @override
  bool shouldRepaint(covariant _KutubBackdropMotifPainter old) =>
      old.motif != motif || old.reveal != reveal;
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
    final radius = borderRadius > 20 ? 20.0 : borderRadius;
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: CustomPaint(
        painter: _MidnightCardFacetPainter(showAccentBar: showAccentBar),
        child: Container(
          decoration: BoxDecoration(
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Color(0xE6132344),
                Color(0xEC0D182C),
                Color(0xF209111F),
              ],
            ),
            borderRadius: BorderRadius.circular(radius),
            border: Border.all(
              color: showAccentBar
                  ? AppColors.skyAccent.withValues(alpha: 0.28)
                  : Colors.white.withValues(alpha: 0.15),
            ),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.36),
                blurRadius: 18,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          padding: padding,
          child: child,
        ),
      ),
    );
  }
}

class _MidnightCardFacetPainter extends CustomPainter {
  const _MidnightCardFacetPainter({required this.showAccentBar});

  final bool showAccentBar;

  @override
  void paint(Canvas canvas, Size size) {
    // Top-right polar facet arc highlight
    final arcPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2
      ..color = AppColors.skyAccent.withValues(alpha: 0.18);
    canvas.drawCircle(Offset(size.width * 0.94, size.height * 0.08), 54, arcPaint);

    // Top specular hairline bevel
    final topRim = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.0
      ..color = Colors.white.withValues(alpha: 0.14);
    canvas.drawLine(const Offset(18, 1), Offset(size.width - 18, 1), topRim);

    if (showAccentBar) {
      final accentPaint = Paint()
        ..shader = const LinearGradient(
          colors: [AppColors.warmAmber, AppColors.skyAccent],
        ).createShader(Rect.fromLTWH(20, 0, 72, 3));
      canvas.drawRRect(
        RRect.fromRectAndRadius(const Rect.fromLTWH(20, 0, 64, 2.5), const Radius.circular(99)),
        accentPaint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant _MidnightCardFacetPainter old) =>
      old.showAccentBar != showAccentBar;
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

/// Shared 3D interactive Kori Penguin mascot with per-instance varied choreography.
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
    with TickerProviderStateMixin {
  static int _nextInstanceSeed = 0;

  late final int _instanceId;
  late final AnimationController _choreoCtrl;
  late final AnimationController _orbitReturnCtrl;
  late KoriMotion _motion;
  Timer? _ambientTimer;
  Timer? _orbitReleaseTimer;

  double _userYaw = 0.0;
  double _userPitch = 0.0;
  double _returnStartYaw = 0.0;
  double _returnStartPitch = 0.0;

  @override
  void initState() {
    super.initState();
    _instanceId = _nextInstanceSeed++;
    _motion = _initialMotionForInstance(widget.moodStep, widget.seedKey, _instanceId);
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
    _orbitReturnCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 420),
    )..addListener(() {
        final ease = Curves.easeOutCubic.transform(_orbitReturnCtrl.value);
        setState(() {
          _userYaw = _returnStartYaw * (1.0 - ease);
          _userPitch = _returnStartPitch * (1.0 - ease);
        });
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
        final stride = _instanceId.isEven ? 3 : 5;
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
    _orbitReleaseTimer?.cancel();
    _choreoCtrl.dispose();
    _orbitReturnCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: () {
        _playNextMotion(cycle: true);
        widget.onTap?.call();
      },
      onHorizontalDragStart: (_) {
        _orbitReleaseTimer?.cancel();
        _orbitReturnCtrl.stop();
      },
      onHorizontalDragUpdate: (details) {
        setState(() {
          _userYaw += details.delta.dx * 0.025;
          _userPitch = (_userPitch + details.delta.dy * 0.015).clamp(-0.45, 0.45);
        });
      },
      onHorizontalDragEnd: (_) {
        _orbitReleaseTimer?.cancel();
        _orbitReleaseTimer = Timer(const Duration(milliseconds: 1400), () {
          if (!mounted) return;
          _returnStartYaw = _userYaw;
          _returnStartPitch = _userPitch;
          _orbitReturnCtrl.forward(from: 0);
        });
      },
      child: AnimatedBuilder(
        animation: _choreoCtrl,
        builder: (context, _) {
          return SizedBox(
            width: widget.size,
            height: widget.size * 1.1,
            child: CustomPaint(
              painter: Kori3DPainter(
                step: widget.moodStep,
                motion: _motion,
                progress: _choreoCtrl.value,
                mirrorDir: _instanceId.isOdd ? -1.0 : 1.0,
                userYaw: _userYaw,
                userPitch: _userPitch,
              ),
            ),
          );
        },
      ),
    );
  }
}

/// Playful Kori trivia shared across loading stages, companion banners, and the chat menu.
class KoriFunFact {
  const KoriFunFact({
    required this.tagId,
    required this.tagEn,
    required this.textId,
    required this.textEn,
  });

  final String tagId;
  final String tagEn;
  final String textId;
  final String textEn;
}

const kKoriFunFacts = <KoriFunFact>[
  KoriFunFact(
    tagId: 'Arti Nama',
    tagEn: 'Name Lore',
    textId:
        'Nama Kori (氷) artinya Es di bahasa Jepang—makanya aku penguin penghuni Kutub, biar kepala tetap dingin pas lihat daftar skill gap.',
    textEn:
        'In Japanese, Kōri (氷) means Ice—so I live at Kutub as a penguin, keeping cool whenever a tough skill gap pops up.',
  ),
  KoriFunFact(
    tagId: 'Kompas Karier',
    tagEn: 'Compass Lore',
    textId:
        'Kori juga singkatan santai Kompas Karier, sekaligus terdengar seperti Core karena progres diukur dari bukti nyata.',
    textEn:
        'Kori doubles as Kompas Karier and echoes Core—because real career progress relies on verified evidence.',
  ),
  KoriFunFact(
    tagId: 'Menu Sarapan',
    tagEn: 'Daily Diet',
    textId:
        'Fakta unik: Kori nggak makan ikan mentah. Sarapanku data Holland RIASEC dan entri portofolio Skill Passport.',
    textEn:
        'Fun fact: I skip raw fish. My breakfast is fresh Holland RIASEC data paired with verified Skill Passports.',
  ),
  KoriFunFact(
    tagId: 'Pin Berlian',
    tagEn: 'Chest Pin',
    textId:
        'Pin biru di dadaku bukan bros biasa—itu kompas L1 Explore sampai L4 Ready biar arah belajarmu nggak nyasar.',
    textEn:
        'My blue chest diamond isn’t ordinary bling—it marks L1 Explore through L4 Ready so you stay on course.',
  ),
  KoriFunFact(
    tagId: 'Makna Māori',
    tagEn: 'Māori Root',
    textId:
        'Di bahasa Māori, "kori" artinya bergerak. Meski langkah sayap penguin pendek, progres mingguan tetap jalan terus!',
    textEn:
        'In Māori, "kori" means to move. Small penguin steps still win when stacked every single week!',
  ),
  KoriFunFact(
    tagId: 'Alergi Kori',
    tagEn: 'Allergies',
    textId:
        'Aku paling alergi sama CV palsu, klaim tanpa bukti, dan kata negatif. Portofolio jujur auto bikin mataku berbinar!',
    textEn:
        'Zero tolerance for fake CVs, empty claims, or toxic vibes. Honest PROVE artifacts make my eyes sparkle.',
  ),
  KoriFunFact(
    tagId: 'Kenapa Kutub',
    tagEn: 'Why Kutub',
    textId:
        'Kenapa aplikasi ini bernama Kutub? Karena kutub adalah titik arah tempat semua kompas menunjuk—biar kariermu selalu punya arah jelas!',
    textEn:
        'Why Kutub? Because every compass points toward the pole—keeping your career direction anchored to true north!',
  ),
];

/// Atmospheric full-area loading stage featuring Kori Penguin and interactive fun trivia.
class KoriLoadingView extends StatefulWidget {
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
  State<KoriLoadingView> createState() => _KoriLoadingViewState();
}

class _KoriLoadingViewState extends State<KoriLoadingView> {
  late int _factIdx;

  @override
  void initState() {
    super.initState();
    _factIdx = widget.message.hashCode.abs() % kKoriFunFacts.length;
  }

  void _nextFact() {
    setState(() => _factIdx = (_factIdx + 1) % kKoriFunFacts.length);
  }

  @override
  Widget build(BuildContext context) {
    final isEn = Localizations.localeOf(context).languageCode == 'en';
    final fact = kKoriFunFacts[_factIdx];

    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 320),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Stack(
                alignment: Alignment.center,
                children: [
                  Container(
                    width: 108,
                    height: 108,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: AppColors.skyAccent.withValues(alpha: 0.22),
                        width: 1.2,
                      ),
                    ),
                  ),
                  Container(
                    width: 88,
                    height: 88,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: AppColors.royalCobalt.withValues(alpha: 0.16),
                    ),
                  ),
                  KoriPenguinMascot(
                    moodStep: 8,
                    size: 80,
                    seedKey: widget.message,
                    onTap: _nextFact,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                widget.message,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
              ),
              if (widget.submessage != null) ...[
                const SizedBox(height: 4),
                Text(
                  widget.submessage!,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    height: 1.4,
                    color: Colors.white.withValues(alpha: 0.74),
                  ),
                ),
              ],
              const SizedBox(height: 12),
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
              const SizedBox(height: 12),
              InkWell(
                borderRadius: BorderRadius.circular(14),
                onTap: _nextFact,
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.05),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: Colors.white.withValues(alpha: 0.10)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              '${isEn ? 'Kori Fun Fact' : 'Fakta Lucu Kori'} · ${isEn ? fact.tagEn : fact.tagId}',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: AppColors.warmAmber,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            isEn ? 'Tap' : 'Ketuk',
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                              color: AppColors.skyAccent,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        isEn ? fact.textEn : fact.textId,
                        style: TextStyle(
                          fontSize: 11.5,
                          height: 1.4,
                          color: Colors.white.withValues(alpha: 0.78),
                        ),
                      ),
                    ],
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

/// Compact Kori companion card with tap-to-read playful trivia across Dashboard and AI pages.
class KoriCompanionStrip extends StatefulWidget {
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
  State<KoriCompanionStrip> createState() => _KoriCompanionStripState();
}

class _KoriCompanionStripState extends State<KoriCompanionStrip> {
  int? _triviaIdx;

  void _cycleTrivia() {
    setState(() {
      _triviaIdx = _triviaIdx == null
          ? widget.badge.hashCode.abs() % kKoriFunFacts.length
          : (_triviaIdx! + 1) % kKoriFunFacts.length;
    });
  }

  @override
  Widget build(BuildContext context) {
    final isEn = Localizations.localeOf(context).languageCode == 'en';
    final fact = _triviaIdx != null ? kKoriFunFacts[_triviaIdx!] : null;

    final row = Row(
      children: [
        KoriPenguinMascot(
          moodStep: widget.moodStep,
          size: widget.seamless ? 54 : 50,
          seedKey: widget.badge,
          onTap: _cycleTrivia,
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      fact != null
                          ? '${isEn ? 'Kori Trivia' : 'Catatan Kori'} · ${isEn ? fact.tagEn : fact.tagId}'
                          : widget.badge,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.warmAmber,
                      ),
                    ),
                  ),
                  if (fact != null) ...[
                    GestureDetector(
                      onTap: () => setState(() => _triviaIdx = null),
                      child: Padding(
                        padding: const EdgeInsets.only(left: 6),
                        child: Text(
                          isEn ? 'Back' : 'Balik',
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w600,
                            color: Colors.white.withValues(alpha: 0.6),
                          ),
                        ),
                      ),
                    ),
                  ],
                  GestureDetector(
                    onTap: _cycleTrivia,
                    child: Padding(
                      padding: const EdgeInsets.only(left: 6),
                      child: Text(
                        fact != null
                            ? (isEn ? 'Next' : 'Fakta lain')
                            : (isEn ? 'Fun fact' : 'Info lucu'),
                        style: const TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.skyAccent,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 2),
              Text(
                fact != null ? (isEn ? fact.textEn : fact.textId) : widget.message,
                style: TextStyle(
                  fontSize: 12,
                  height: 1.4,
                  color: Colors.white.withValues(alpha: widget.seamless ? 0.90 : 0.88),
                ),
              ),
            ],
          ),
        ),
        if (widget.actionLabel != null && widget.onAction != null && fact == null) ...[
          const SizedBox(width: 8),
          TextButton(
            onPressed: widget.onAction,
            style: TextButton.styleFrom(
              foregroundColor: AppColors.skyAccent,
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              minimumSize: const Size(0, 32),
            ),
            child: Text(
              widget.actionLabel!,
              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ],
    );

    final wrappedRow = TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0.0, end: 1.0),
      duration: const Duration(milliseconds: 420),
      curve: Curves.easeOutCubic,
      builder: (context, t, child) {
        return Opacity(
          opacity: t,
          child: Transform.translate(
            offset: Offset(0, (1 - t) * 8),
            child: child,
          ),
        );
      },
      child: row,
    );

    if (widget.seamless) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 2),
        child: wrappedRow,
      );
    }

    return Container(
      padding: const EdgeInsets.fromLTRB(12, 10, 14, 10),
      decoration: BoxDecoration(
        color: const Color(0xFF0D182C).withValues(alpha: 0.88),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.skyAccent.withValues(alpha: 0.24)),
      ),
      child: wrappedRow,
    );
  }
}
