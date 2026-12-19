"use client";

import { useEffect, useRef } from "react";

interface Hero3DCanvasProps {
  className?: string;
  size?: "md" | "lg";
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Poly3D {
  depth: number;
  points: { x: number; y: number }[];
  fill: string;
  stroke: string;
  lineWidth: number;
}

function rotatePoint(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = p.y * cosX - p.z * sinX;
  const z1 = p.y * sinX + p.z * cosX;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = p.x * cosY + z1 * sinY;
  const z2 = -p.x * sinY + z1 * cosY;

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  return { x: x3, y: y3, z: z2 };
}

function createBoxVertices(w: number, h: number, d: number): Vec3[] {
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  return [
    { x: -hw, y: -hh, z: -hd },
    { x: hw, y: -hh, z: -hd },
    { x: hw, y: hh, z: -hd },
    { x: -hw, y: hh, z: -hd },
    { x: -hw, y: -hh, z: hd },
    { x: hw, y: -hh, z: hd },
    { x: hw, y: hh, z: hd },
    { x: -hw, y: hh, z: hd },
  ];
}

const BOX_FACES: number[][] = [
  [0, 1, 2, 3], // back
  [4, 5, 6, 7], // front
  [0, 1, 5, 4], // top
  [2, 3, 7, 6], // bottom
  [0, 3, 7, 4], // left
  [1, 2, 6, 5], // right
];

const OCTAHEDRON_VERTS: Vec3[] = [
  { x: 0, y: -1, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 0, z: -1 },
  { x: 0, y: 1, z: 0 },
];

const OCTAHEDRON_FACES: number[][] = [
  [0, 1, 2],
  [0, 2, 3],
  [0, 3, 4],
  [0, 4, 1],
  [5, 2, 1],
  [5, 3, 2],
  [5, 4, 3],
  [5, 1, 4],
];

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace("#", "");
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export function Hero3DCanvas({ className = "", size = "md" }: Hero3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;
    let isHovered = false;
    let hoverBoost = 0;

    // Interactive drag-to-orbit state
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let velY = 0;
    let velX = 0;

    // Click pulse / burst state
    let pulseProgress = 0;
    const burstParticles: {
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      life: number;
      color: string;
    }[] = [];

    const startTime = performance.now();
    let cssWidth = 0;
    let cssHeight = 0;

    const orbitParticles = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radius: 102 + (i % 5) * 16,
      yOffset: ((i % 7) - 3) * 12,
      speed: 0.28 + (i % 4) * 0.11,
      size: 1.8 + (i % 3) * 1.1,
      color: i % 3 === 0 ? "#F8E4D9" : i % 2 === 0 ? "#9DB8AA" : "#8FB0C2",
    }));

    function spawnBurst() {
      pulseProgress = 1;
      const colors = ["#F8E4D9", "#9DB8AA", "#8FB0C2", "#FFFFFF"];
      for (let i = 0; i < 18; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI;
        const speed = 2.2 + Math.random() * 3.2;
        burstParticles.push({
          x: 0,
          y: 0,
          z: 0,
          vx: Math.cos(theta) * Math.cos(phi) * speed,
          vy: Math.sin(phi) * speed,
          vz: Math.sin(theta) * Math.cos(phi) * speed,
          life: 1,
          color: colors[i % colors.length],
        });
      }
    }

    function handlePointerDown(e: PointerEvent) {
      if (!canvas) return;
      isDragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      spawnBurst();
    }

    function handlePointerMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      isHovered = true;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetMouseX = Math.max(-1, Math.min(1, nx));
      targetMouseY = Math.max(-1, Math.min(1, ny));

      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        velY = dx * 0.012;
        velX = dy * 0.012;
        dragRotY += velY;
        dragRotX = Math.max(-0.9, Math.min(0.9, dragRotX + velX));
        lastDragX = e.clientX;
        lastDragY = e.clientY;
      }
    }

    function handlePointerUp(e: PointerEvent) {
      if (isDragging && canvas) {
        isDragging = false;
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    }

    function handlePointerLeave() {
      isHovered = false;
      targetMouseX = 0;
      targetMouseY = 0;
    }

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);
    canvas.addEventListener("pointerleave", handlePointerLeave);

    function drawFrame(now: number) {
      if (!canvas || !ctx) return;
      const width = cssWidth || canvas.getBoundingClientRect().width;
      const height = cssHeight || canvas.getBoundingClientRect().height;
      if (width <= 0 || height <= 0) return;

      const elapsed = (now - startTime) * 0.001;
      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;
      hoverBoost += ((isHovered ? 1 : 0) - hoverBoost) * 0.08;

      if (!isDragging) {
        dragRotY += velY;
        dragRotX = Math.max(-0.9, Math.min(0.9, dragRotX + velX));
        velY *= 0.94;
        velX *= 0.94;
      }

      if (pulseProgress > 0) {
        pulseProgress = Math.max(0, pulseProgress - 0.025);
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const baseScale = Math.min(width, height) / (size === "lg" ? 280 : 225);
      const scaleFactor = baseScale * (1 + hoverBoost * 0.06 + pulseProgress * 0.05);
      const fov = 420;

      // Dynamic ambient glow
      const glowRadius = (120 + hoverBoost * 20 + pulseProgress * 30) * scaleFactor;
      const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, glowRadius);
      glow.addColorStop(0, `rgba(248, 228, 217, ${0.28 + hoverBoost * 0.14})`);
      glow.addColorStop(0.45, `rgba(157, 184, 170, ${0.32 + hoverBoost * 0.1})`);
      glow.addColorStop(0.75, "rgba(143, 176, 194, 0.14)");
      glow.addColorStop(1, "rgba(24, 48, 41, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const sceneRx = 0.36 + Math.sin(elapsed * 0.7) * 0.07 + currentMouseY * 0.28 + dragRotX;
      const sceneRy = elapsed * 0.45 + currentMouseX * 0.45 + dragRotY;

      const renderList: Poly3D[] = [];

      const project = (v: Vec3) => {
        const z = v.z + 340;
        const p = fov / Math.max(80, z);
        return {
          x: cx + v.x * p * scaleFactor,
          y: cy + v.y * p * scaleFactor,
          z,
        };
      };

      const addMesh = (
        verts: Vec3[],
        faces: number[][],
        offset: Vec3,
        rx: number,
        ry: number,
        rz: number,
        palette: string[],
        strokeColor: string,
        applySceneOrbit = true
      ) => {
        const worldVerts = verts.map((v) => {
          const local = rotatePoint(v, rx, ry, rz);
          const translated = {
            x: local.x + offset.x,
            y: local.y + offset.y,
            z: local.z + offset.z,
          };
          return applySceneOrbit ? rotatePoint(translated, sceneRx * 0.4, sceneRy * 0.35, 0) : translated;
        });

        faces.forEach((faceIndices, fIdx) => {
          const fv = faceIndices.map((idx) => worldVerts[idx]);
          const ax = fv[1].x - fv[0].x;
          const ay = fv[1].y - fv[0].y;
          const az = fv[1].z - fv[0].z;
          const bx = fv[2].x - fv[0].x;
          const by = fv[2].y - fv[0].y;
          const bz = fv[2].z - fv[0].z;
          const nx = ay * bz - az * by;
          const ny = az * bx - ax * bz;
          const nz = ax * by - ay * bx;
          const len = Math.hypot(nx, ny, nz) || 1;
          const light = Math.max(
            0.62,
            Math.min(1.26, 0.86 + (-ny / len) * 0.28 + (-nx / len) * 0.18)
          );

          const projected = fv.map(project);
          const avgDepth = fv.reduce((acc, v) => acc + v.z, 0) / fv.length;
          const baseColor = palette[fIdx % palette.length];

          renderList.push({
            depth: avgDepth,
            points: projected.map((p) => ({ x: p.x, y: p.y })),
            fill: shadeHex(baseColor, light),
            stroke: strokeColor,
            lineWidth: 1.15,
          });
        });
      };

      const addBox = (
        w: number,
        h: number,
        d: number,
        offset: Vec3,
        rx: number,
        ry: number,
        rz: number,
        palette: string[],
        strokeColor: string
      ) => {
        addMesh(createBoxVertices(w, h, d), BOX_FACES, offset, rx, ry, rz, palette, strokeColor);
      };

      // 1. Central BorrowMate 3D Hub Crate + Hovering Lid + Glowing Core
      const floatY = Math.sin(elapsed * 1.8) * 6;
      const crateRy = sceneRy * 0.65;
      const crateRx = sceneRx * 0.55;

      addBox(
        68,
        52,
        68,
        { x: 0, y: floatY + 6, z: 0 },
        crateRx,
        crateRy,
        0,
        ["#3A6657", "#487B96", "#9DB8AA", "#284B40", "#567C6D", "#8FB0C2"],
        "rgba(248, 228, 217, 0.7)"
      );

      // Glowing 3D Octahedron Gem floating between crate and lid
      const gemScale = 15 + hoverBoost * 3 + pulseProgress * 5;
      addMesh(
        OCTAHEDRON_VERTS.map((v) => ({ x: v.x * gemScale, y: v.y * gemScale, z: v.z * gemScale })),
        OCTAHEDRON_FACES,
        { x: 0, y: floatY - 30 - hoverBoost * 8, z: 0 },
        elapsed * 0.8,
        elapsed * 1.6,
        0.2,
        ["#F8E4D9", "#FFFFFF", "#9DB8AA", "#8FB0C2"],
        "rgba(255, 255, 255, 0.85)"
      );

      // Floating Lid (lifts higher on hover!)
      addBox(
        74,
        10,
        74,
        { x: 0, y: floatY - 48 - hoverBoost * 12 + Math.sin(elapsed * 2.2) * 2.5, z: 0 },
        crateRx - hoverBoost * 0.12,
        crateRy + 0.15,
        0,
        ["#F8E4D9", "#9DB8AA", "#F8E4D9", "#8FB0C2", "#9DB8AA", "#F8E4D9"],
        "rgba(255, 255, 255, 0.8)"
      );

      // 2. Orbiting 3D Camera (Body + Lens)
      const camAngle = elapsed * 0.85;
      const camPos: Vec3 = {
        x: Math.cos(camAngle) * 94,
        y: Math.sin(elapsed * 1.9) * 16 - 14,
        z: Math.sin(camAngle) * 76,
      };
      addBox(
        28,
        20,
        14,
        camPos,
        0.25,
        -camAngle + Math.PI / 2,
        0.1,
        ["#8FB0C2", "#487B96", "#F8E4D9", "#284B40", "#8FB0C2", "#9DB8AA"],
        "rgba(255, 255, 255, 0.75)"
      );
      addBox(
        11,
        11,
        10,
        {
          x: camPos.x + Math.sin(-camAngle + Math.PI / 2) * 9,
          y: camPos.y,
          z: camPos.z + Math.cos(-camAngle + Math.PI / 2) * 9,
        },
        0.25,
        -camAngle + Math.PI / 2,
        0.1,
        ["#F8E4D9", "#183029", "#9DB8AA", "#F8E4D9", "#8FB0C2", "#183029"],
        "rgba(255, 255, 255, 0.8)"
      );

      // 3. Orbiting 3D Hardcover Book (Cover + Pages)
      const bookAngle = elapsed * 0.85 + (Math.PI * 2) / 3;
      const bookPos: Vec3 = {
        x: Math.cos(bookAngle) * 92,
        y: Math.cos(elapsed * 1.6) * 18 + 12,
        z: Math.sin(bookAngle) * 74,
      };
      addBox(
        22,
        28,
        8,
        bookPos,
        0.35,
        elapsed * 0.9,
        -0.25,
        ["#F8E4D9", "#E6EEEA", "#9DB8AA", "#3A6657", "#F8E4D9", "#FFFFFF"],
        "rgba(255, 255, 255, 0.75)"
      );

      // 4. Orbiting 3D Laptop / Gadget
      const lapAngle = elapsed * 0.85 + (Math.PI * 4) / 3;
      const lapPos: Vec3 = {
        x: Math.cos(lapAngle) * 90,
        y: Math.sin(elapsed * 1.4 + 1) * 16 + 4,
        z: Math.sin(lapAngle) * 72,
      };
      addBox(
        26,
        4,
        20,
        lapPos,
        0.2,
        -elapsed * 0.7,
        0.15,
        ["#9DB8AA", "#8FB0C2", "#F8E4D9", "#487B96", "#9DB8AA", "#8FB0C2"],
        "rgba(255, 255, 255, 0.75)"
      );
      addBox(
        26,
        18,
        3,
        { x: lapPos.x, y: lapPos.y - 9, z: lapPos.z - 6 },
        -0.25,
        -elapsed * 0.7,
        0.15,
        ["#8FB0C2", "#F8E4D9", "#487B96", "#9DB8AA", "#8FB0C2", "#F8E4D9"],
        "rgba(255, 255, 255, 0.8)"
      );

      renderList.sort((a, b) => b.depth - a.depth);

      // Dual tilted 3D orbital rings (drawn as projected 3D ellipses)
      const drawOrbitRing = (radiusX: number, radiusZ: number, tiltX: number, tiltZ: number, color: string) => {
        ctx.beginPath();
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const pt = rotatePoint(
            { x: Math.cos(a) * radiusX, y: 0, z: Math.sin(a) * radiusZ },
            tiltX + sceneRx * 0.4,
            sceneRy * 0.35,
            tiltZ
          );
          const proj = project(pt);
          if (i === 0) ctx.moveTo(proj.x, proj.y);
          else ctx.lineTo(proj.x, proj.y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([5, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      };

      drawOrbitRing(106, 86, 0.32, -0.16, "rgba(248, 228, 217, 0.38)");
      drawOrbitRing(96, 96, -0.42, 0.24, "rgba(143, 176, 194, 0.32)");

      // Click pulse expanding ring
      if (pulseProgress > 0) {
        const ringR = (1 - pulseProgress) * 115 * scaleFactor;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(248, 228, 217, ${pulseProgress * 0.75})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Draw back orbit particles
      orbitParticles.forEach((pt) => {
        const a = pt.angle + elapsed * pt.speed;
        const pos = rotatePoint(
          {
            x: Math.cos(a) * pt.radius,
            y: pt.yOffset + Math.sin(elapsed * 1.5 + pt.angle) * 8,
            z: Math.sin(a) * pt.radius * 0.7,
          },
          sceneRx * 0.4,
          sceneRy * 0.35,
          0
        );
        if (pos.z > 0) {
          const proj = project(pos);
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, pt.size * scaleFactor, 0, Math.PI * 2);
          ctx.fillStyle = pt.color;
          ctx.globalAlpha = 0.65;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      });

      // Draw 3D meshes back-to-front
      for (const poly of renderList) {
        ctx.beginPath();
        poly.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fillStyle = poly.fill;
        ctx.fill();
        ctx.strokeStyle = poly.stroke;
        ctx.lineWidth = poly.lineWidth;
        ctx.lineJoin = "round";
        ctx.stroke();
      }

      // Draw front orbit particles
      orbitParticles.forEach((pt) => {
        const a = pt.angle + elapsed * pt.speed;
        const pos = rotatePoint(
          {
            x: Math.cos(a) * pt.radius,
            y: pt.yOffset + Math.sin(elapsed * 1.5 + pt.angle) * 8,
            z: Math.sin(a) * pt.radius * 0.7,
          },
          sceneRx * 0.4,
          sceneRy * 0.35,
          0
        );
        if (pos.z <= 0) {
          const proj = project(pos);
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, pt.size * scaleFactor, 0, Math.PI * 2);
          ctx.fillStyle = pt.color;
          ctx.globalAlpha = 0.92;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      });

      // Update & draw click burst particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.z += bp.vz;
        bp.life -= 0.025;
        if (bp.life <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        const proj = project(bp);
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 2.8 * bp.life * scaleFactor, 0, Math.PI * 2);
        ctx.fillStyle = bp.color;
        ctx.globalAlpha = bp.life;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      cssWidth = rect.width;
      cssHeight = rect.height;
      if (cssWidth <= 0 || cssHeight <= 0) return;
      canvas.width = Math.max(1, Math.floor(cssWidth * dpr));
      canvas.height = Math.max(1, Math.floor(cssHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(performance.now());
    }

    function tick(now: number) {
      drawFrame(now);
      animId = requestAnimationFrame(tick);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      title="Geser atau klik untuk memutar objek 3D"
      className={`relative z-10 block touch-none cursor-grab active:cursor-grabbing ${className}`}
    />
  );
}
