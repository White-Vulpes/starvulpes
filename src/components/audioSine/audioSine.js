import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import * as THREE from "three";
import audioUrl from "../../assets/audio-2.mp3";

const AudioSine = ((props) => {
  const { sound, listener } = props;
  const amplitude = useMemo(() => { return {value: 11} }, []);
  const frequency = 0.15;
  let phase = useRef(0);
  const width = 100;
  const height = 45;
  const step = 0.004;
  const gain = listener.context.createGain();

  const pathRef = useRef(null);
  const svgRef = useRef(null);

  function generateSineWavePath(a, f, p, w, h, s) {
    let pathData = "";
    const centerY = h / 2;
    pathData += `M 0 ${centerY} `;
    for (let x = -1; x <= w; x += s) {
      const y = a * Math.sin(f * (x + p)) + centerY;
      pathData += `L ${x} ${y} `;
    }
    return pathData;
  }

  useEffect(() => {
    gain.gain.value = 0; // start muted
    sound.setFilter(gain);
    gain.connect(listener.context.destination);
    const loader = new THREE.AudioLoader();
    loader.load(audioUrl, buffer => {
      sound.setBuffer(buffer);
      sound.setLoop(true);
      sound.setVolume(0.5);
    });
  }, [listener, sound, gain]);

  useEffect(() => {
    const svg = document.getElementById("sineWaveSVG");
    if (!pathRef.current) {
      const newPath = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      );
      newPath.setAttribute("stroke", "black");
      newPath.setAttribute("fill", "none");
      newPath.setAttribute("stroke-width", "2");
      svg.appendChild(newPath);
      pathRef.current = newPath;
    }

    svgRef.current.onclick = () => {
      if (sound.isPlaying) {
        gsap.to(gain.gain, {
          value: 0,
          duration: 3,
          ease: "power2.out",
          onComplete: () => sound.pause()
        });
        gsap.to(amplitude, {
          value: 2,
          duration: 1.5,
          ease: "back.inOut"
        });
      } else {
        gain.gain.value = 0;
        sound.play();
        gsap.to(gain.gain, {
          value: 0.5,
          duration: 3,
          ease: "power2.in"
        });
        gsap.to(amplitude, {
          value: 11,
          duration: 1.5,
          ease: "back.inOut"
        });
      }
    };

    gsap.set(amplitude, { value: 2, duration: 1.5 , ease: "power2.out" });

    function updateSineWave() {
      phase.current -= 1.0;
      const sineWavePathData = generateSineWavePath(
        amplitude.value,
        frequency,
        phase.current,
        width,
        height,
        step
      );
      pathRef.current.setAttribute("d", sineWavePathData);
      requestAnimationFrame(updateSineWave);
    }
    updateSineWave();
    return () => {
      if (pathRef.current) {
        svg.removeChild(pathRef.current);
      }
    };
  }, [amplitude, sound, gain]);

  return (
    <>
      <svg id="sineWaveSVG" width={width} height={height}></svg>
      <div
        ref={svgRef}
        style={{
          background: `radial-gradient(circle, rgba(2,0,36,0) 0%, rgba(255,255,255,1) 96%)`,
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "45px",
          zIndex: 998,
        }}
      ></div>
    </>
  );
});

export default AudioSine;
