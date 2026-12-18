"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

const VOLUME = 0.35;

export default function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const t = useTranslations("Music");

  // Sube o baja el volumen poco a poco (fade) en vez de golpe
  function fadeTo(target: number, onDone?: () => void) {
    const audio = audioRef.current;
    if (!audio) return;
    cancelAnimationFrame(fadeRef.current);

    const step = () => {
      const diff = target - audio.volume;
      if (Math.abs(diff) < 0.02) {
        audio.volume = target;
        onDone?.();
        return;
      }
      audio.volume = Math.min(1, Math.max(0, audio.volume + diff * 0.08));
      fadeRef.current = requestAnimationFrame(step);
    };
    step();
  }

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      setPlaying(false);
      fadeTo(0, () => audio.pause());
    } else {
      audio.volume = 0;
      try {
        await audio.play();
        setPlaying(true);
        fadeTo(VOLUME);
      } catch {
        // El navegador bloqueó la reproducción: no hacemos nada
      }
    }
  }

  return (
    <>
      <audio ref={audioRef} src="/music/sciox-theme.mp3" loop preload="none" />

      <button
        onClick={toggle}
        aria-label={playing ? t("pause") : t("play")}
        aria-pressed={playing}
        className="fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-full border border-white/10 bg-sciox-black/60 px-4 py-2.5 font-mono text-xs backdrop-blur-md transition hover:border-sciox-green/50 md:right-6 md:bottom-6"
      >
        <span className={playing ? "text-sciox-green" : "text-white/50"}>♪</span>

        {/* Ondas: se mueven cuando suena, quietas cuando no */}
        <span className="flex h-4 items-end gap-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-0.5 origin-bottom rounded-full ${
                playing ? "h-full animate-wave bg-sciox-green" : "h-1 bg-white/30"
              }`}
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>

        <span className={playing ? "text-sciox-green" : "text-white/50"}>
          {playing ? "ON" : "OFF"}
        </span>
      </button>
    </>
  );
}
