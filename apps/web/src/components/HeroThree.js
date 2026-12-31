"use client";

import { useEffect, useState } from "react";

export default function HeroThree() {
  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [webglAvailable] = useState(
    typeof window !== "undefined"
      ? (() => {
          try {
            const canvas = document.createElement("canvas");
            return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
          } catch {
            return false;
          }
        })()
      : false
  );
  const [mounted, setMounted] = useState(false);

  // Check reduced motion media query — only on client; setState lazily avoids cascading renders
  useEffect(() => {
    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", (e) => setReducedMotion(e.matches));
    }
  }, []);

  // Main Three.js init — runs only on client after checks
  useEffect(() => {
    if (reducedMotion || !webglAvailable || mounted) return;

    try {
      // Dynamically import Three.js and OrbitControls on the client only
      import("three")
        .then((THREE) => {
          import("three/examples/jsm/controls/OrbitControls.js")
            .then(({ OrbitControls }) => {
              // Build the scene and renderer
              const scene = new THREE.Scene();
              const camera = new THREE.PerspectiveCamera(45, 2, 0.1, 100);
              const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
              renderer.setPixelRatio(Math.min((typeof window !== "undefined" ? window.devicePixelRatio : 1), 2));
              renderer.setSize(400, 300);

              const container = document.querySelector(".hero-three-container");
              if (container) {
                container.appendChild(renderer.domElement);
              }

              camera.position.set(0, 0, 8);
              camera.lookAt(0, 0, 0);

              const controls = new OrbitControls(camera, renderer.domElement);
              controls.enableDamping = true;
              controls.dampingFactor = 0.08;
              controls.autoRotate = true;
              controls.autoRotateSpeed = 1.5;
              controls.maxPolarAngle = Math.PI / 2;
              controls.minDistance = 5;
              controls.maxDistance = 15;

              // Load Infotris logo SVG as texture
              const textureLoader = new THREE.TextureLoader();
              const infotrisTexture = textureLoader.load(
                "/infotris-logo.svg",
                // on load: create glass card planes
                () => {
                  // Create a fan of thin rounded "glass" planes
                  const group = new THREE.Group();
                  scene.add(group);

                  const cardCount = 6;
                  const cardWidth = 0.8;
                  const cardHeight = 1.2;
                  const arc = (Math.PI * 0.8) / (cardCount - 1); // 80° fan arc

                  for (let i = 0; i < cardCount; i++) {
                    const angle = -arc / 2 + i * arc;
                    const x = Math.cos(angle) * 4;

                    // Plane geometry
                    const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 32, 32);

                    // Simple "glass" material
                    const material = new THREE.MeshStandardMaterial({
                      color: 0xffffff,
                      opacity: 0.9,
                      transparent: true,
                      metalness: 0.1,
                      roughness: 0.05,
                    });

                    const mesh = new THREE.Mesh(geometry, material);
                    mesh.position.set(x, 0, 0);
                    mesh.rotation.z = angle;
                    mesh.receiveShadow = true;
                    mesh.castShadow = true;

                    // Add an edge highlight (thin white strip at top/left)
                    const highlightGeom = new THREE.PlaneGeometry(cardWidth, 0.08, 32, 32);
                    const highlightMat = new THREE.MeshBasicMaterial({
                      color: 0xffffff,
                      opacity: 0.4,
                      transparent: true,
                    });
                    const highlight = new THREE.Mesh(highlightGeom, highlightMat);
                    highlight.position.set(x, 1.35, 0.01); // near top of card
                    highlight.rotation.z = angle;
                    group.add(highlight);

                    // Map the Infotris logo texture
                    mesh.material.map = infotrisTexture;

                    group.add(mesh);
                  }

                  // Add a subtle reflection plane below the cards
                  const reflectGeom = new THREE.PlaneGeometry(10, 10, 32, 32);
                  const reflectMat = new THREE.MeshBasicMaterial({
                    color: 0x000000,
                    opacity: 0.15,
                    transparent: true,
                  });
                  const reflection = new THREE.Mesh(reflectGeom, reflectMat);
                  reflection.position.set(0, -0.7, -0.1);
                  reflection.rotation.x = -0.3;
                  group.add(reflection);

                  // Animation loop
                  let time = 0;
                  const animate = () => {
                    time += 0.016;
                    group.rotation.y = time * 0.1;
                    group.rotation.x = time * 0.05;
                    controls.update();
                    renderer.render(scene, camera);
                    requestAnimationFrame(animate);
                  };
                  animate();
                  setMounted(true);
                },
                // on error: skip Three.js, fallback will handle it
                (err) => {
                  console.warn("Failed to load infotris texture", err);
                }
              );
            })
            .catch((err) => {
              console.error("Failed to import OrbitControls", err);
            });
        })
        .catch((err) => {
          console.error("Failed to import Three.js", err);
        });
    } catch (e) {
      console.error("Three.js init crashed", e);
    }
  }, [reducedMotion, webglAvailable, mounted]);

  if (reducedMotion || !webglAvailable || !mounted) {
    // Static fallback — show the Infotris wordmark
    // Inline the background to avoid window access issues
    const bg =
      "url('/infotris-logo.svg') no-repeat center/contain," +
      "linear-gradient(180deg, #0d0e13 0%, #101219 100%)";
    return (
      <div
        className="hero-three-fallback"
        aria-label="Infotris learning platform"
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 400,
          height: "auto",
          background: bg,
          backgroundSize: "auto 100%",
          zIndex: 1,
        }}
      />
    );
  }

  // While loading or while reduced motion, render null (fallback handled above)
  return null;
}