import { useEffect, useRef, useState } from "react";
import { MonochromeHeroArt } from "./MonochromeArt";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function HeroParticleCanvas({ containerRef }) {
  const hostRef = useRef(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || !supportsWebGL()) {
      setFallbackMode(true);
      return undefined;
    }

    let disposed = false;
    let rafId = 0;
    let renderer = null;
    let particleGeo = null;
    let particleMat = null;
    let lineGeo = null;
    let lineMat = null;
    let ringGeo = null;
    let ringMat = null;
    let resizeObserver = null;
    let visibilityObserver = null;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollFactor = 0;

    function onPointerMove(event) {
      const host = containerRef?.current || hostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointer.targetX = Math.max(-1, Math.min(1, nx));
      pointer.targetY = Math.max(-1, Math.min(1, ny));
    }

    function onScroll() {
      scrollFactor = Math.min(1, Math.max(0, window.scrollY / 680));
    }

    function onVisibilityChange() {
      isTabVisible = !document.hidden;
    }

    async function init() {
      try {
        const THREE = await import("three");
        if (disposed || !hostRef.current) return;

        const host = hostRef.current;
        const width = host.clientWidth || window.innerWidth;
        const height = host.clientHeight || 680;
        const isMobile = width < 768;
        const lowConcurrency =
          typeof navigator.hardwareConcurrency === "number" &&
          navigator.hardwareConcurrency <= 2;

        const count = isMobile || lowConcurrency ? 480 : 1250;

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x060608, 0.055);

        const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
        camera.position.set(0, 0.15, isMobile ? 10.6 : 9.2);

        renderer = new THREE.WebGLRenderer({
          antialias: !isMobile,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);

        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const world = new THREE.Group();
        // Shift focal cluster slightly right on desktop to balance the hero grid
        world.position.set(isMobile ? 0 : 1.75, isMobile ? 0.6 : 0.05, 0);
        scene.add(world);

        // Build dual-state target buffers: dispersed talent field <-> synchronized skill rings/sphere
        const positions = new Float32Array(count * 3);
        const dispersed = new Float32Array(count * 3);
        const synced = new Float32Array(count * 3);
        const shades = new Float32Array(count);
        const sizes = new Float32Array(count);

        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        for (let i = 0; i < count; i += 1) {
          const i3 = i * 3;
          const t = i / count;

          // State A: Dispersed spherical cloud
          const radiusA = 2.8 + Math.sin(i * 12.9898) * 1.45;
          const thetaA = goldenAngle * i;
          const yA = 1 - t * 2;
          const rA = Math.sqrt(Math.max(0, 1 - yA * yA));
          dispersed[i3] = Math.cos(thetaA) * rA * radiusA * 1.25;
          dispersed[i3 + 1] = yA * radiusA * 0.85;
          dispersed[i3 + 2] = Math.sin(thetaA) * rA * radiusA;

          // State B: Interlocking SkillSync orbital rings + central geodesic core
          if (i < count * 0.48) {
            // Outer primary ring
            const angle = (i / (count * 0.48)) * Math.PI * 2 * 3;
            const ringR = 2.95 + Math.sin(i * 0.7) * 0.28;
            const tilt = 0.46;
            const x = Math.cos(angle) * ringR;
            const z = Math.sin(angle) * ringR;
            const y = Math.sin(angle * 2) * 0.24;
            synced[i3] = x;
            synced[i3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
            synced[i3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
          } else if (i < count * 0.82) {
            // Counter-tilted secondary ring
            const angle = (i / (count * 0.34)) * Math.PI * 2 * 2;
            const ringR = 2.25 + Math.cos(i * 0.9) * 0.22;
            const tilt = -0.62;
            const x = Math.cos(angle) * ringR;
            const z = Math.sin(angle) * ringR;
            const y = Math.cos(angle * 3) * 0.2;
            synced[i3] = x * Math.cos(0.35) - z * Math.sin(0.35);
            synced[i3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
            synced[i3 + 2] = x * Math.sin(0.35) + z * Math.cos(0.35);
          } else {
            // Dense central collaboration core
            const sub = (i - count * 0.82) / Math.max(1, count * 0.18);
            const yC = 1 - sub * 2;
            const rC = Math.sqrt(Math.max(0, 1 - yC * yC));
            const thetaC = goldenAngle * i * 2.1;
            const coreR = 1.05 + (i % 5) * 0.08;
            synced[i3] = Math.cos(thetaC) * rC * coreR;
            synced[i3 + 1] = yC * coreR;
            synced[i3 + 2] = Math.sin(thetaC) * rC * coreR;
          }

          positions[i3] = synced[i3];
          positions[i3 + 1] = synced[i3 + 1];
          positions[i3 + 2] = synced[i3 + 2];

          // Strict monochrome luminance (0.45 -> 1.0)
          shades[i] = 0.48 + ((i * 37) % 52) / 100;
          sizes[i] = i >= count * 0.82 ? 2.4 : 1.4 + ((i * 13) % 14) / 10;
        }

        particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );
        particleGeo.setAttribute(
          "aShade",
          new THREE.BufferAttribute(shades, 1)
        );
        particleGeo.setAttribute(
          "aSize",
          new THREE.BufferAttribute(sizes, 1)
        );

        particleMat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uPixelRatio: {
              value: Math.min(window.devicePixelRatio || 1, 1.75),
            },
          },
          vertexShader: `
            attribute float aShade;
            attribute float aSize;
            varying float vShade;
            varying float vDepth;
            uniform float uPixelRatio;
            void main() {
              vShade = aShade;
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              vDepth = clamp((-mvPosition.z - 4.0) / 10.0, 0.0, 1.0);
              gl_PointSize = aSize * uPixelRatio * (26.0 / max(-mvPosition.z, 1.0));
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            varying float vShade;
            varying float vDepth;
            void main() {
              vec2 uv = gl_PointCoord - vec2(0.5);
              float d = length(uv);
              if (d > 0.5) discard;
              float falloff = smoothstep(0.5, 0.05, d);
              float alpha = falloff * mix(0.92, 0.25, vDepth) * vShade;
              gl_FragColor = vec4(vec3(vShade), alpha);
            }
          `,
        });

        const points = new THREE.Points(particleGeo, particleMat);
        world.add(points);

        // Subtle monochrome wireframe connections between core hub nodes
        const hubIndices = [];
        const hubStep = Math.max(1, Math.floor(count / 42));
        for (let i = 0; i < count; i += hubStep) {
          hubIndices.push(i);
        }
        const linePositions = [];
        for (let a = 0; a < hubIndices.length; a += 1) {
          const idxA = hubIndices[a] * 3;
          for (let b = a + 1; b < hubIndices.length; b += 1) {
            const idxB = hubIndices[b] * 3;
            const dx = synced[idxA] - synced[idxB];
            const dy = synced[idxA + 1] - synced[idxB + 1];
            const dz = synced[idxA + 2] - synced[idxB + 2];
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq < 4.4) {
              linePositions.push(
                synced[idxA],
                synced[idxA + 1],
                synced[idxA + 2],
                synced[idxB],
                synced[idxB + 1],
                synced[idxB + 2]
              );
            }
          }
        }

        lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(linePositions, 3)
        );
        lineMat = new THREE.LineBasicMaterial({
          color: 0xd4d4d8,
          transparent: true,
          opacity: 0.12,
        });
        const lines = new THREE.LineSegments(lineGeo, lineMat);
        world.add(lines);

        // Precision architectural hairline ring
        ringGeo = new THREE.RingGeometry(3.48, 3.5, 96);
        ringMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
        });
        const outerRing = new THREE.Mesh(ringGeo, ringMat);
        outerRing.rotation.x = Math.PI * 0.42;
        outerRing.rotation.y = -0.25;
        world.add(outerRing);

        resizeObserver = new ResizeObserver(() => {
          if (!hostRef.current || !renderer) return;
          const nextW = hostRef.current.clientWidth || window.innerWidth;
          const nextH = hostRef.current.clientHeight || 680;
          const mobileNow = nextW < 768;
          camera.aspect = nextW / Math.max(nextH, 1);
          camera.position.z = mobileNow ? 10.6 : 9.2;
          camera.updateProjectionMatrix();
          world.position.set(mobileNow ? 0 : 1.75, mobileNow ? 0.6 : 0.05, 0);
          renderer.setSize(nextW, nextH);
        });
        resizeObserver.observe(host);

        visibilityObserver = new IntersectionObserver(
          (entries) => {
            isHeroVisible = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.02 }
        );
        visibilityObserver.observe(host);

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        document.addEventListener("visibilitychange", onVisibilityChange);

        const clock = new THREE.Clock();

        const animate = () => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(animate);
          if (!isHeroVisible || !isTabVisible) return;

          const elapsed = clock.getElapsedTime();
          // Smooth oscillation between synchronized squad formation and subtle breath expansion
          const morph = (Math.sin(elapsed * 0.42) + 1) * 0.16;
          const posAttr = particleGeo.getAttribute("position");
          const arr = posAttr.array;

          for (let i = 0; i < count; i += 1) {
            const i3 = i * 3;
            const drift = Math.sin(elapsed * 0.9 + i * 0.17) * 0.035;
            arr[i3] =
              synced[i3] * (1 - morph) + dispersed[i3] * morph + drift;
            arr[i3 + 1] =
              synced[i3 + 1] * (1 - morph) +
              dispersed[i3 + 1] * morph +
              Math.cos(elapsed * 0.75 + i * 0.21) * 0.03;
            arr[i3 + 2] =
              synced[i3 + 2] * (1 - morph) + dispersed[i3 + 2] * morph;
          }
          posAttr.needsUpdate = true;

          pointer.x += (pointer.targetX - pointer.x) * 0.05;
          pointer.y += (pointer.targetY - pointer.y) * 0.05;

          world.rotation.y =
            elapsed * 0.1 + pointer.x * 0.28 + scrollFactor * 0.65;
          world.rotation.x = pointer.y * -0.18 + scrollFactor * 0.24;
          world.position.z = -scrollFactor * 2.2;

          outerRing.rotation.z = elapsed * 0.06;
          lineMat.opacity = 0.12 * (1 - scrollFactor * 0.65);

          renderer.render(scene, camera);
        };

        animate();
      } catch (err) {
        console.warn("WebGL hero fallback active:", err);
        if (!disposed) setFallbackMode(true);
      }
    }

    init();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      particleGeo?.dispose();
      particleMat?.dispose();
      lineGeo?.dispose();
      lineMat?.dispose();
      ringGeo?.dispose();
      ringMat?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement?.remove();
      }
    };
  }, [containerRef]);

  if (fallbackMode) {
    return <MonochromeHeroArt />;
  }

  return (
    <div className="hero-webgl-wrap" aria-hidden="true">
      <MonochromeHeroArt />
      <div ref={hostRef} className="hero-webgl-canvas" />
      <div className="hero-webgl-vignette" />
    </div>
  );
}
