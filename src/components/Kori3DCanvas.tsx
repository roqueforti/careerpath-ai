"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type Kori3DMotion =
  | "wave"
  | "waddle"
  | "hop"
  | "peek"
  | "cheer"
  | "spin"
  | "think"
  | "stretch";

interface Kori3DCanvasProps {
  size: number;
  motion: Kori3DMotion;
  step: number;
  mirrorFlip?: number;
  durationSec?: number;
  playTick: number;
  onActivate: () => void;
  fallback: React.ReactNode;
  nonInteractive?: boolean;
}

export function Kori3DCanvas({
  size,
  motion,
  step,
  mirrorFlip = 1,
  durationSec = 2.4,
  playTick,
  onActivate,
  fallback,
  nonInteractive = false,
}: Kori3DCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ startX: 0, startY: 0, moved: false });
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stateRef = useRef({
    motion,
    step,
    mirrorFlip,
    durationSec,
    animStartMs: 0,
    userYaw: 0,
    userPitch: 0,
    dragging: false,
    lastReleaseMs: 0,
    isVisible: true,
    reducedMotion: false,
  });

  // Sync latest props into the animation loop without tearing down the WebGL context.
  useEffect(() => {
    const s = stateRef.current;
    s.motion = motion;
    s.step = step;
    s.mirrorFlip = mirrorFlip;
    s.durationSec = durationSec;
    s.animStartMs = performance.now();
  }, [motion, step, mirrorFlip, durationSec, playTick]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    stateRef.current.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const width = size;
    const height = Math.round(size * 1.1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = `${width}px`;
    renderer.domElement.style.height = `${height}px`;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
    camera.position.set(0, 0.1, 4.75);

    // 3-Point Studio Lighting calibrated to CareerPath Midnight Cobalt palette
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x09111f, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
    keyLight.position.set(2.4, 3.2, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.85);
    rimLight.position.set(-2.8, 1.4, -2.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    fillLight.position.set(-1.8, -1.2, 2.2);
    scene.add(fillLight);

    // Materials
    const indigoMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c1e46,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.38,
      clearcoatRoughness: 0.28,
    });
    const cobaltMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      roughness: 0.3,
      metalness: 0.1,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      emissive: 0x071e63,
      emissiveIntensity: 0.25,
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: 0xeff6ff,
      roughness: 0.62,
      metalness: 0.02,
    });
    const blushMat = new THREE.MeshStandardMaterial({
      color: 0xfca5a5,
      roughness: 0.7,
      transparent: true,
      opacity: 0.62,
    });
    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: 0x060b16,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const whiteGlossMat = new THREE.MeshBasicMaterial({ color: 0xeff6ff });
    const beakMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.32,
      metalness: 0.06,
    });
    const goldCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.52,
      roughness: 0.22,
      metalness: 0.3,
    });
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x030712,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    const disposableGeos: THREE.BufferGeometry[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeos.push(g);
      return g;
    };

    // Soft Ground Shadow
    const shadowGeo = trackGeo(new THREE.CircleGeometry(0.58, 28));
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(0, -0.9, 0);
    scene.add(shadowDisc);

    // Character Root Hierarchy
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const bodyPivot = new THREE.Group();
    bodyPivot.position.set(0, -0.82, 0);
    rootGroup.add(bodyPivot);

    const bodyCenter = new THREE.Group();
    bodyCenter.position.set(0, 0.82, 0);
    bodyPivot.add(bodyCenter);

    // Plump Upright Capsule Torso + Head (sleek penguin proportions, not round)
    const torsoMesh = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.46, 0.54, 18, 32)),
      indigoMat
    );
    torsoMesh.scale.set(1.0, 1.0, 0.86);
    bodyCenter.add(torsoMesh);

    // Tail Wedge at back (-Z)
    const tailMesh = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16, 0.36, 18)), cobaltMat);
    tailMesh.position.set(0, -0.50, -0.39);
    tailMesh.rotation.x = -Math.PI * 0.62;
    bodyCenter.add(tailMesh);

    // Head Tuft Feather
    const tuftPivot = new THREE.Group();
    tuftPivot.position.set(0, 0.72, 0.02);
    const tuftMesh = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.095, 0.25, 16)), cobaltMat);
    tuftMesh.position.set(0.04, 0.08, 0);
    tuftMesh.rotation.z = -0.35;
    tuftPivot.add(tuftMesh);
    bodyCenter.add(tuftPivot);

    // Belly Patch
    const bellyMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.44, 28, 22)), bellyMat);
    bellyMesh.scale.set(0.78, 1.02, 0.38);
    bellyMesh.position.set(0, -0.18, 0.29);
    bodyCenter.add(bellyMesh);

    // Twin Face Masks
    const eyeMaskGeo = trackGeo(new THREE.SphereGeometry(0.22, 24, 18));
    for (const side of [-1, 1]) {
      const mask = new THREE.Mesh(eyeMaskGeo, bellyMat);
      mask.scale.set(0.88, 0.96, 0.38);
      mask.position.set(side * 0.145, 0.30, 0.34);
      bodyCenter.add(mask);
    }

    // Rosy Cheeks
    const cheekGeo = trackGeo(new THREE.SphereGeometry(0.068, 16, 12));
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(cheekGeo, blushMat);
      cheek.scale.set(1.15, 0.68, 0.42);
      cheek.position.set(side * 0.26, 0.19, 0.36);
      bodyCenter.add(cheek);
    }

    // Glossy 3D Open Eyes + Catchlights
    const openEyesGroup = new THREE.Group();
    const eyeBallGeo = trackGeo(new THREE.SphereGeometry(0.072, 20, 16));
    const glintGeo = trackGeo(new THREE.SphereGeometry(0.022, 10, 8));
    const eyeHolders: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const holder = new THREE.Group();
      holder.position.set(side * 0.15, 0.32, 0.415);
      const ball = new THREE.Mesh(eyeBallGeo, eyeMat);
      const glint = new THREE.Mesh(glintGeo, whiteGlossMat);
      glint.position.set(-0.018, 0.025, 0.06);
      holder.add(ball, glint);
      openEyesGroup.add(holder);
      eyeHolders.push(holder);
    }
    bodyCenter.add(openEyesGroup);

    // Happy Crescent Eyes (^ ^)
    const happyEyesGroup = new THREE.Group();
    const arcGeo = trackGeo(new THREE.TorusGeometry(0.068, 0.018, 10, 22, Math.PI));
    for (const side of [-1, 1]) {
      const arc = new THREE.Mesh(arcGeo, eyeMat);
      arc.position.set(side * 0.15, 0.30, 0.43);
      happyEyesGroup.add(arc);
    }
    happyEyesGroup.visible = false;
    bodyCenter.add(happyEyesGroup);

    // 3D Cone Beak
    const beakGroup = new THREE.Group();
    beakGroup.position.set(0, 0.21, 0.43);
    const upperBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.095, 0.22, 22)), beakMat);
    upperBeak.rotation.x = Math.PI / 2;
    upperBeak.scale.set(1.2, 1.0, 0.72);
    upperBeak.position.set(0, 0.01, 0.08);
    const lowerBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.07, 0.15, 18)), beakMat);
    lowerBeak.rotation.x = Math.PI / 2;
    lowerBeak.scale.set(1.1, 1.0, 0.55);
    lowerBeak.position.set(0, -0.022, 0.055);
    beakGroup.add(upperBeak, lowerBeak);
    bodyCenter.add(beakGroup);

    // Navigator Diamond Chest Pin
    const pinGroup = new THREE.Group();
    pinGroup.position.set(0, -0.15, 0.455);
    const pinFrame = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.105, 0)), cobaltMat);
    pinFrame.scale.set(0.86, 1.15, 0.35);
    const pinCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.05, 0)), goldCrystalMat);
    pinCore.scale.set(0.9, 1.1, 0.5);
    pinCore.position.z = 0.024;
    pinGroup.add(pinFrame, pinCore);
    bodyCenter.add(pinGroup);

    // Articulated 3D Left & Right Wings
    const wingGeo = trackGeo(new THREE.SphereGeometry(0.15, 22, 16));
    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.46, 0.06, 0.02);
    const leftWingMesh = new THREE.Mesh(wingGeo, cobaltMat);
    leftWingMesh.scale.set(0.58, 1.85, 0.40);
    leftWingMesh.position.set(0, -0.20, 0);
    leftWingPivot.add(leftWingMesh);
    bodyCenter.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.46, 0.06, 0.02);
    const rightWingMesh = new THREE.Mesh(wingGeo, cobaltMat);
    rightWingMesh.scale.set(0.58, 1.85, 0.40);
    rightWingMesh.position.set(0, -0.20, 0);
    rightWingPivot.add(rightWingMesh);
    bodyCenter.add(rightWingPivot);

    // Articulated 3D Feet
    const footGeo = trackGeo(new THREE.SphereGeometry(0.125, 18, 12));
    const leftFootPivot = new THREE.Group();
    leftFootPivot.position.set(-0.20, -0.75, 0.12);
    const leftFootMesh = new THREE.Mesh(footGeo, beakMat);
    leftFootMesh.scale.set(1.12, 0.46, 1.55);
    leftFootMesh.position.set(0, 0, 0.08);
    leftFootPivot.add(leftFootMesh);
    bodyCenter.add(leftFootPivot);

    const rightFootPivot = new THREE.Group();
    rightFootPivot.position.set(0.20, -0.75, 0.12);
    const rightFootMesh = new THREE.Mesh(footGeo, beakMat);
    rightFootMesh.scale.set(1.12, 0.46, 1.55);
    rightFootMesh.position.set(0, 0, 0.08);
    rightFootPivot.add(rightFootMesh);
    bodyCenter.add(rightFootPivot);

    // Twin 3D Floating Star Sparks
    const sparkGeo = trackGeo(new THREE.OctahedronGeometry(0.085, 0));
    const leftSpark = new THREE.Mesh(sparkGeo, goldCrystalMat);
    leftSpark.position.set(-0.74, 0.72, 0.25);
    const rightSpark = new THREE.Mesh(sparkGeo, goldCrystalMat);
    rightSpark.position.set(0.74, 0.78, 0.25);
    rootGroup.add(leftSpark, rightSpark);

    const observer = new IntersectionObserver(
      (entries) => {
        stateRef.current.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(host);

    let rafId = 0;
    const renderLoop = (nowMs: number) => {
      rafId = window.requestAnimationFrame(renderLoop);
      const s = stateRef.current;
      if (!s.isVisible) return;

      const elapsed = Math.max(0, (nowMs - s.animStartMs) / 1000);
      const t = s.reducedMotion ? 0.5 : Math.min(elapsed / s.durationSec, 1);
      const env = Math.sin(t * Math.PI);
      const dir = s.mirrorFlip;
      const idlePhase = nowMs * 0.0022;

      // Gentle auto-return when user isn't dragging
      if (!s.dragging && nowMs - s.lastReleaseMs > 900) {
        s.userYaw *= 0.93;
        s.userPitch *= 0.93;
      }

      // Continuous subtle ambient breathing & eye blink
      const breatheY = Math.sin(idlePhase) * 0.025;
      const blinkCycle = (nowMs % 4200) / 4200;
      let blinkAmount = 0;
      if (blinkCycle > 0.9) {
        blinkAmount = Math.sin(((blinkCycle - 0.9) / 0.1) * Math.PI);
      }

      let posX = 0;
      let posY = breatheY;
      let tiltZ = 0;
      let poseYaw = 0;
      let posePitch = 0;
      let sx = 1;
      let sy = 1;
      let lWingZ = -0.26;
      let lWingX = 0;
      let rWingZ = 0.26;
      let rWingX = 0;
      let lFootX = 0;
      let rFootX = 0;
      let lFootY = -0.78;
      let rFootY = -0.78;
      let showHappy = s.step === 6;
      let showSparks = false;
      let chirp = 0;

      switch (s.motion) {
        case "wave": {
          const wave = Math.sin(t * Math.PI * 6);
          const sway = Math.sin(t * Math.PI * 3) * dir;
          tiltZ = sway * 0.12 * env;
          poseYaw = sway * 0.2 * env;
          posY += Math.abs(Math.sin(t * Math.PI * 4)) * 0.08 * env;
          if (dir >= 0) {
            lWingZ = -0.26 - env * (1.55 + wave * 0.42);
            lWingX = -0.25 * env;
            rWingZ = 0.26 + 0.12 * env;
            rFootX = -Math.max(0, Math.sin(t * Math.PI * 4)) * 0.35 * env;
          } else {
            rWingZ = 0.26 + env * (1.55 + wave * 0.42);
            rWingX = -0.25 * env;
            lWingZ = -0.26 - 0.12 * env;
            lFootX = -Math.max(0, Math.sin(t * Math.PI * 4)) * 0.35 * env;
          }
          chirp = env * 0.35;
          break;
        }
        case "waddle": {
          const rock = Math.sin(t * Math.PI * 6) * dir;
          posX = rock * 0.14 * env;
          posY += Math.abs(rock) * 0.07 * env;
          tiltZ = rock * 0.2 * env;
          poseYaw = rock * 0.28 * env;
          lWingZ = -0.32 - (0.38 - rock * 0.34) * env;
          rWingZ = 0.32 + (0.38 + rock * 0.34) * env;
          lWingX = rock * 0.35 * env;
          rWingX = -rock * 0.35 * env;
          lFootY = -0.78 + Math.max(0, rock) * 0.09 * env;
          rFootY = -0.78 + Math.max(0, -rock) * 0.09 * env;
          lFootX = -Math.max(0, rock) * 0.35 * env;
          rFootX = -Math.max(0, -rock) * 0.35 * env;
          break;
        }
        case "hop": {
          const bounce = Math.abs(Math.sin(t * Math.PI * 2));
          const crouch = t < 0.14 || (t > 0.43 && t < 0.57) ? Math.abs(Math.sin(t * Math.PI * 7)) : 0;
          posY += bounce * 0.26 * env - crouch * 0.05;
          sx = 1 + crouch * 0.09 - bounce * 0.06 * env;
          sy = 1 - crouch * 0.1 + bounce * 0.08 * env;
          lWingZ = -0.3 - bounce * 1.45 * env;
          rWingZ = 0.3 + bounce * 1.45 * env;
          lFootX = bounce * 0.32 * env;
          rFootX = bounce * 0.32 * env;
          showHappy = bounce > 0.42 || s.step === 6;
          showSparks = env > 0.15;
          chirp = bounce * 0.8;
          break;
        }
        case "peek": {
          const peek = Math.sin(t * Math.PI * 2) * dir;
          poseYaw = peek * 0.48 * env;
          tiltZ = -peek * 0.18 * env;
          posePitch = 0.08 * env;
          posX = peek * 0.08 * env;
          lWingZ = -0.26 - Math.max(0, peek) * 0.72 * env;
          rWingZ = 0.26 + Math.max(0, -peek) * 0.72 * env;
          if (Math.abs(t - 0.32) < 0.07 || Math.abs(t - 0.68) < 0.07) {
            blinkAmount = 1;
          }
          break;
        }
        case "cheer": {
          const pulse = Math.abs(Math.sin(t * Math.PI * 5));
          posY += pulse * 0.12 * env;
          tiltZ = Math.sin(t * Math.PI * 5) * 0.09 * dir * env;
          poseYaw = Math.sin(t * Math.PI * 5) * 0.18 * dir * env;
          lWingZ = -0.35 - env * (1.45 + pulse * 0.35);
          rWingZ = 0.35 + env * (1.45 + pulse * 0.35);
          lWingX = -0.2 * env;
          rWingX = -0.2 * env;
          showHappy = env > 0.18 || s.step === 6;
          showSparks = env > 0.12;
          chirp = env * 0.85;
          break;
        }
        case "spin": {
          // Genuine 360-degree 3D Y-axis twirl!
          const smoothT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          poseYaw = smoothT * Math.PI * 2 * dir;
          posY += env * 0.14;
          tiltZ = Math.sin(t * Math.PI * 2) * 0.11 * dir * env;
          lWingZ = -0.28 - env * 1.15;
          rWingZ = 0.28 + env * 1.15;
          showHappy = env > 0.15;
          showSparks = env > 0.15;
          break;
        }
        case "think": {
          const nod = Math.sin(t * Math.PI * 3);
          poseYaw = 0.32 * dir * env;
          tiltZ = -0.14 * dir * env;
          posePitch = nod * 0.08 * env;
          if (dir >= 0) {
            rWingZ = 0.28 + env * 0.92;
            rWingX = -env * 1.05;
          } else {
            lWingZ = -0.28 - env * 0.92;
            lWingX = -env * 1.05;
          }
          showHappy = t > 0.72 && t < 0.92;
          showSparks = t > 0.56 && env > 0.1;
          break;
        }
        case "stretch": {
          posY += env * 0.1;
          sy = 1 + env * 0.07;
          sx = 1 - env * 0.04;
          lWingZ = -0.26 - env * 1.25;
          rWingZ = 0.26 + env * 1.25;
          lWingX = env * 0.18;
          rWingX = env * 0.18;
          showHappy = env > 0.55;
          break;
        }
      }

      rootGroup.position.set(posX, posY, 0);
      rootGroup.rotation.set(s.userPitch + posePitch, s.userYaw + poseYaw, 0);
      bodyPivot.rotation.z = tiltZ;
      bodyPivot.scale.set(sx, sy, sx);

      leftWingPivot.rotation.set(lWingX, 0, lWingZ);
      rightWingPivot.rotation.set(rWingX, 0, rWingZ);
      leftFootPivot.position.y = lFootY;
      rightFootPivot.position.y = rFootY;
      leftFootPivot.rotation.x = lFootX;
      rightFootPivot.rotation.x = rFootX;

      tuftPivot.rotation.z = -tiltZ * 0.9;
      lowerBeak.rotation.x = Math.PI / 2 + chirp * 0.26;
      pinGroup.rotation.y = Math.sin(idlePhase * 0.8) * 0.14;
      goldCrystalMat.emissiveIntensity = showSparks ? 0.85 : 0.45;

      openEyesGroup.visible = !showHappy;
      happyEyesGroup.visible = showHappy;
      const eyeScaleY = Math.max(0.1, 1 - blinkAmount * 0.88);
      for (const h of eyeHolders) {
        h.scale.set(1, eyeScaleY, 1);
      }

      leftSpark.visible = showSparks;
      rightSpark.visible = showSparks;
      if (showSparks) {
        const spScale = 0.65 + env * 0.55;
        leftSpark.scale.setScalar(spScale);
        rightSpark.scale.setScalar(spScale * 0.85);
        leftSpark.rotation.y = nowMs * 0.004;
        rightSpark.rotation.y = -nowMs * 0.0045;
      }

      const shScale = Math.max(0.68, 1 - Math.max(0, posY) * 0.8);
      shadowDisc.position.x = posX * 0.7;
      shadowDisc.scale.setScalar(shScale);
      shadowMat.opacity = 0.42 * shScale;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      for (const g of disposableGeos) g.dispose();
      indigoMat.dispose();
      cobaltMat.dispose();
      bellyMat.dispose();
      blushMat.dispose();
      eyeMat.dispose();
      whiteGlossMat.dispose();
      beakMat.dispose();
      goldCrystalMat.dispose();
      shadowMat.dispose();
      renderer.dispose();
    };
  }, [size]);

  if (webglUnavailable) {
    return <>{fallback}</>;
  }

  return (
    <div
      ref={hostRef}
      role={nonInteractive ? undefined : "button"}
      tabIndex={nonInteractive ? undefined : 0}
      aria-hidden={nonInteractive ? true : undefined}
      aria-label={nonInteractive ? undefined : "Kori 3D Mascot (seret untuk memutar, klik untuk animasi)"}
      onPointerDown={(e) => {
        if (nonInteractive) return;
        dragRef.current.startX = e.clientX;
        dragRef.current.startY = e.clientY;
        dragRef.current.moved = false;
        stateRef.current.dragging = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (nonInteractive || !stateRef.current.dragging) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
        dragRef.current.startX = e.clientX;
        dragRef.current.startY = e.clientY;
        stateRef.current.userYaw += dx * 0.02;
        stateRef.current.userPitch = Math.max(
          -0.55,
          Math.min(0.55, stateRef.current.userPitch + dy * 0.015)
        );
      }}
      onPointerUp={(e) => {
        if (nonInteractive) return;
        stateRef.current.dragging = false;
        stateRef.current.lastReleaseMs = performance.now();
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        if (!dragRef.current.moved) {
          onActivate();
        }
      }}
      onPointerCancel={() => {
        if (nonInteractive) return;
        stateRef.current.dragging = false;
        stateRef.current.lastReleaseMs = performance.now();
      }}
      onKeyDown={(e) => {
        if (nonInteractive) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate();
        }
      }}
      className={`shrink-0 ${nonInteractive ? "" : "cursor-grab active:cursor-grabbing focus:outline-none"} inline-flex items-center justify-center select-none`}
      style={{ width: size, height: Math.round(size * 1.1) }}
    />
  );
}
