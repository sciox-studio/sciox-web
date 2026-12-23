"use client";

import { useEffect, useRef } from "react";

// Enciende las tarjetas del blog (marcadas con data-glow) cuando pasan por el
// centro de la pantalla. Así se iluminan al bajar, también en celular, donde no
// existe el "pasar el mouse". El estilo vive en las clases data-[lit=true]:...
export default function ScrollGlow({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = ref.current?.querySelectorAll<HTMLElement>("[data-glow]");
    if (!cards?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          (entry.target as HTMLElement).dataset.lit = String(
            entry.isIntersecting,
          );
        }
      },
      // Solo cuenta la franja del medio de la pantalla (quita 35 % arriba y abajo)
      { rootMargin: "-35% 0px -35% 0px" },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{children}</div>;
}
