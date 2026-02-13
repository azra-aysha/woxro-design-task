import { cubesData } from "./cubesData.js";

document.addEventListener("DOMContentLoaded", () => {

  gsap.registerPlugin(ScrollTrigger);

  /* ================= SMOOTH SCROLL ================= */

  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ================= CACHE DOM ELEMENTS ================= */

  const logo = document.querySelector(".logo");
  const header1 = document.querySelector(".header-1");
  const header2 = document.querySelector(".header-2");
  const cubesContainer = document.querySelector(".cubes");
  const cubes = document.querySelectorAll(".cube");

  /* Cache cube elements by class name */
  const cubeElements = {};
  Object.keys(cubesData).forEach(className => {
    cubeElements[className] = document.querySelector(`.${className}`);
  });

  /* ================= CREATE 36 IMAGE FACES ================= */

  const faces = ["front","back","right","left","top","bottom"];

  cubes.forEach((cube, cubeIndex) => {
    faces.forEach((face, i) => {

      const faceDiv = document.createElement("div");
      faceDiv.classList.add("face", face);

      const img = document.createElement("img");
      img.src = `../assets/images/img${cubeIndex * 6 + i + 1}.jpg`;
      img.alt = `Cube ${cubeIndex + 1} Face ${face}`;

      faceDiv.appendChild(img);
      cube.appendChild(faceDiv);
    });
  });

  /* ================= HELPER FUNCTION ================= */

  const interpolate = (start, end, progress) =>
    start + (end - start) * progress;

  /* ================= SCROLL ANIMATION ================= */

  ScrollTrigger.create({
    trigger: ".sticky",
    start: "top top",
    end: "+=" + window.innerHeight * 4, // responsive scroll length
    scrub: 1,
    pin: true,

    onUpdate: (self) => {

      const progress = self.progress;

      /* Phase calculations */
      const firstPhase = Math.min(progress * 2, 1);
      const secondPhase = progress > 0.5 ? (progress - 0.5) * 2 : 0;

      /* ================= LANDING BLUR & FADE ================= */

      const blurAmount = interpolate(0, 20, firstPhase);

      logo.style.filter = `blur(${blurAmount}px)`;
      header1.style.filter = `blur(${blurAmount}px)`;
      header1.style.opacity = 1 - firstPhase;

      /* ================= CUBES FADE IN ================= */

      cubesContainer.style.opacity = Math.min(progress * 10, 1);

      /* ================= CUBE ANIMATION ================= */

      Object.entries(cubesData).forEach(([cubeClass, data]) => {

        const cube = cubeElements[cubeClass];
        if (!cube) return;

        const { initial, final } = data;

        const top = interpolate(initial.top, final.top, firstPhase);
        const left = interpolate(initial.left, final.left, firstPhase);
        const rotateX = interpolate(initial.rotateX, final.rotateX, firstPhase);
        const rotateY = interpolate(initial.rotateY, final.rotateY, firstPhase);
        const rotateZ = interpolate(initial.rotateZ, final.rotateZ, firstPhase);
        const z = interpolate(initial.z, final.z, firstPhase);

        /* Extra rotation for bottom cubes */
        let extraRotation = 0;
        if (cubeClass === "cube-2") {
          extraRotation = interpolate(0, 180, secondPhase);
        }
        if (cubeClass === "cube-4") {
          extraRotation = interpolate(0, -180, secondPhase);
        }

        cube.style.top = `${top}%`;
        cube.style.left = `${left}%`;
        cube.style.transform = `
          translate3d(-50%, -50%, ${z}px)
          rotateX(${rotateX}deg)
          rotateY(${rotateY + extraRotation}deg)
          rotateZ(${rotateZ}deg)
        `;
      });

      /* ================= SECOND TEXT APPEARS DURING CUBE MOTION ================= */

      const textStart = 0.45;
      const textEnd = 0.75;

      let textProgress = 0;

      if (progress > textStart) {
        textProgress = Math.min(
          (progress - textStart) / (textEnd - textStart),
          1
        );
      }

      header2.style.opacity = textProgress;
      header2.style.filter = `blur(${(1 - textProgress) * 12}px)`;
      header2.style.transform =
        `translate(-50%, -50%) scale(${0.85 + textProgress * 0.15})`;
    }
  });

});
