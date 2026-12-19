"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Cuánto espacio dejar arriba al saltar a una sección con el menú.
    // Computador: las secciones ya traen 128 px de aire arriba, así que casi no hace falta más.
    // Celular: dejamos 100 px para que el título no quede debajo del menú.
    const offset = window.matchMedia("(min-width: 768px)").matches ? -10 : -100;
    const lenis = new Lenis({ duration: 1.2, anchors: { offset } });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}