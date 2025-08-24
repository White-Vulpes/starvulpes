import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export default function StarField({ count = 6000 }) {
  const points = useRef();
  const velocities = useRef([]);
  const minRadius = 30;
  const maxRadius = 200;

  function randomPosition(minRadius = 50, maxRadius = 200) {
    const r = THREE.MathUtils.randFloat(minRadius, maxRadius);
    const theta = Math.acos(THREE.MathUtils.randFloatSpread(2));
    const phi = THREE.MathUtils.randFloat(0, Math.PI * 2);
    const x = r * Math.sin(theta) * Math.cos(phi);
    const y = r * Math.sin(theta) * Math.sin(phi);
    const z = r * Math.cos(theta);
    return new THREE.Vector3(x, y, z);
  }

  useEffect(() => {
    const positions = new Float32Array(count * 3);

    velocities.current = new Array(count).fill().map(() => {
      if (Math.random() < 0.02) {
        // ~2% stars are "shooting stars"
        const dir = new THREE.Vector3(
          THREE.MathUtils.randFloatSpread(1),
          THREE.MathUtils.randFloatSpread(1),
          THREE.MathUtils.randFloatSpread(1)
        ).normalize();
        return dir.multiplyScalar(THREE.MathUtils.randFloat(0.2, .5));
      }
      return new THREE.Vector3(0, 0, 0); // static star
    });

    for (let i = 0; i < count; i++) {
      const pos = randomPosition(minRadius, maxRadius);
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;
    }

    points.current.geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
  }, [count]);

  useFrame(() => {
    const positions = points.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      const v = velocities.current[i];
      if (v.lengthSq() !== 0) {
        positions[i * 3] += v.x;
        positions[i * 3 + 1] += v.y;
        positions[i * 3 + 2] += v.z;

        // if the star goes out of bounds, respawn randomly
        if (
          (Math.abs(positions[i * 3]) > maxRadius || Math.abs(positions[i * 3]) < minRadius) ||
          (Math.abs(positions[i * 3 + 1]) > maxRadius || Math.abs(positions[i * 3 + 1]) < minRadius) ||
          (Math.abs(positions[i * 3 + 2]) > maxRadius || Math.abs(positions[i * 3 + 2]) < minRadius)
        ) {
          const pos = randomPosition(minRadius+40, maxRadius);
            positions[i * 3] = pos.x;
            positions[i * 3 + 1] = pos.y;
            positions[i * 3 + 2] = pos.z;

          // give it a new random chance to be a shooting star again
          if (Math.random() < 1) {
            const dir = new THREE.Vector3(
              THREE.MathUtils.randFloatSpread(1),
              THREE.MathUtils.randFloatSpread(1),
              THREE.MathUtils.randFloatSpread(1)
            ).normalize();
            velocities.current[i] = dir.multiplyScalar(
              THREE.MathUtils.randFloat(0.2, .5)
            );
          } else {
            velocities.current[i].set(0, 0, 0);
          }
        }
      }
    }

    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry />
      <pointsMaterial color="#3F93CA" size={.4} sizeAttenuation />
    </points>
  );
}