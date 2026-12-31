"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "@/app/landing.module.css";

type Point = [number, number, number];

/* A subdivided tetrahedron: every face and cross-section is a triangular lattice. */
const DIVISIONS = 3;
const RADIUS = 2.25;

function buildLattice() {
  const corners: Point[] = [
    [0, 1, 0],
    [0.943, -0.333, 0],
    [-0.471, -0.333, 0.816],
    [-0.471, -0.333, -0.816],
  ];
  const nodes: Point[] = [];
  const keys: number[][] = [];
  const hull: boolean[] = [];

  for (let a = 0; a <= DIVISIONS; a++) {
    for (let b = 0; b <= DIVISIONS - a; b++) {
      for (let c = 0; c <= DIVISIONS - a - b; c++) {
        const weights = [a, b, c, DIVISIONS - a - b - c];
        const point: Point = [0, 0, 0];
        weights.forEach((weight, i) => {
          for (let axis = 0; axis < 3; axis++) {
            point[axis] += (corners[i][axis] * weight * RADIUS) / DIVISIONS;
          }
        });
        nodes.push(point);
        keys.push(weights);
        hull.push(weights.filter((w) => w === 0).length === 3);
      }
    }
  }

  // Neighbours differ by moving one step of weight from one corner to another.
  const edges: { from: number; to: number; outer: boolean }[] = [];
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const distance = keys[i].reduce((sum, w, k) => sum + Math.abs(w - keys[j][k]), 0);
      if (distance !== 2) continue;
      const zeros = keys[i].filter((w, k) => w === 0 && keys[j][k] === 0).length;
      edges.push({ from: i, to: j, outer: zeros >= 2 });
    }
  }

  return { nodes, edges, hull };
}

const LATTICE = buildLattice();

/* Flat projection of the same lattice, used as the static fallback. */
function project([x, y, z]: Point) {
  const yaw = 0.55;
  const pitch = 0.28;
  const rx = x * Math.cos(yaw) + z * Math.sin(yaw);
  const rz = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
  const coordinate = (value: number) => Math.round(value * 100) / 100;
  return { x: coordinate(200 + rx * 70), y: coordinate(225 - ry * 70) };
}

