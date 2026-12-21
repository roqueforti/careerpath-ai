import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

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

class _Vec3 {
  const _Vec3(this.x, this.y, this.z);
  final double x, y, z;

  _Vec3 operator +(_Vec3 o) => _Vec3(x + o.x, y + o.y, z + o.z);
  _Vec3 operator -(_Vec3 o) => _Vec3(x - o.x, y - o.y, z - o.z);
  _Vec3 scale(double sx, double sy, double sz) => _Vec3(x * sx, y * sy, z * sz);

  _Vec3 rotateX(double a) {
    final c = math.cos(a), s = math.sin(a);
    return _Vec3(x, y * c - z * s, y * s + z * c);
  }

  _Vec3 rotateY(double a) {
    final c = math.cos(a), s = math.sin(a);
    return _Vec3(x * c + z * s, y, -x * s + z * c);
  }

  _Vec3 rotateZ(double a) {
    final c = math.cos(a), s = math.sin(a);
    return _Vec3(x * c - y * s, x * s + y * c, z);
  }

  double dot(_Vec3 o) => x * o.x + y * o.y + z * o.z;

  _Vec3 cross(_Vec3 o) => _Vec3(
        y * o.z - z * o.y,
        z * o.x - x * o.z,
        x * o.y - y * o.x,
      );

  _Vec3 normalized() {
    final len = math.sqrt(x * x + y * y + z * z);
    if (len < 1e-6) return const _Vec3(0, 0, 1);
    return _Vec3(x / len, y / len, z / len);
  }
}

class _RenderItem {
  _RenderItem({required this.depth, required this.draw});
  final double depth;
  final void Function(Canvas canvas) draw;
}

class Kori3DPainter extends CustomPainter {
  Kori3DPainter({
    required this.step,
    required this.motion,
    required this.progress,
    this.mirrorDir = 1.0,
    this.userYaw = 0.0,
    this.userPitch = 0.0,
  });

  final int step;
  final KoriMotion motion;
  final double progress;
  final double mirrorDir;
  final double userYaw;
  final double userPitch;

  static const _lightKey = _Vec3(0.45, 0.58, 0.68);

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final t = progress.clamp(0.0, 1.0);
    final env = math.sin(t * math.pi).clamp(0.0, 1.0);
    final dir = mirrorDir;

    double pulseBlink(double center) {
      final d = ((t - center).abs() / 0.055).clamp(0.0, 1.0);
      return 1.0 - d;
    }

    // Compute 3D animation pose parameters
    var posX = 0.0;
    var posY = 0.0;
    var tiltZ = 0.0;
    var poseYaw = 0.0;
    var posePitch = 0.0;
    var sx = 1.0;
    var sy = 1.0;
    var lWingZ = -0.26;
    var lWingX = 0.0;
    var rWingZ = 0.26;
    var rWingX = 0.0;
    var lFootLift = 0.0;
    var rFootLift = 0.0;
    var footTilt = 0.0;
    var tuftLag = 0.0;
    var blinkAmount = 0.0;
    var happyEyes = step == 6;
    var sparkOpacity = 0.0;
    var chirp = 0.0;

