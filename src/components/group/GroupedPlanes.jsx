import React, { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function GroupedPlanes({ targetRef, children, fadeSpeed = 6 }) {
  const groupRef = useRef(null);
  const currentOpacity = useRef(1); // actual opacity applied right now
  const targetOpacity = useRef(1);  // desired opacity from IO

  // Setup IntersectionObserver (writes targetOpacity.current)
  useEffect(() => {
    const el = targetRef;
    if (!el) return;

    const thresholds = Array.from({ length: 101 }, (_, i) => i / 100);
    const obs = new IntersectionObserver((entries) => {
      // If you observe multiple elements, handle them as needed.
      // Here we assume a single observed element -> take the first entry.
      const entry = entries[entries.length - 1];
      console.log("IntersectionObserver entry:", entry);
      if (!entry) return;
      // We want group opacity = 1 - intersectionRatio (as you requested)
      targetOpacity.current = 1 - entry.intersectionRatio;
    }, { threshold: thresholds });

    obs.observe(el);
    return () => obs.disconnect();
  }, [targetRef]);

  // Ensure materials are marked transparent once on mount so opacity works reliably.
  useEffect(() => {
    const g = groupRef.current;
    if (!g) return;

    g.traverse((obj) => {
      if (!obj.isMesh) return;
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if (m) {
            m.transparent = true;
            // optional: keep labels rendering nicely
            if (typeof m.depthWrite !== "undefined") m.depthWrite = false;
          }
        });
      } else if (mat) {
        mat.transparent = true;
        if (typeof mat.depthWrite !== "undefined") mat.depthWrite = false;
      }
    });
  }, []); // run once

  // Smoothly lerp the group's materials towards targetOpacity every frame
  useFrame((_, delta) => {

    if (groupRef.current){
      groupRef.current.rotation.x -= 0.0005;
      groupRef.current.rotation.y -= 0.001;
    }
    // smooth lerp (frame-rate independent)
    const lambda = 1 - Math.exp(-fadeSpeed * delta);
    currentOpacity.current = THREE.MathUtils.lerp(currentOpacity.current, targetOpacity.current, lambda);

    const g = groupRef.current;
    if (!g) return;

    g.traverse((obj) => {
      if (!obj.isMesh) return;
      const mat = obj.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if (!m) return;
          // only write if changed to reduce churn
          if (Math.abs((m.opacity ?? 1) - currentOpacity.current) > 0.0001) {
            m.opacity = currentOpacity.current;
          }
        });
      } else if (mat) {
        if (Math.abs((mat.opacity ?? 1) - currentOpacity.current) > 0.0001) {
          mat.opacity = currentOpacity.current;
        }
      }
    });
  });

  return <group ref={groupRef}>{children}</group>;
}