const FLAT = LATTICE.nodes.map(project);

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function TrisGraphHero() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reducedMotion) return;

    let cancelled = false;
    let teardown: (() => void) | undefined;

    async function start(container: HTMLDivElement) {
      // Collects disposers as resources are created, so a partial setup is still cleaned up.
      const disposers: (() => void)[] = [];
      const dispose = () => {
        disposers.splice(0).reverse().forEach((fn) => fn());
      };

      try {
        const THREE = await import("three");
        if (cancelled) return;

        // Throws when WebGL is unavailable; the static SVG then stays in place.
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        disposers.push(() => {
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        });
        teardown = dispose;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
        camera.position.z = 9;

        const graph = new THREE.Group();
        graph.position.y = -0.1;
        scene.add(graph);

        const points = LATTICE.nodes.map((p) => new THREE.Vector3(...p));
        const up = new THREE.Vector3(0, 1, 0);
        const matrix = new THREE.Matrix4();
        const quaternion = new THREE.Quaternion();

        // Soft radial sprite shared by every node glow.
        const glowCanvas = document.createElement("canvas");
        glowCanvas.width = glowCanvas.height = 128;
        const context = glowCanvas.getContext("2d");
        if (!context) throw new Error("2D canvas is unavailable.");
        const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, "rgba(255,255,255,0.9)");
        gradient.addColorStop(0.25, "rgba(255,255,255,0.35)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 128, 128);
        const glowTexture = new THREE.CanvasTexture(glowCanvas);
        disposers.push(() => glowTexture.dispose());

        const edgeMaterials: import("three").MeshBasicMaterial[] = [];
        const nodeMaterials: import("three").MeshBasicMaterial[] = [];
        const glowMaterials: import("three").SpriteMaterial[] = [];
        disposers.push(() => {
          [...edgeMaterials, ...nodeMaterials, ...glowMaterials].forEach((m) => m.dispose());
        });

        // Each edge is a thin core cylinder wrapped in a wider, faint halo.
        const addEdges = (outer: boolean, radius: number, opacity: number) => {
          const list = LATTICE.edges.filter((edge) => edge.outer === outer);
          const geometry = new THREE.CylinderGeometry(radius, radius, 1, 6, 1, true);
          const material = new THREE.MeshBasicMaterial({
            opacity,
            transparent: true,
            depthWrite: false,
          });
          edgeMaterials.push(material);
          const mesh = new THREE.InstancedMesh(geometry, material, list.length);
          list.forEach(({ from, to }, i) => {
            const direction = points[to].clone().sub(points[from]);
            const length = direction.length();
            quaternion.setFromUnitVectors(up, direction.normalize());
            matrix.compose(
              points[from].clone().add(points[to]).multiplyScalar(0.5),
              quaternion,
              new THREE.Vector3(1, length, 1),
            );
            mesh.setMatrixAt(i, matrix);
          });
          graph.add(mesh);
          disposers.push(() => {
            geometry.dispose();
            mesh.dispose();
          });
        };
        addEdges(true, 0.01, 0.95);
        addEdges(true, 0.04, 0.14);
        addEdges(false, 0.006, 0.5);
        addEdges(false, 0.022, 0.06);

        const nodeGeometry = new THREE.SphereGeometry(1, 16, 12);
        disposers.push(() => nodeGeometry.dispose());
        points.forEach((point, i) => {
          const size = LATTICE.hull[i] ? 0.095 : 0.048;
          const nodeMaterial = new THREE.MeshBasicMaterial({ transparent: true });
          const glowMaterial = new THREE.SpriteMaterial({
            map: glowTexture,
            transparent: true,
            depthWrite: false,
          });
          nodeMaterials.push(nodeMaterial);
          glowMaterials.push(glowMaterial);
          const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
          node.position.copy(point);
          node.scale.setScalar(size);
          const glow = new THREE.Sprite(glowMaterial);
          glow.position.copy(point);
          glow.scale.setScalar(size * 8);
          graph.add(node, glow);
        });

        // Colours come from the stylesheet so both themes share one source of truth.
        const applyTheme = () => {
          const css = getComputedStyle(container);
          const edgeColor = css.getPropertyValue("--graph-edge").trim() || "#7c6af6";
          const nodeColor = css.getPropertyValue("--graph-node").trim() || "#a99dfb";
          edgeMaterials.forEach((m) => m.color.set(edgeColor));
          glowMaterials.forEach((m) => m.color.set(edgeColor));
          nodeMaterials.forEach((m) => m.color.set(nodeColor));
        };
        applyTheme();

        // Nodes nearer the camera read brighter than those behind.
        const world = new THREE.Vector3();
        const draw = () => {
          points.forEach((point, i) => {
            world.copy(point).applyEuler(graph.rotation);
            const depth = Math.min(Math.max((world.z / RADIUS + 1) / 2, 0), 1);
            nodeMaterials[i].opacity = 0.45 + depth * 0.55;
            glowMaterials[i].opacity = 0.15 + depth * (LATTICE.hull[i] ? 0.75 : 0.55);
          });
          renderer.render(scene, camera);
        };

        const themeObserver = new MutationObserver(() => {
          applyTheme();
          draw();
        });
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });
        disposers.push(() => themeObserver.disconnect());

        const resize = () => {
          const { width, height } = container.getBoundingClientRect();
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          // Pull back on narrow boxes so the lattice is never cropped.
          camera.position.z = 9 / Math.min(camera.aspect, 1);
          camera.updateProjectionMatrix();
          draw();
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);
        disposers.push(() => resizeObserver.disconnect());

        const target = { x: 0, y: 0 };
        const tilt = { x: 0, y: 0 };
        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const box = container.getBoundingClientRect();
          const clamp = (value: number) => Math.min(Math.max(value, -1), 1);
          target.x = clamp((event.clientY - (box.top + box.height / 2)) / box.height) * 0.22;
          target.y = clamp((event.clientX - (box.left + box.width / 2)) / box.width) * 0.32;
        };
        const onPointerLeave = () => {
          target.x = 0;
          target.y = 0;
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onPointerLeave);
        disposers.push(() => {
          window.removeEventListener("pointermove", onPointerMove);
          document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        });

        let frame = 0;
        let last = 0;
        let spin = 0.55;
        const tick = (now: number) => {
          const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
          last = now;
          spin += delta * 0.14;
          const ease = 1 - Math.exp(-delta * 5);
          tilt.x += (target.x - tilt.x) * ease;
          tilt.y += (target.y - tilt.y) * ease;
          graph.rotation.set(0.28 + tilt.x, spin + tilt.y, 0);
          draw();
          frame = requestAnimationFrame(tick);
        };
        const stop = () => {
          cancelAnimationFrame(frame);
          frame = 0;
          last = 0;
        };
        const visibility = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) stop();
          else if (!frame) frame = requestAnimationFrame(tick);
        });
        disposers.push(() => {
          visibility.disconnect();
          stop();
        });

        const onContextLost = () => {
          stop();
          visibility.disconnect();
          renderer.domElement.style.display = "none";
          setLive(false);
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost);
        disposers.push(() =>
          renderer.domElement.removeEventListener("webglcontextlost", onContextLost),
        );

        graph.rotation.set(0.28, spin, 0);
        container.appendChild(renderer.domElement);
        resize();
        visibility.observe(container);
        setLive(true);
      } catch (error) {
        dispose();
        console.warn("TrisGraph: showing the static fallback.", error);
      }
    }

    void start(host);

    return () => {
      cancelled = true;
      teardown?.();
      setLive(false);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-label="TrisGraph: a lattice of connected triangular nodes"
      className={styles.graph}
      role="img"
    >
      <svg
        aria-hidden="true"
        focusable="false"
        className={`${styles.graphFallback}${live ? ` ${styles.graphHidden}` : ""}`}
        viewBox="0 0 400 400"
      >
        {LATTICE.edges.map(({ from, to, outer }) => (
          <line
            className={outer ? styles.fallbackOuter : styles.fallbackInner}
            key={`${from}-${to}`}
            x1={FLAT[from].x}
            x2={FLAT[to].x}
            y1={FLAT[from].y}
            y2={FLAT[to].y}
          />
        ))}
        {FLAT.map((point, i) => (
          <g key={i}>
            <circle
              className={styles.fallbackGlow}
              cx={point.x}
              cy={point.y}
              r={LATTICE.hull[i] ? 15 : 8}
            />
            <circle
              className={styles.fallbackNode}
              cx={point.x}
              cy={point.y}
              r={LATTICE.hull[i] ? 5.5 : 2.8}
            />
          </g>
        ))}
      </svg>
      <div aria-hidden="true" className={styles.graphCanvas} ref={hostRef} />
    </div>
  );
}
