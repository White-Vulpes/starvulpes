import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import GroupedPlanes from "../group/GroupedPlanes";

export default function CurvedLabels(props: { t: HTMLDivElement }) {
  const targetOpacity = useRef(1);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        targetOpacity.current = 1 - entries[0].intersectionRatio;
      },
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }
    );

    observer.observe(props.t);
    return () => observer.disconnect();
  }, [props.t]);

  const RADIUS = .4;

  // Build label meta
  const labelData = useMemo(
    () => [
      { text: "polaroid", url: "https://github.com/White-Vulpes/polaroid" },
      { text: "threespace", url: "https://github.com/White-Vulpes/threespace" },
      { text: "white-vulpes", url: "https://github.com/White-Vulpes/" },
      { text: "quickAccess", url: "https://github.com/White-Vulpes/quickAccess" },
      { text: "wall-quote", url: "https://github.com/White-Vulpes/wall-quote-flask" },
      { text: "Smartendance", url: "https://github.com/White-Vulpes/Smartendance" },
      { text: "cameraCompre", url: "https://github.com/White-Vulpes/cameraCompress" },
      { text: "estimate", url: "https://github.com/White-Vulpes/estimate" },
      { text: "progress-bar", url: "https://github.com/White-Vulpes/border-progress-bar" },
      { text: "IoTWater", url: "https://github.com/White-Vulpes/IoTWater" },
      { text: "WVDashboard", url: "https://github.com/White-Vulpes/wvdashboard" },
      { text: "MinecraftMQTT", url: "https://github.com/White-Vulpes/MinecraftMQTT" },
    ],
    []
  );

  // Get roughly-even directions from an icosahedron
  const directions = useMemo(() => uniqueDirectionsFromGeometry(new THREE.IcosahedronGeometry(RADIUS, 1), labelData.length), [RADIUS, labelData.length]);

  return (
    <GroupedPlanes targetRef={props.t} fadeSpeed={6}>
      {/* Curved, clickable label patches that hug the sphere */}
      {labelData.map((item, i) => (
        <CurvedLabel
          key={i}
          anchor={directions[i]}
          radius={RADIUS}
          width={.166}
          height={.053}
          offset={0.35}
          text={item.text}
          url={item.url}
        />
      ))}
    </GroupedPlanes>
  );
}

function CurvedLabel({
  anchor,
  radius,
  width,
  height,
  offset = 0.3,
  text,
  url,
}: {
  anchor: THREE.Vector3;
  radius: number;
  width: number;
  height: number;
  offset?: number;
  text: string;
  url: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);

  // Build the curved geometry ONCE and keep a normalized base-direction array for radial animation.
  const { geometry } = useMemo(() => {
    // Local orthonormal frame (u, v, n) where n = anchor
    const n = anchor.clone().normalize();
    const tmp = Math.abs(n.y) < 0.99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = new THREE.Vector3().crossVectors(tmp, n).normalize();
    const v = new THREE.Vector3().crossVectors(n, u).normalize();

    const segW = 48;
    const segH = 10;
    const geo = new THREE.PlaneGeometry(width, height, segW, segH);
    const pos = geo.attributes.position as THREE.BufferAttribute;

    // Exact spherical mapping via quaternions
    const rShell = radius + offset;
    const qU = new THREE.Quaternion();
    const qV = new THREE.Quaternion();
    const dir = new THREE.Vector3();

    const dirs: number[] = []; // flattened xyz unit directions per vertex

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);

      const thetaU = x / radius;  // radians along +u (rotate around v)
      const thetaV = y / radius;  // radians along +v (rotate around -u)

      qV.setFromAxisAngle(v, thetaU);
      qU.setFromAxisAngle(u, -thetaV);

      dir.copy(n).applyQuaternion(qV).applyQuaternion(qU).normalize();

      // Store base unit direction for later radial scaling
      dirs.push(dir.x, dir.y, dir.z);

      // Place on shell
      const P = dir.clone().multiplyScalar(rShell);
      pos.setXYZ(i, P.x, P.y, P.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    return { geometry: geo, baseDirs: new Float32Array(dirs), rBase: rShell };
  }, [anchor, radius, width, height, offset]);

  // Text texture (32px single line)
  const texture = useMemo(() => makeTextTexture(text), [text]);

  const onClick = () => {
    if (!url) return;
    window.open(url, "_blank", "noopener");
  };

  return (
    <mesh ref={meshRef} 
      geometry={geometry} 
      onClick={onClick} 
      onPointerOver={() => {
        gsap.to(meshRef.current.scale, {
            x: 1.09,
            y: 1.09,
            z: 1.09,
            duration: 0.5,
            ease: "power2.out",
          });
        }
      }
      onPointerOut={() => {
         gsap.to(meshRef.current.scale, {
            x: 1,
            y: 1,
            z: 1,
            duration: 0.5,
            ease: "power2.out",
          });
        }
      }>
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={1}
        side={THREE.DoubleSide}
        depthWrite={false}
        needsUpdate={true}
      />
    </mesh>
  );
}

// --- utils ---

function uniqueDirectionsFromGeometry(geometry: THREE.BufferGeometry, count = 5): THREE.Vector3[] {
  const positions = geometry.getAttribute("position") as THREE.BufferAttribute;
  const dirs: THREE.Vector3[] = [];
  for (let i = 0; i < positions.count; i++) {
    const v = new THREE.Vector3(positions.getX(i), positions.getY(i), positions.getZ(i)).normalize();
    const ok = dirs.every((d) => d.angleTo(v) > 0.8); // ~45° apart
    if (ok) dirs.push(v);
    if (dirs.length >= count) break;
  }
  // Fallback: if we couldn't get enough, sprinkle random directions
  while (dirs.length < count) {
    const r = new THREE.Vector3().randomDirection();
    const ok = dirs.every((d) => d.angleTo(r) > 0.8);
    if (ok) dirs.push(r);
  }
  return dirs;
}

function makeTextTexture(text: string, opts?: { glass?: boolean }) {
  const fontSize = 120; // per requirement
  const font = `${fontSize}px Griffiths`;

  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 1024);
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const textW = Math.ceil(metrics.width);
  const textH = Math.ceil(fontSize);
  c.width = textW;
  c.height = textH;

  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  if (opts?.glass) {
    ctx.fillStyle = "rgba(12,18,28,0.45)";
    roundRect(ctx, 0, 0, c.width, c.height, 16, true, false);
  }

  ctx.fillStyle = "#000000ff";
  ctx.shadowColor = "rgba(0, 0, 0, 0)";
  ctx.shadowBlur = 0;
  ctx.fillText(text, c.width / 2, c.height / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 1;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: boolean, stroke: boolean) {
  if (r > w / 2) r = w / 2;
  if (r > h / 2) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}