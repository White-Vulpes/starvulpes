import React, { useMemo, useEffect, useRef } from "react";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { extend, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import vertexShader from "./shaders/vertex";
import fragmentShader from "./shaders/fragment";
import gsap from "gsap";
import { BufferGeometry } from "three/src/Three.js";
import { BufferAttribute } from "three/src/Three.js";
import disc from "../../assets/images/disc.png";
import CurvedLables from "./CurvedLabels.tsx";
import Starfield from "../Starfield/Starfield.jsx";

extend({ BufferGeometry, BufferAttribute });

function Orb(props) {
  const { camera } = useThree();
  let { analyser, listener } = props;
  const clock = useMemo(() => new THREE.Clock(), []);
  const pointRef = useRef(null);

  useEffect(() => {
    camera.add(listener);
  }, [camera, listener]);

  useEffect(() => {
    camera.position.set(0, 0, 200);
    camera.fov = 120;
    camera.updateProjectionMatrix();
    gsap.to(camera.position, {
      x: 0,
      y: 0,
      z: 2.7,
      duration: 6,
      ease: "power2.inOut",
    });
    gsap.to(camera, {
      fov: 50,
      duration: 4,
      ease: "power2.inOut",
      onUpdate: () => camera.updateProjectionMatrix(),
    });
  }, [camera]);

  const icosahedronGeometry = new THREE.IcosahedronGeometry(
    window.innerWidth < 600 ? 0.4 : 0.7,
    window.innerWidth < 600 ? 8 : 10
  );
  let count = icosahedronGeometry.attributes.position.array.length / 3;
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    sizes[i] = Math.random() * 20 + 5; // Random sizes between 5 and 25
  }
  icosahedronGeometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  const texture = useLoader(THREE.TextureLoader, disc);
  const pointMaterial = new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    uniforms: {
      time: { value: 0 },
      audioData: { value: 0 },
      map: { value: texture },
      outView: { value: 1 },
      pointSize: {
        value: window.innerWidth < 600 ? 8.0 : 5,
      },
      noiseIntensity: {
        value: window.innerWidth < 600 ? 3.5 : 2.0,
      },
    },
  });
  

  useFrame(() => {
    if (pointMaterial !== undefined) {
      gsap.to(pointMaterial.uniforms.audioData, {
        value: (analyser.getAverageFrequency() - 0) / (159.983 - 0),
        duration: 0.1,
        ease: "power4.inOut",
      });
      pointMaterial.uniforms.time.value = clock.getElapsedTime();
    }
    pointRef.current.rotation.x += 0.0005;
    pointRef.current.rotation.y += 0.001;
  });

  const targetDiv = document.querySelector("#hello");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        pointMaterial.uniforms.outView.value = entry.intersectionRatio -.18;
        let z = -0.8 * (1 - entry.intersectionRatio);
        camera.position.set(
          camera.position.x * entry.intersectionRatio,
          camera.position.y * entry.intersectionRatio,
          2.7 + z
        );
        pointMaterial.uniforms.pointSize.value = 3 * (entry.intersectionRatio + 1.2);
      });
    },
    { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }
  );

  observer.observe(targetDiv);

  return (
    <>
      <OrbitControls enableZoom={false} />
      <PerspectiveCamera makeDefault position={[0, 0, 2.7]} />
      <points
        ref={pointRef}
        geometry={icosahedronGeometry}
        material={pointMaterial}
      ></points>
      <Starfield />
      <CurvedLables t={targetDiv}/>
    </>
  );
}

export default Orb;
