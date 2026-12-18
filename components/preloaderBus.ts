// Un "bus" muy simple: un objeto compartido entre el Preloader y la S de partículas.
// El Preloader escribe en qué fase va y el porcentaje; la S lo lee en cada frame.

export type PreloaderPhase =
  | "idle" // todavía no arrancó
  | "loading" // contando de 0% a 100%
  | "landing" // la S viaja de la pantalla de carga a la portada
  | "done" // terminó
  | "skipped"; // ya lo vio en esta visita: no hay pantalla de carga

const state = { phase: "idle" as PreloaderPhase, p: 0 };

export const preloaderBus = {
  get: () => state,
  set: (patch: Partial<typeof state>) => Object.assign(state, patch),
};
