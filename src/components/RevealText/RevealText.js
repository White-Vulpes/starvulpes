import React, { useState, useRef } from "react";
import gsap from "gsap";
import CustomEase from "gsap/CustomEase";
import SplitType from "split-type";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin([useGSAP, CustomEase]);

function RevealText({ texts, styles, anima }) {
  const containerRef = useRef();
  const [index, setIndex] = useState(0);

  function customRevealTextAnimation(split, animation) {
    gsap.set(split.chars, { y: 100, opacity: 0 });
    animation
      .to(split.chars, {
        y: 0,
        opacity: 1,
        stagger: 0.05,
        duration: 2,
        ease: "elastic.out(0.5, 0.5)",
      })
      .to(split.chars, {
        y: -100,
        opacity: 0,
        stagger: 0.05,
        duration: 2,
        ease: "power4.out",
        delay: 1,
      });
  }

  function revealTextAnimation(split, animation) {
    gsap.set(split.chars, { y: 100, opacity: 0 });
    animation
      .to(split.chars, {
        y: 0,
        opacity: 1,
        stagger: 0.05,
        duration: 2,
        ease: "elastic.out(0.5, 0.5)",
      })
      .to(split.chars, {
        y: -100,
        opacity: 0,
        stagger: 0.05,
        duration: 2,
        ease: "power4.out",
        delay: 1,
      });
  }

  function scribbleAnimation(split, animation) {
    const chars = split.chars;
    const randomChars =
      "!@#$%^&*()_+{}|:<>?~abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    function getRandomChar() {
      return randomChars[Math.floor(Math.random() * randomChars.length)];
    }
    let i = 0;

    chars.forEach((element, ind) => {
      gsap.to(element, {
        duration: ind * 0.08,
        onUpdate: function () {
          element.textContent = getRandomChar();
        },
      });
    });

    animation
      .to(chars, {
        stagger: {
          each: 0.08,
          onComplete: function () {
            this.targets()[0].textContent = texts[index].replace(/\s/g, "")[i];
            if (this.targets()[0].textContent === "o") {
              this.targets()[0].style.color = "#ffdc73";
            }
            i++;
          },
        },
      })
      .add(() => {}, "+=3");
  }

  const animate = [revealTextAnimation, scribbleAnimation, customRevealTextAnimation];

  useGSAP(() => {
    const container = containerRef.current;
    SplitType.revert(container);

    container.innerHTML = texts[index];
    const split = SplitType.create(container);

    const animation = gsap.timeline({
      onComplete: () => {
        setIndex((prevIndex) => (prevIndex + 1) % texts.length);
      },
    });

    animate[anima](split, animation);

    return () => {
      SplitType.revert(container);
    };
  }, [index, texts]);

  return (
    <div
      ref={containerRef}
      id="box"
      className="reveal-text-container"
      style={styles}
    />
  );
}

export default React.memo(RevealText);