    switch (motion) {
      case KoriMotion.waveGreeting:
        final wave = math.sin(t * math.pi * 6);
        final sway = math.sin(t * math.pi * 3) * dir;
        posX = sway * 0.04 * env;
        posY = math.sin(t * math.pi * 4).abs() * 0.07 * env;
        tiltZ = sway * 0.11 * env;
        poseYaw = sway * 0.22 * env;
        if (dir >= 0) {
          lWingZ = -0.26 - env * (1.55 + wave * 0.44);
          lWingX = -0.25 * env;
          rWingZ = 0.26 + 0.12 * env;
          rFootLift = math.max(0.0, math.sin(t * math.pi * 4)) * 0.06 * env;
        } else {
          rWingZ = 0.26 + env * (1.55 + wave * 0.44);
          rWingX = -0.25 * env;
          lWingZ = -0.26 - 0.12 * env;
          lFootLift = math.max(0.0, math.sin(t * math.pi * 4)) * 0.06 * env;
        }
        tuftLag = -tiltZ * 0.8;
        blinkAmount = pulseBlink(0.55);
        chirp = env * 0.35;
      case KoriMotion.waddleDance:
        final rock = math.sin(t * math.pi * 6) * dir;
        posX = rock * 0.11 * env;
        posY = rock.abs() * 0.06 * env;
        tiltZ = rock * 0.18 * env;
        poseYaw = rock * 0.30 * env;
        lWingZ = -0.32 - (0.36 - rock * 0.32) * env;
        rWingZ = 0.32 + (0.36 + rock * 0.32) * env;
        lWingX = rock * 0.35 * env;
        rWingX = -rock * 0.35 * env;
        lFootLift = math.max(0.0, rock) * 0.08 * env;
        rFootLift = math.max(0.0, -rock) * 0.08 * env;
        footTilt = rock * 0.20 * env;
        tuftLag = -rock * 0.18 * env;
        blinkAmount = pulseBlink(0.45);
        chirp = rock.abs() * 0.25;
      case KoriMotion.happyHop:
        final bounce = math.sin(t * math.pi * 2).abs();
        final crouch = (t < 0.13 || (t > 0.44 && t < 0.56)) ? math.sin(t * math.pi * 8).abs() : 0.0;
        posY = bounce * 0.24 * env - crouch * 0.04;
        tiltZ = math.sin(t * math.pi * 4) * 0.05 * dir * env;
        sx = 1.0 + crouch * 0.08 - bounce * 0.05 * env;
        sy = 1.0 - crouch * 0.09 + bounce * 0.07 * env;
        lWingZ = -0.30 - bounce * 1.45 * env;
        rWingZ = 0.30 + bounce * 1.45 * env;
        lFootLift = bounce * 0.08 * env;
        rFootLift = bounce * 0.08 * env;
        footTilt = -bounce * 0.18 * env;
        tuftLag = bounce * 0.14 * env;
        happyEyes = bounce > 0.42 || step == 6;
        sparkOpacity = (bounce * env).clamp(0.0, 1.0);
        chirp = bounce * 0.75;
      case KoriMotion.curiousPeek:
        final peek = math.sin(t * math.pi * 2) * dir;
        poseYaw = peek * 0.52 * env;
        tiltZ = -peek * 0.16 * env;
        posePitch = 0.08 * env;
        posX = peek * 0.06 * env;
        lWingZ = -0.26 - math.max(0.0, peek) * 0.72 * env;
        rWingZ = 0.26 + math.max(0.0, -peek) * 0.72 * env;
        blinkAmount = math.max(pulseBlink(0.32), pulseBlink(0.68));
        happyEyes = false;
        tuftLag = -tiltZ * 0.7;
      case KoriMotion.cheerSalute:
        final pulse = math.sin(t * math.pi * 5).abs();
        posY = pulse * 0.11 * env;
        tiltZ = math.sin(t * math.pi * 5) * 0.08 * dir * env;
        poseYaw = math.sin(t * math.pi * 5) * 0.20 * dir * env;
        lWingZ = -0.35 - env * (1.42 + pulse * 0.32);
        rWingZ = 0.35 + env * (1.42 + pulse * 0.32);
        lWingX = -0.20 * env;
        rWingX = -0.20 * env;
        lFootLift = pulse * 0.05 * env;
        rFootLift = pulse * 0.05 * env;
        happyEyes = env > 0.18 || step == 6;
        sparkOpacity = env;
        chirp = env * 0.8;
      case KoriMotion.spinTwirl:
        // Genuine full 360-degree 3D Y-axis rotation!
        final smoothT = t < 0.5 ? 2 * t * t : 1 - math.pow(-2 * t + 2, 2) / 2;
        poseYaw = smoothT * math.pi * 2 * dir;
        posY = env * 0.12;
        tiltZ = math.sin(t * math.pi * 2) * 0.10 * dir * env;
        lWingZ = -0.28 - env * 1.15;
        rWingZ = 0.28 + env * 1.15;
        happyEyes = env > 0.15;
        sparkOpacity = env * 0.9;
        chirp = env * 0.4;
      case KoriMotion.thinkerBob:
        final nod = math.sin(t * math.pi * 3);
        poseYaw = 0.35 * dir * env;
        tiltZ = -0.13 * dir * env;
        posePitch = nod * 0.09 * env;
        if (dir >= 0) {
          rWingZ = 0.28 + env * 0.92;
          rWingX = -env * 1.05;
        } else {
          lWingZ = -0.28 - env * 0.92;
          lWingX = -env * 1.05;
        }
        blinkAmount = pulseBlink(0.42);
        happyEyes = t > 0.72 && t < 0.92;
        sparkOpacity = t > 0.56 ? ((t - 0.56) / 0.22).clamp(0.0, 1.0) * env : 0.0;
      case KoriMotion.wingStretch:
        posY = env * 0.09;
        sy = 1.0 + env * 0.06;
        sx = 1.0 - env * 0.04;
        lWingZ = -0.26 - env * 1.25;
        rWingZ = 0.26 + env * 1.25;
        lWingX = env * 0.18;
        rWingX = env * 0.18;
        happyEyes = env > 0.55;
        sparkOpacity = env * 0.45;
    }

