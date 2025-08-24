import React, { useMemo } from "react";
import * as THREE from "three";
import "./home.css";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import RevealText from "../../components/RevealText/RevealText";
import Logo from "../../components/Logo/Logo";
import Orb from "../../components/orb/orb";
import AudioSine from "../../components/audioSine/audioSine";
import { Canvas } from "@react-three/fiber";
import quotes from "../../assets/quotes";
import projects from "../../assets/projects";

function Home() {
  gsap.registerPlugin(useGSAP);

  const listener = useMemo(() => new THREE.AudioListener(), []);
  const sound = useMemo(() => new THREE.Audio(listener), [listener]);
  const analyser = useMemo(() => new THREE.AudioAnalyser(sound, 32), [sound]);

  return (
    <>
      <div className="main-container">
        <div className="header">
          <div className="logo">
            <Logo size={0.1} />
          </div>
          <div className="quotes">
            <RevealText
              texts={quotes}
              anima={1}
              styles={{
                fontSize: "clamp(0.71rem, 0.6337rem + 0.3053vw, 1rem)",
                fontFamily: "Roboto Mono",
                fontWeight: "400",
                fontKerning: "none",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                fontStyle: "italic",
                verticalAlign: "middle",
              }}
            />
          </div>
          <div className="audio-sine">
            <AudioSine sound={sound} listener={listener} />
          </div>
        </div>
        <div className="hello" id="hello">
          <RevealText
            texts={[
              "Welcome to StarVulpes",
              "hello",
              "hola",
              "olá",
              "bonjour",
              "ciao",
              "Czesc",
              "Halló",
              "Aloha",
              "Hej",
              "Buna",
              "Servus",
              "Salut"
            ]}
            anima={2}
            styles={{
              fontSize: "clamp(5rem, 3.6842rem + 5.2632vw, 10rem)",
              fontFamily: "camiro",
              fontWeight: "300",
              fontKerning: "none",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
            }}
          />
        </div>
        <div className="orb">
          <Canvas
            dpr={window.devicePixelRatio}
            gl={{ alpha: true }}
            style={{
              height: "100vh",
              position: "absolute",
              top: 0,
              left: 0,
              zIndex: -1,
            }}
          >
            <Orb
              listener={listener}
              analyser={analyser}
            ></Orb>
          </Canvas>
        </div>
        <div className="project">
          <div className="left">
            <RevealText
              texts={projects} 
              anima={1}
              styles={{
                fontSize: "3rem",
                fontFamily: "camiro",
                letterSpacing: "calc(((100vh - (10 * 3rem * 1)) / (10)))",
                fontWeight: "100",
                fontKerning: "none",
                writingMode: "vertical-lr",
                textOrientation: "upright",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}/>
          </div>
          <div className="right">
            <RevealText
              texts={projects} anima={1}
              styles={{
                fontSize: "3rem",
                fontFamily: "camiro",
                letterSpacing: "calc(((100vh - (10 * 3rem * 1)) / (10)))",
                fontWeight: "100",
                fontKerning: "none",
                writingMode: "vertical-rl",
                textOrientation: "upright",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
              }}/>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