    final totalYaw = userYaw + poseYaw;
    final totalPitch = (userPitch + posePitch).clamp(-0.65, 0.65);

    // 3D to 2D perspective projector (Y-up in model -> Y-down in Flutter Canvas)
    const camDist = 4.6;
    final unitScale = math.min(w, h / 1.1) * 0.48;

    _Vec3 transformPoint(_Vec3 local) {
      var p = local.scale(sx, sy, sx);
      p = p.rotateZ(tiltZ);
      p = p.rotateY(totalYaw);
      p = p.rotateX(totalPitch);
      return _Vec3(p.x + posX, p.y + posY, p.z);
    }

    _Vec3 transformDir(_Vec3 localDir) {
      return localDir.rotateZ(tiltZ).rotateY(totalYaw).rotateX(totalPitch).normalized();
    }

    Offset project(_Vec3 world) {
      final perspective = camDist / (camDist - world.z).clamp(1.2, 10.0);
      return Offset(
        w * 0.50 + world.x * unitScale * perspective,
        h * 0.52 - world.y * unitScale * perspective,
      );
    }

    double radiusScale(_Vec3 world) {
      final perspective = camDist / (camDist - world.z).clamp(1.2, 10.0);
      return unitScale * perspective;
    }

    // Ground contact shadow
    final shadowShrink = (1.0 - posY * 1.3).clamp(0.68, 1.0);
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset(w * 0.50 + posX * unitScale * 0.7, h * 0.94),
        width: w * 0.46 * shadowShrink,
        height: h * 0.06 * shadowShrink,
      ),
      Paint()..color = const Color(0xFF030712).withValues(alpha: 0.45 * shadowShrink),
    );

    final items = <_RenderItem>[];

    // Helper for 3D volumetric shaded ellipsoid / upright capsule (no width inflation!)
    void addShadedVolume({
      required _Vec3 center,
      required _Vec3 normalAxis,
      required double rx,
      required double ry,
      double? rz,
      bool capsule = false,
      required Color baseColor,
      required Color highlightColor,
      required Color shadowColor,
      Color? rimColor,
      double depthBias = 0.0,
      double specularBoost = 0.35,
    }) {
      final wc = transformPoint(center);
      final wn = transformDir(normalAxis);
      final scr = project(wc);
      final pScale = radiusScale(wc);

      // Apparent horizontal foreshortening: at facing = 1.0, exact rx; sideways, smooth rz!
      final facing = wn.z.abs().clamp(0.0, 1.0);
      final sideRadius = rz ?? (rx * 0.72);
      final effectiveRx = sideRadius + (rx - sideRadius) * facing;
      final visRx = effectiveRx * pScale;
      final visRy = ry * pScale;

      final rect = Rect.fromCenter(center: scr, width: visRx * 2, height: visRy * 2);

      // Compute 3D lighting offset in screen space
      final lightAlign = Offset(
        (_lightKey.x - wn.x * 0.25).clamp(-0.6, 0.6),
        (-_lightKey.y - wn.y * 0.25).clamp(-0.6, 0.6),
      );

      items.add(_RenderItem(
        depth: wc.z + depthBias,
        draw: (c) {
          final paint = Paint()
            ..shader = RadialGradient(
              center: Alignment(lightAlign.dx, lightAlign.dy),
              radius: 0.95,
              colors: [highlightColor, baseColor, shadowColor],
              stops: [0.0, 0.45 + specularBoost * 0.2, 1.0],
            ).createShader(rect);
          if (capsule) {
            final rrect = RRect.fromRectAndRadius(rect, Radius.circular(visRx));
            c.drawRRect(rrect, paint);
            if (rimColor != null) {
              c.drawRRect(
                rrect,
                Paint()
                  ..color = rimColor
                  ..style = PaintingStyle.stroke
                  ..strokeWidth = (pScale * 0.032).clamp(0.8, 1.8),
              );
            }
          } else {
            c.drawOval(rect, paint);
            if (rimColor != null) {
              c.drawOval(
                rect,
                Paint()
                  ..color = rimColor
                  ..style = PaintingStyle.stroke
                  ..strokeWidth = (pScale * 0.032).clamp(0.8, 1.8),
              );
            }
          }
        },
      ));
    }

    // 1. Sleek Upright 3D Capsule Torso & Head (matches slim 48:66 penguin silhouette)
    addShadedVolume(
      center: const _Vec3(0, 0.02, 0),
      normalAxis: const _Vec3(0, 0, 1),
      rx: 0.50,
      ry: 0.74,
      rz: 0.42,
      capsule: true,
      baseColor: const Color(0xFF0C1E46),
      highlightColor: const Color(0xFF214594),
      shadowColor: const Color(0xFF060E24),
      rimColor: const Color(0xFF93C5FD).withValues(alpha: 0.55),
    );

    // 2. Belly Patch Dome
    addShadedVolume(
      center: const _Vec3(0, -0.15, 0.36),
      normalAxis: const _Vec3(0, -0.08, 1),
      rx: 0.37,
      ry: 0.44,
      rz: 0.18,
      baseColor: const Color(0xFFEFF6FF),
      highlightColor: const Color(0xFFFFFFFF),
      shadowColor: const Color(0xFFBFDBFE),
      depthBias: 0.02,
      specularBoost: 0.15,
    );

    // 3. Twin Face Masks
    for (final side in [-1.0, 1.0]) {
      addShadedVolume(
        center: _Vec3(side * 0.155, 0.30, 0.37),
        normalAxis: _Vec3(side * 0.18, 0.08, 1),
        rx: 0.21,
        ry: 0.22,
        rz: 0.12,
        baseColor: const Color(0xFFEFF6FF),
        highlightColor: const Color(0xFFFFFFFF),
        shadowColor: const Color(0xFFDBEAFE),
        depthBias: 0.03,
        specularBoost: 0.15,
      );

      // Cheeks
      addShadedVolume(
        center: _Vec3(side * 0.28, 0.18, 0.39),
        normalAxis: _Vec3(side * 0.32, 0.0, 0.94),
        rx: 0.075,
        ry: 0.045,
        rz: 0.04,
        baseColor: const Color(0xFFFCA5A5).withValues(alpha: 0.55),
        highlightColor: const Color(0xFFFECACA).withValues(alpha: 0.72),
        shadowColor: const Color(0xFFF87171).withValues(alpha: 0.35),
        depthBias: 0.04,
      );
    }

    // 4. Glossy 3D Eyes or Happy Crescent Eyes
    for (final side in [-1.0, 1.0]) {
      final we = transformPoint(_Vec3(side * 0.16, 0.32, 0.47));
      final pScale = radiusScale(we);
      final eyeCenter = project(we);
      final eyeNorm = transformDir(_Vec3(side * 0.18, 0.05, 1.0));
      if (eyeNorm.z > -0.15) {
        final foreshorten = (0.35 + 0.65 * eyeNorm.z.clamp(0.0, 1.0));
        items.add(_RenderItem(
          depth: we.z + 0.06,
          draw: (c) {
            if (happyEyes) {
              final p = Paint()
                ..color = const Color(0xFF060B16)
                ..style = PaintingStyle.stroke
                ..strokeCap = StrokeCap.round
                ..strokeWidth = (pScale * 0.052).clamp(1.5, 2.8);
              c.drawArc(
                Rect.fromCenter(
                  center: eyeCenter,
                  width: 0.145 * pScale * foreshorten,
                  height: 0.10 * pScale,
                ),
                math.pi,
                math.pi,
                false,
                p,
              );
            } else if (blinkAmount > 0.55) {
              final p = Paint()
                ..color = const Color(0xFF060B16)
                ..style = PaintingStyle.stroke
                ..strokeCap = StrokeCap.round
                ..strokeWidth = (pScale * 0.048).clamp(1.4, 2.6);
              c.drawLine(
                Offset(eyeCenter.dx - 0.068 * pScale * foreshorten, eyeCenter.dy),
                Offset(eyeCenter.dx + 0.068 * pScale * foreshorten, eyeCenter.dy),
                p,
              );
            } else {
              final openY = (1.0 - blinkAmount * 0.85).clamp(0.25, 1.0);
              final er = Rect.fromCenter(
                center: eyeCenter,
                width: 0.145 * pScale * foreshorten,
                height: 0.145 * pScale * openY,
              );
              c.drawOval(er, Paint()..color = const Color(0xFF060B16));
              c.drawCircle(
                Offset(eyeCenter.dx - 0.022 * pScale * foreshorten, eyeCenter.dy - 0.026 * pScale * openY),
                (0.025 * pScale).clamp(1.0, 2.4),
                Paint()..color = const Color(0xFFEFF6FF),
              );
            }
          },
        ));
      }
    }

    // 5. True 3D Faceted Cone Beak
    void add3DTriangle(_Vec3 v0, _Vec3 v1, _Vec3 v2, Color color, {double bias = 0.07}) {
      final w0 = transformPoint(v0);
      final w1 = transformPoint(v1);
      final w2 = transformPoint(v2);
      final normal = (w1 - w0).cross(w2 - w0).normalized();
      final lit = (0.48 + 0.52 * normal.dot(_lightKey).clamp(-0.2, 1.0)).clamp(0.35, 1.0);
      final shaded = Color.lerp(const Color(0xFF92400E), color, lit)!;
      final avgZ = (w0.z + w1.z + w2.z) / 3.0 + bias;
      items.add(_RenderItem(
        depth: avgZ,
        draw: (c) {
          final path = Path()
            ..moveTo(project(w0).dx, project(w0).dy)
            ..lineTo(project(w1).dx, project(w1).dy)
            ..lineTo(project(w2).dx, project(w2).dy)
            ..close();
          c.drawPath(path, Paint()..color = shaded);
        },
      ));
    }

    final beakTip = _Vec3(0, 0.20 - chirp * 0.02, 0.72);
    final beakTop = const _Vec3(0, 0.26, 0.45);
    final beakLeft = const _Vec3(-0.105, 0.20, 0.44);
    final beakRight = const _Vec3(0.105, 0.20, 0.44);
    final beakBot = _Vec3(0, 0.14 - chirp * 0.04, 0.45);
    add3DTriangle(beakTop, beakLeft, beakTip, const Color(0xFFFBBF24));
    add3DTriangle(beakRight, beakTop, beakTip, const Color(0xFFF59E0B));
    add3DTriangle(beakLeft, beakBot, beakTip, const Color(0xFFD97706));
    add3DTriangle(beakBot, beakRight, beakTip, const Color(0xFFB45309));

    // 6. Back 3D Tail Wedge (visible when Kori rotates 90..270 degrees!)
    final tailTip = const _Vec3(0, -0.54, -0.72);
    final tailTop = const _Vec3(0, -0.40, -0.40);
    final tailL = const _Vec3(-0.14, -0.56, -0.38);
    final tailR = const _Vec3(0.14, -0.56, -0.38);
    add3DTriangle(tailTop, tailTip, tailL, const Color(0xFF1D4ED8), bias: 0.0);
    add3DTriangle(tailTop, tailR, tailTip, const Color(0xFF1E40AF), bias: 0.0);
    add3DTriangle(tailL, tailTip, tailR, const Color(0xFF0C1E46), bias: 0.0);

    // 7. Head Feather Tuft Crest
    final tuftBaseL = const _Vec3(-0.04, 0.73, 0.0);
    final tuftBaseR = const _Vec3(0.05, 0.72, 0.03);
    final tuftTip = _Vec3(0.10 + tuftLag * 0.35, 0.94, -0.04);
    add3DTriangle(tuftBaseL, tuftBaseR, tuftTip, const Color(0xFF2563EB), bias: 0.02);

    // 8. 3D Navigator Diamond Chest Pin
    final pinCenter = const _Vec3(0, -0.14, 0.48);
    final pTop = pinCenter + const _Vec3(0, 0.12, 0);
    final pBot = pinCenter + const _Vec3(0, -0.12, 0);
    final pL = pinCenter + const _Vec3(-0.09, 0, 0);
    final pR = pinCenter + const _Vec3(0.09, 0, 0);
    final pApex = pinCenter + const _Vec3(0, 0, 0.055);
    add3DTriangle(pTop, pL, pApex, const Color(0xFF3B82F6), bias: 0.08);
    add3DTriangle(pR, pTop, pApex, const Color(0xFF2563EB), bias: 0.08);
    add3DTriangle(pL, pBot, pApex, const Color(0xFF1D4ED8), bias: 0.08);
    add3DTriangle(pBot, pR, pApex, const Color(0xFF1E40AF), bias: 0.08);

    final pinCorePos = transformPoint(pApex + const _Vec3(0, 0, 0.015));
    items.add(_RenderItem(
      depth: pinCorePos.z + 0.09,
      draw: (c) {
        final sc = radiusScale(pinCorePos);
        c.drawCircle(
          project(pinCorePos),
          (0.034 * sc).clamp(1.2, 3.8),
          Paint()..color = const Color(0xFFFDE68A),
        );
      },
    ));

    // 9. Articulated 3D Left & Right Wings (hug slim capsule torso)
    void addWing(double side, double angleZ, double angleX) {
      final shoulder = _Vec3(side * 0.47, 0.06, 0.02);
      final localTip = const _Vec3(0, -0.21, 0).rotateX(angleX).rotateZ(angleZ);
      final wingCenter = shoulder + localTip;
      final wingAxis = const _Vec3(0, -1, 0).rotateX(angleX).rotateZ(angleZ);
      final wc = transformPoint(wingCenter);
      final wa = transformDir(wingAxis);
      final scr = project(wc);
      final sc = radiusScale(wc);
      final screenAngle = math.atan2(wa.x, -wa.y);
      final depthScale = 0.72 + 0.28 * (1 - wa.z.abs());

      items.add(_RenderItem(
        depth: wc.z + 0.02,
        draw: (c) {
          c.save();
          c.translate(scr.dx, scr.dy);
          c.rotate(screenAngle);
          final wr = Rect.fromCenter(
            center: Offset.zero,
            width: 0.20 * sc,
            height: 0.50 * sc * depthScale,
          );
          c.drawOval(
            wr,
            Paint()
              ..shader = const RadialGradient(
                center: Alignment(-0.35, -0.35),
                radius: 0.9,
                colors: [Color(0xFF3B82F6), Color(0xFF1D4ED8), Color(0xFF102A7A)],
              ).createShader(wr),
          );
          c.drawOval(
            wr,
            Paint()
              ..color = const Color(0xFF93C5FD).withValues(alpha: 0.55)
              ..style = PaintingStyle.stroke
              ..strokeWidth = (sc * 0.028).clamp(0.8, 1.5),
          );
          c.restore();
        },
      ));
    }

    addWing(-1.0, lWingZ, lWingX);
    addWing(1.0, rWingZ, rWingX);

    // 10. 3D Amber Feet
    for (final entry in [(-1.0, lFootLift, -footTilt), (1.0, rFootLift, footTilt)]) {
      final side = entry.$1;
      final lift = entry.$2;
      final ft = entry.$3;
      final fc = transformPoint(_Vec3(side * 0.20, -0.74 + lift, 0.19));
      final sc = radiusScale(fc);
      final scr = project(fc);
      items.add(_RenderItem(
        depth: fc.z + 0.01,
        draw: (c) {
          c.save();
          c.translate(scr.dx, scr.dy);
          c.rotate(ft);
          final fr = Rect.fromCenter(
            center: Offset.zero,
            width: 0.30 * sc,
            height: 0.14 * sc,
          );
          c.drawOval(
            fr,
            Paint()
              ..shader = const RadialGradient(
                center: Alignment(-0.3, -0.4),
                colors: [Color(0xFFFCD34D), Color(0xFFF59E0B), Color(0xFFB45309)],
              ).createShader(fr),
          );
          c.restore();
        },
      ));
    }

    // 11. Floating 3D Golden Star Sparks
    if (sparkOpacity > 0.05) {
      for (final sp in [const _Vec3(-0.75, 0.72, 0.25), const _Vec3(0.75, 0.78, 0.25)]) {
        final ws = transformPoint(sp);
        final sc = radiusScale(ws);
        final scr = project(ws);
        final r = 0.095 * sc * (0.7 + sparkOpacity * 0.4);
        items.add(_RenderItem(
          depth: ws.z + 0.15,
          draw: (c) {
            final star = Path()
              ..moveTo(scr.dx, scr.dy - r)
              ..lineTo(scr.dx + r * 0.32, scr.dy - r * 0.32)
              ..lineTo(scr.dx + r, scr.dy)
              ..lineTo(scr.dx + r * 0.32, scr.dy + r * 0.32)
              ..lineTo(scr.dx, scr.dy + r)
              ..lineTo(scr.dx - r * 0.32, scr.dy + r * 0.32)
              ..lineTo(scr.dx - r, scr.dy)
              ..lineTo(scr.dx - r * 0.32, scr.dy - r * 0.32)
              ..close();
            c.drawPath(
              star,
              Paint()..color = const Color(0xFFFDE68A).withValues(alpha: sparkOpacity * 0.92),
            );
          },
        ));
      }
    }

    // Sort all 3D surfaces back-to-front by camera Z-depth
    items.sort((a, b) => a.depth.compareTo(b.depth));
    for (final item in items) {
      item.draw(canvas);
    }
  }

  @override
  bool shouldRepaint(covariant Kori3DPainter oldDelegate) =>
      oldDelegate.step != step ||
      oldDelegate.motion != motion ||
      oldDelegate.progress != progress ||
      oldDelegate.mirrorDir != mirrorDir ||
      oldDelegate.userYaw != userYaw ||
      oldDelegate.userPitch != userPitch;
}
