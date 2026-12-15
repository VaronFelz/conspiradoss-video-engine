// Escena de ejemplo: "Los reptilianos" (video vertical de conspiraciones).
// Dos personajes protagonistas — Duda (investiga y cree la teoría) y
// Oficial (escéptico, trae la versión oficial) — interactúan ENTRE ELLOS
// y con el entorno en cada escena, con un elenco de apoyo que rota por
// escena. 10 escenas con corte cada pocos segundos, dirigido por la
// narración: cada beat ocurre en la palabra que lo pide (cue("palabra")).
// Gancho explosivo desde el fotograma 0 y subtítulos karaoke abajo.
// La teoría se presenta siempre como teoría; las figuras son genéricas.
import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile } from "remotion";
import { useVoz } from "../../engine/api";

const AMBAR = "#F5B301";
const VERDE = "#2EE6A8"; // misterio / reptil
const VERDE_OSC = "#0E7A55";
const AZUL = "#2E7AEA"; // versión oficial
const ROJO = "#FF2D2D";
const FONDO = "#04070D";
const PIEL_CLARA = "#E8B98A";
const PIEL_CLARA_OSC = "#C98A52";
const ORO = "#D9A441";

// ---------- estilo de los dibujitos (fijado tras varias iteraciones) ----------
const TRAZO = "#241708";
const IRIS = "#4A2E12";
const IRIS_CLARO = "#7A4E22";

// ---------- utilidades ----------
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ventana = (f: number, desde: number, hasta: number, rampa = 8) => {
  const en = interpolate(f, [desde, desde + rampa], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sa = interpolate(f, [hasta - rampa, hasta], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return Math.min(en, sa);
};
// pulso 0→1→0 entre a y b (para empujones, retrocesos, arrebatos)
const pulso = (f: number, a: number, b: number) => {
  if (f < a || f > b) return 0;
  const p = (f - a) / (b - a);
  return Math.sin(p * Math.PI);
};
// rampa suave 0→1 entre a y b
const rampa = (f: number, a: number, b: number) => ease(clamp01((f - a) / (b - a)));

// ---------- cámara virtual ----------
type Tiro = { f0: number; f1: number; s0: number; s1: number; x0: number; x1: number; y0: number; y1: number };
const TIROS: Tiro[] = [
  { f0: 0, f1: 600, s0: 1.12, s1: 1.04, x0: 0, x1: -24, y0: -20, y1: 0 },
  { f0: 600, f1: 1420, s0: 1.04, s1: 1.1, x0: -24, x1: 26, y0: 0, y1: -12 },
  { f0: 1420, f1: 2150, s0: 1.1, s1: 1.16, x0: 26, x1: 0, y0: -12, y1: -26 },
  { f0: 2150, f1: 2530, s0: 1.16, s1: 1.02, x0: 0, x1: -30, y0: -26, y1: 6 },
  { f0: 2530, f1: 3300, s0: 1.02, s1: 1.08, x0: -30, x1: 24, y0: 6, y1: -8 },
  { f0: 3300, f1: 3800, s0: 1.08, s1: 1.0, x0: 24, x1: 0, y0: -8, y1: 0 },
  { f0: 3800, f1: 4530, s0: 1.0, s1: 1.12, x0: 0, x1: -20, y0: 0, y1: -16 },
  { f0: 4530, f1: 5040, s0: 1.12, s1: 1.05, x0: -20, x1: 0, y0: -16, y1: 0 },
];
const camara = (f: number) => {
  const t = TIROS.find((s) => f >= s.f0 && f < s.f1) ?? TIROS[TIROS.length - 1];
  const p = ease(clamp01((f - t.f0) / (t.f1 - t.f0)));
  const l = (a: number, b: number) => a + (b - a) * p;
  return { s: l(t.s0, t.s1), x: l(t.x0, t.x1), y: l(t.y0, t.y1) };
};

// ---------- tipografía cinética ----------
const Cinetica: React.FC<{ desde: number; retraso?: number; children: React.ReactNode; estilo?: React.CSSProperties }> = ({ desde, retraso = 0, children, estilo }) => {
  const { f, fps } = useVoz();
  const s = spring({ frame: f - desde - retraso, fps, config: { damping: 11, mass: 0.6 } });
  return (
    <div style={{ ...estilo, opacity: Math.min(1, Math.max(0, s * 1.5)), transform: `translateY(${((1 - s) * 70).toFixed(1)}px) scale(${(0.55 + 0.45 * s).toFixed(3)}) rotate(${((1 - s) * -4).toFixed(2)}deg)` }}>
      {children}
    </div>
  );
};

const Titulo: React.FC<{ children: React.ReactNode; color?: string; tam?: number }> = ({ children, color = "#fff", tam = 68 }) => (
  <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: tam, color, textAlign: "center", lineHeight: 1.12, textShadow: "0 4px 24px rgba(0,0,0,0.9)", letterSpacing: 0.5 }}>{children}</div>
);

const Chip: React.FC<{ texto: string; color?: string }> = ({ texto, color = VERDE }) => (
  <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 40, color: "#04120B", background: color, borderRadius: 999, padding: "12px 34px", border: `4px solid ${TRAZO}`, boxShadow: `0 0 34px ${color}88` }}>{texto}</div>
);

const Sello: React.FC<{ texto: string; desde: number; color?: string }> = ({ texto, desde, color = ROJO }) => {
  const { f, fps } = useVoz();
  const s = spring({ frame: f - desde, fps, config: { damping: 8, mass: 0.9 } });
  return (
    <div style={{ transform: `scale(${(0.4 + 0.6 * s).toFixed(3)}) rotate(-8deg)`, opacity: Math.min(1, s * 1.6), border: `7px solid ${color}`, borderRadius: 14, padding: "10px 30px", fontFamily: "Figtree", fontWeight: 800, fontSize: 58, color, letterSpacing: 2, background: "rgba(0,0,0,0.45)", textShadow: `0 0 22px ${color}66` }}>
      {texto}
    </div>
  );
};

// etiqueta de rol: cartelito animado para que se entienda quién es quién
const EtiquetaRol: React.FC<{ nombre: string; rol: string; color: string; desde: number; hasta: number; lado: "izq" | "der" }> = ({ nombre, rol, color, desde, hasta, lado }) => {
  const { f, fps } = useVoz();
  if (f < desde || f >= hasta) return null;
  const sp = spring({ frame: f - desde, fps, config: { damping: 10, mass: 0.7 } });
  const sale = 1 - rampa(f, hasta - 14, hasta);
  const dir = lado === "izq" ? -1 : 1;
  return (
    <div style={{ position: "absolute", [lado === "izq" ? "left" : "right"]: 44, top: 300, zIndex: 7, opacity: Math.min(1, sp * 1.6) * sale, transform: `translateX(${((1 - sp) * 340 * dir).toFixed(1)}px) rotate(${((1 - sp) * 6 * dir).toFixed(2)}deg)` }}>
      <div style={{ background: "rgba(4,10,18,0.92)", border: `5px solid ${color}`, borderRadius: 18, padding: "14px 26px 16px", boxShadow: `0 0 36px ${color}66`, textAlign: lado === "izq" ? "left" : "right" }}>
        <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 58, color, lineHeight: 1, letterSpacing: 1 }}>{nombre}</div>
        <div style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 36, color: "#fff", lineHeight: 1.15, marginTop: 6 }}>{rol}</div>
      </div>
      <div style={{ width: 0, height: 0, marginLeft: lado === "izq" ? 70 : "auto", marginRight: lado === "der" ? 70 : 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `26px solid ${color}` }} />
    </div>
  );
};

// mano suelta para interacciones físicas (tapar boca, agarrar, empujar)
const Mano: React.FC<{ x: number; y: number; rot?: number; esc?: number }> = ({ x, y, rot = 0, esc = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 74, height: 74, zIndex: 5, transform: `rotate(${rot}deg) scale(${esc})` }}>
    <div style={{ position: "absolute", inset: 8, borderRadius: 999, background: `radial-gradient(circle at 38% 30%, ${PIEL_CLARA}, ${PIEL_CLARA_OSC} 78%)`, border: `4px solid ${TRAZO}` }} />
    {[0,1,2,3].map(i => (
      <div key={i} style={{ position: "absolute", left: 10 + i * 15, top: -8, width: 12, height: 34, background: PIEL_CLARA, border: `3px solid ${TRAZO}`, borderRadius: 6, transform: `rotate(${-18 + i * 12}deg)`, transformOrigin: "bottom center" }} />
    ))}
  </div>
);

// líneas de acción / impacto
const Impacto: React.FC<{ x: number; y: number; desde: number; color?: string; tam?: number }> = ({ x, y, desde, color = AMBAR, tam = 150 }) => {
  const { f } = useVoz();
  const p = pulso(f, desde, desde + 34);
  if (p <= 0) return null;
  return (
    <svg style={{ position: "absolute", left: x, top: y, zIndex: 5, opacity: p }} width={tam} height={tam} viewBox="0 0 150 150">
      {Array.from({length: 8}, (_, i) => { const a = i * Math.PI / 4; const r1 = 34, r2 = 34 + 38 * p; return <line key={i} x1={75 + Math.cos(a)*r1} y1={75 + Math.sin(a)*r1} x2={75 + Math.cos(a)*r2} y2={75 + Math.sin(a)*r2} stroke={color} strokeWidth={9} strokeLinecap="round" />; })}
    </svg>
  );
};

const Ojo: React.FC<{ x: number; y: number; espejo?: boolean; ceja?: number }> = ({ x, y, espejo = false, ceja }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 34, height: 40 }}>
    <div style={{ position: "absolute", left: -2, top: -16, width: 38, height: 9, background: "#2A1A0C", borderRadius: 5, transform: `rotate(${(ceja ?? (espejo ? -8 : 8)).toFixed(1)}deg)` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#fff", border: `3px solid ${TRAZO}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 8, top: 8, width: 18, height: 24, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, ${IRIS_CLARO}, ${IRIS} 75%)` }}>
        <div style={{ position: "absolute", left: 5, top: 7, width: 8, height: 10, borderRadius: "50%", background: "#0A0602" }} />
        <div style={{ position: "absolute", left: 2, top: 2, width: 6, height: 6, borderRadius: 999, background: "#fff", opacity: 0.95 }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: -3, top: 2, width: 40, height: 6, background: "#111", borderRadius: 3, transform: `rotate(${espejo ? -6 : 6}deg)` }} />
    <div style={{ position: "absolute", left: espejo ? -12 : 30, top: 8, width: 16, height: 4, background: "#111", borderRadius: 2, transform: `rotate(${espejo ? 20 : -20}deg)` }} />
  </div>
);

const OjosKohl: React.FC<{ x1: number; y: number; dx?: number; ceja?: number }> = ({ x1, y, dx = 40, ceja }) => (
  <>
    <Ojo x={x1} y={y} ceja={ceja} />
    <Ojo x={x1 + dx} y={y} espejo ceja={ceja !== undefined ? -ceja : undefined} />
  </>
);

const Boca: React.FC<{ x: number; y: number; w?: number; seria?: boolean }> = ({ x, y, w = 54, seria = false }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, height: seria ? 6 : 20,
      borderBottom: `${seria ? 5 : 6}px solid #5A3016`, borderRadius: seria ? 3 : "0 0 60px 60px",
      background: "transparent",
    }}
  />
);

// ---------- lupa (divs, estilo casa) ----------
const LupaCasa: React.FC = () => (
  <div style={{ position: "relative", width: 68, height: 122 }}>
    <div style={{ position: "absolute", left: 28, top: 66, width: 12, height: 56, background: "linear-gradient(90deg, #8A5A2A, #6B4423)", borderRadius: 6, border: `2.5px solid ${TRAZO}` }} />
    <div style={{ position: "absolute", left: 31, top: 70, width: 2, height: 48, background: "rgba(255,255,255,0.25)" }} />
    <div style={{ position: "absolute", left: 2, top: 2, width: 64, height: 64, borderRadius: 999, background: "rgba(180,220,255,0.28)", border: "7px solid #2A2A2E", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 9, top: 9, width: 46, height: 46, borderRadius: 999, border: "2px solid rgba(255,255,255,0.4)" }} />
      <div style={{ position: "absolute", left: 11, top: 28, width: 28, height: 6, background: "#fff", opacity: 0.75, borderRadius: 3, transform: "rotate(-45deg)" }} />
      <div style={{ position: "absolute", left: 36, top: 13, width: 8, height: 8, borderRadius: 999, background: "#fff", opacity: 0.5 }} />
    </div>
  </div>
);

// ---------- carpeta con informe y sello (divs, estilo casa) ----------
const CarpetaCasa: React.FC = () => (
  <div style={{ position: "relative", width: 96, height: 130, transform: "rotate(-6deg)" }}>
    <div style={{ position: "absolute", left: 16, top: 0, width: 64, height: 42, background: "#fff", border: `2px solid ${TRAZO}`, borderRadius: 3 }}>
      <div style={{ position: "absolute", left: 7, top: 7, width: 50, height: 4, background: "#5A4632", borderRadius: 2 }} />
      <div style={{ position: "absolute", left: 7, top: 16, width: 50, height: 4, background: "#5A4632", borderRadius: 2, opacity: 0.6 }} />
      <div style={{ position: "absolute", left: 7, top: 25, width: 34, height: 4, background: "#5A4632", borderRadius: 2, opacity: 0.6 }} />
    </div>
    <div style={{ position: "absolute", left: 4, top: 30, width: 88, height: 96, background: "#C9A86A", border: `3px solid ${TRAZO}`, borderRadius: 6 }}>
      <div style={{ position: "absolute", left: 10, top: 14, width: 56, height: 6, background: "#5A4632", borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 10, top: 30, width: 56, height: 6, background: "#5A4632", borderRadius: 3, opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 10, top: 46, width: 38, height: 6, background: "#5A4632", borderRadius: 3, opacity: 0.7 }} />
      <div style={{ position: "absolute", left: 52, top: 62, width: 28, height: 28, borderRadius: 999, background: AZUL, border: `2px solid ${TRAZO}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", left: 3, top: 3, width: 18, height: 18, borderRadius: 999, border: "1.5px dashed rgba(255,255,255,0.8)" }} />
        <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 15, color: "#fff", lineHeight: 1 }}>✓</div>
      </div>
    </div>
  </div>
);

// ---------- cabeza de la casa (círculo + pelo + cara) ----------
// La misma construcción de Elvis/Michael/Tupac: círculo 140×140 con
// degradado radial + sombra diagonal + brillo en la frente + sombra de
// mentón; el pelo es masa trasera + gorra frontal con brillo. Cada
// personaje cambia solo el pelo y la expresión.
const CabezaCasa: React.FC<{ peloAtras: React.ReactNode; peloFrente: React.ReactNode; expresion: React.ReactNode; inclinacion?: number; piel?: string; pielOsc?: string }> = ({ peloAtras, peloFrente, expresion, inclinacion = 0, piel = PIEL_CLARA, pielOsc = PIEL_CLARA_OSC }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 230, height: 230, transform: `rotate(${inclinacion}deg)`, transformOrigin: "115px 130px" }}>
    {peloAtras}
    <div style={{ position: "absolute", left: 45, top: 58, width: 140, height: 140, borderRadius: 999, background: `radial-gradient(circle at 38% 30%, ${piel}, ${pielOsc} 78%)`, border: `3px solid ${TRAZO}` }} />
    <div style={{ position: "absolute", left: 45, top: 58, width: 140, height: 140, borderRadius: 999, background: `linear-gradient(105deg, transparent 55%, ${pielOsc}55 100%)` }} />
    <div style={{ position: "absolute", left: 64, top: 84, width: 44, height: 18, background: "#fff", opacity: 0.35, borderRadius: "50%", transform: "rotate(-18deg)" }} />
    <div style={{ position: "absolute", left: 100, top: 178, width: 30, height: 14, background: "rgba(0,0,0,0.22)", borderRadius: "50%" }} />
    {peloFrente}
    {expresion}
  </div>
);

// ---------- nariz de la casa ----------
const NarizCasa: React.FC<{ piel?: string }> = ({ piel = PIEL_CLARA }) => (
  <>
    <div style={{ position: "absolute", left: 104, top: 156, width: 22, height: 16, borderRadius: "50% 50% 40% 40%", background: piel, border: `2px solid ${TRAZO}` }} />
    <div style={{ position: "absolute", left: 108, top: 168, width: 5, height: 4, borderRadius: 999, background: "#5A3016" }} />
    <div style={{ position: "absolute", left: 117, top: 168, width: 5, height: 4, borderRadius: 999, background: "#5A3016" }} />
  </>
);

// ---------- DUDA v9 — el que duda, en el estilo artistas-vivos ----------
// Identidad: chaqueta a cuadros + lupa + ceja levantada + escepticismo.
// Sin cuello (cabeza sobre los hombros). Pies derechos, 0°.
const Duda: React.FC<{ escala?: number }> = ({ escala = 1 }) => (
  <div style={{ position: "relative", width: 230 * escala, height: 400 * escala }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 230, height: 400, transform: `scale(${escala})`, transformOrigin: "top left" }}>
      {/* sombra del suelo */}
      <div style={{ position: "absolute", left: 33, top: 388, width: 164, height: 12, borderRadius: "50%", background: "rgba(0,0,0,0.35)" }} />
      {/* piernas */}
      <div style={{ position: "absolute", left: 52, top: 310, width: 126, height: 58, background: "linear-gradient(180deg, #2E3448, #14141C)", border: `3px solid ${TRAZO}`, borderBottom: "none" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, width: 4, height: 58, marginLeft: -2, background: "rgba(0,0,0,0.18)" }} />
      </div>
      {/* zapatos derechos, 0°, paralelos */}
      <div style={{ position: "absolute", left: 44, top: 366, width: 56, height: 16, background: "#2A2A30", borderRadius: "8px 8px 4px 4px", border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 5, background: ORO }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 3, background: "#F2F2F2" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: 366, width: 56, height: 16, background: "#2A2A30", borderRadius: "8px 8px 4px 4px", border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 5, background: ORO }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 3, background: "#F2F2F2" }} />
      </div>
      {/* torso: chaqueta a cuadros */}
      <div style={{ position: "absolute", left: 40, top: 196, width: 150, height: 118, background: "repeating-linear-gradient(0deg, transparent 0 12px, rgba(0,0,0,0.22) 12px 14px), repeating-linear-gradient(90deg, transparent 0 12px, rgba(0,0,0,0.22) 12px 14px), repeating-linear-gradient(90deg, transparent 0 24px, rgba(255,45,45,0.30) 24px 27px), repeating-linear-gradient(0deg, transparent 0 24px, rgba(255,45,45,0.18) 24px 26px), linear-gradient(180deg, #5A6B84, #46586E 100%)", borderRadius: "30px 30px 12px 12px", border: `3px solid ${TRAZO}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 55, top: 0, width: 40, height: 60, background: "#F8F5F0", clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
        <div style={{ position: "absolute", left: 70, top: 64, width: 10, height: 10, borderRadius: 999, background: "#fff", border: `2px solid ${ORO}`, boxShadow: `0 0 6px ${ORO}` }} />
        <div style={{ position: "absolute", left: 70, top: 80, width: 10, height: 10, borderRadius: 999, background: "#fff", border: `2px solid ${ORO}`, boxShadow: `0 0 6px ${ORO}` }} />
        <div style={{ position: "absolute", left: 70, top: 94, width: 10, height: 10, borderRadius: 999, background: "#fff", border: `2px solid ${ORO}`, boxShadow: `0 0 6px ${ORO}` }} />
        <div style={{ position: "absolute", left: 100, top: 52, width: 30, height: 22, background: "#5A6B84", border: `2px solid ${TRAZO}`, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 105, top: 48, width: 20, height: 8, background: "#F8F5F0", border: `1px solid ${TRAZO}`, borderRadius: 2 }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 14, background: ORO, borderTop: `3px solid ${TRAZO}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, transparent 60%, rgba(0,0,0,0.18) 100%)" }} />
      </div>
      {/* cabeza: pelo corto oscuro con raya al lado, ceja levantada, escepticismo */}
      <CabezaCasa
        inclinacion={3}
        peloAtras={<></>}
        peloFrente={
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
            <defs>
              <radialGradient id="gradPeloDuda" cx="40%" cy="25%" r="75%">
                <stop offset="0%" stopColor="#3A3A44" />
                <stop offset="75%" stopColor="#111" />
              </radialGradient>
            </defs>
            {/* tupé: UNA sola silueta orgánica (no cúpula + bloques): onda alta al frente, línea de nacimiento ondulada con mechones de distinto largo */}
            <path
              d="M 46 92 L 42 62 Q 40 32 66 18 Q 92 4 122 8 Q 150 -2 168 12 Q 186 24 188 52 Q 190 76 186 90 Q 182 96 172 84 Q 164 94 152 82 Q 142 92 130 80 Q 118 90 106 80 Q 94 90 82 81 Q 70 90 58 82 Q 50 88 46 92 Z"
              fill="url(#gradPeloDuda)" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round"
            />
            {/* patillas unidas a la masa (no barras flotando) */}
            <path d="M 45 92 L 59 92 L 57 150 Q 51 156 46 150 Z" fill="url(#gradPeloDuda)" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M 171 92 L 185 92 L 184 150 Q 179 156 173 150 Z" fill="url(#gradPeloDuda)" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
            {/* mechones siguiendo el barrido hacia atrás */}
            <path d="M 72 80 Q 88 46 122 24" fill="none" stroke="#55555F" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <path d="M 96 78 Q 108 44 138 20" fill="none" stroke="#55555F" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <path d="M 122 76 Q 132 42 158 18" fill="none" stroke="#55555F" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <path d="M 146 74 Q 154 44 170 26" fill="none" stroke="#55555F" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <path d="M 58 70 Q 64 42 86 22" fill="none" stroke="#55555F" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <path d="M 84 80 Q 98 48 128 26" fill="none" stroke="#0A0A0A" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
            <path d="M 134 76 Q 144 46 164 24" fill="none" stroke="#0A0A0A" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
            {/* brillo en la cresta del tupé */}
            <ellipse cx={108} cy={26} rx={36} ry={10} fill="#fff" opacity={0.25} transform="rotate(-14 108 26)" />
            {/* rizo de la onda frontal */}
            <path d="M 158 16 Q 172 8 180 20" fill="none" stroke="#55555F" strokeWidth={3} strokeLinecap="round" />
          </svg>
        }
        expresion={
          <>
            <Ojo x={78} y={118} ceja={-24} />
            <Ojo x={122} y={118} espejo ceja={-14} />
            <NarizCasa />
            <div style={{ position: "absolute", left: 88, top: 178, width: 54, height: 20, transform: "rotate(-3deg)" }}>
              <Boca x={0} y={0} w={54} seria />
            </div>
          </>
        }
      />
      {/* brazo izquierdo (lupa): barra hacia fuera */}
      <div style={{ position: "absolute", left: 10, top: 200, width: 38, height: 22, background: "linear-gradient(180deg, #5A6B84, #46586E)", borderRadius: 11, border: `3px solid ${TRAZO}`, transform: "rotate(-8deg)", transformOrigin: "left center" }} />
      {/* lupa, a la altura de la cara */}
      <div style={{ position: "absolute", left: -16, top: 94 }}>
        <LupaCasa />
      </div>
      {/* mano izquierda (agarra el mango) */}
      <div style={{ position: "absolute", left: 3, top: 188, width: 30, height: 30, borderRadius: 999, background: `radial-gradient(circle at 38% 30%, ${PIEL_CLARA}, ${PIEL_CLARA_OSC} 78%)`, border: `3px solid ${TRAZO}` }} />
      {/* puño izquierdo */}
      <div style={{ position: "absolute", left: 6, top: 192, width: 12, height: 20, background: "#F8F5F0", border: `2px solid ${TRAZO}`, borderRadius: 3, transform: "rotate(-8deg)" }} />
      {/* brazo derecho (señala): barra hacia arriba-derecha */}
      <div style={{ position: "absolute", left: 168, top: 198, width: 80, height: 22, background: "linear-gradient(180deg, #5A6B84, #46586E)", borderRadius: 11, border: `3px solid ${TRAZO}`, transform: "rotate(-32deg)", transformOrigin: "left center" }} />
      {/* mano derecha (señala, dedo hacia arriba-derecha) */}
      <div style={{ position: "absolute", left: 228, top: 148, width: 24, height: 24, borderRadius: 999, background: `radial-gradient(circle at 38% 30%, ${PIEL_CLARA}, ${PIEL_CLARA_OSC} 78%)`, border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 12, top: -11, width: 8, height: 17, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 4, transform: "rotate(45deg)", transformOrigin: "bottom center" }} />
      </div>
      {/* puño derecho */}
      <div style={{ position: "absolute", left: 210, top: 158, width: 14, height: 22, background: "#F8F5F0", border: `2px solid ${TRAZO}`, borderRadius: 3, transform: "rotate(-32deg)" }} />
    </div>
  </div>
);

// ---------- OFICIAL v9 — la voz oficial, en el estilo artistas-vivos ----------
// Identidad: traje azul + corbata roja + gafas + carpeta con sello.
// Sin cuello (cabeza sobre los hombros). Pies derechos, 0°.
const Oficial: React.FC<{ escala?: number }> = ({ escala = 1 }) => (
  <div style={{ position: "relative", width: 230 * escala, height: 400 * escala }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 230, height: 400, transform: `scale(${escala})`, transformOrigin: "top left" }}>
      {/* sombra del suelo */}
      <div style={{ position: "absolute", left: 33, top: 388, width: 164, height: 12, borderRadius: "50%", background: "rgba(0,0,0,0.35)" }} />
      {/* piernas */}
      <div style={{ position: "absolute", left: 54, top: 310, width: 122, height: 52, background: "linear-gradient(180deg, #14213D, #0A0F1A)", border: `3px solid ${TRAZO}`, borderBottom: "none" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, width: 4, height: 52, marginLeft: -2, background: "rgba(255,255,255,0.12)" }} />
      </div>
      {/* zapatos derechos, 0°, paralelos */}
      <div style={{ position: "absolute", left: 40, top: 366, width: 56, height: 14, background: "#181818", borderRadius: "8px 8px 4px 4px", border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 4, background: ORO }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 3, background: "#F2F2F2" }} />
      </div>
      <div style={{ position: "absolute", left: 134, top: 366, width: 56, height: 14, background: "#181818", borderRadius: "8px 8px 4px 4px", border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 4, background: ORO }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 3, background: "#F2F2F2" }} />
      </div>
      {/* torso: traje azul */}
      <div style={{ position: "absolute", left: 38, top: 196, width: 154, height: 118, background: "linear-gradient(180deg, #2E7AEA, #14213D 100%)", borderRadius: "28px 28px 12px 12px", border: `3px solid ${TRAZO}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 57, top: 0, width: 40, height: 60, background: "#F8F5F0", clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
        {/* corbata roja: nudo + cuerpo con borde */}
        <div style={{ position: "absolute", left: 69, top: 4, width: 16, height: 12, background: ROJO, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 66, top: 16, width: 22, height: 62, background: TRAZO, clipPath: "polygon(20% 0, 80% 0, 100% 85%, 50% 100%, 0 85%)" }} />
        <div style={{ position: "absolute", left: 68, top: 18, width: 18, height: 58, background: ROJO, clipPath: "polygon(20% 0, 80% 0, 100% 85%, 50% 100%, 0 85%)" }} />
        <div style={{ position: "absolute", left: 75, top: 22, width: 2, height: 50, background: "rgba(255,255,255,0.3)" }} />
        <div style={{ position: "absolute", left: 70, top: 80, width: 10, height: 10, borderRadius: 999, background: "#fff", border: `2px solid ${ORO}`, boxShadow: `0 0 6px ${ORO}` }} />
        <div style={{ position: "absolute", left: 70, top: 94, width: 10, height: 10, borderRadius: 999, background: "#fff", border: `2px solid ${ORO}`, boxShadow: `0 0 6px ${ORO}` }} />
        <div style={{ position: "absolute", left: 106, top: 52, width: 30, height: 22, background: "#0E1A2E", border: `2px solid ${TRAZO}`, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 111, top: 48, width: 20, height: 8, background: "#F8F5F0", border: `1px solid ${TRAZO}`, borderRadius: 2 }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 14, background: ORO, borderTop: `3px solid ${TRAZO}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, transparent 60%, rgba(0,0,0,0.18) 100%)" }} />
      </div>
      {/* cabeza: pelo canoso peinado hacia atrás con raya, gafas, calma */}
      <CabezaCasa
        inclinacion={-3}
        peloAtras={<></>}
        peloFrente={
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
            <defs>
              <radialGradient id="gradPeloOficial" cx="40%" cy="25%" r="75%">
                <stop offset="0%" stopColor="#4A3A28" />
                <stop offset="75%" stopColor="#241708" />
              </radialGradient>
            </defs>
            {/* pelo peinado hacia atrás: UNA sola silueta baja y pulida, línea de nacimiento ondulada con sienes marcadas */}
            <path
              d="M 48 92 L 44 58 Q 42 30 70 18 Q 95 8 118 10 Q 148 8 168 20 Q 186 32 188 58 Q 189 78 184 90 Q 178 96 168 86 Q 158 94 146 84 Q 134 92 122 84 Q 110 92 98 84 Q 86 92 74 85 Q 62 94 54 86 Q 50 90 48 92 Z"
              fill="url(#gradPeloOficial)" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round"
            />
            {/* patillas cortas y pulidas, unidas a la masa */}
            <path d="M 47 90 L 59 90 L 58 128 Q 53 133 48 128 Z" fill="url(#gradPeloOficial)" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M 171 90 L 183 90 L 182 128 Q 177 133 172 128 Z" fill="url(#gradPeloOficial)" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
            {/* raya lateral */}
            <path d="M 128 82 Q 134 60 142 40" fill="none" stroke="#E8C49A" strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
            {/* mechones peinados hacia atrás */}
            <path d="M 70 84 Q 80 50 100 22" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            <path d="M 92 82 Q 100 48 118 20" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            <path d="M 114 82 Q 120 46 134 18" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            <path d="M 136 80 Q 142 46 154 20" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            <path d="M 156 78 Q 160 48 168 26" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            <path d="M 56 80 Q 62 52 78 26" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
            {/* canas */}
            <path d="M 104 82 Q 112 48 126 22" fill="none" stroke="#C8C8C8" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
            <path d="M 146 80 Q 152 48 162 24" fill="none" stroke="#C8C8C8" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
            {/* brillo suave */}
            <ellipse cx={112} cy={26} rx={32} ry={8} fill="#fff" opacity={0.2} transform="rotate(-10 112 26)" />
          </svg>
        }
        expresion={
          <>
            <OjosKohl x1={78} y={118} dx={44} />
            {/* gafas: aros sobre los ojos, puente y patillas */}
            <div style={{ position: "absolute", left: 73, top: 116, width: 44, height: 44, borderRadius: 999, border: "4px solid #111" }} />
            <div style={{ position: "absolute", left: 117, top: 116, width: 44, height: 44, borderRadius: 999, border: "4px solid #111" }} />
            <div style={{ position: "absolute", left: 115, top: 132, width: 12, height: 5, background: "#111", borderRadius: 3 }} />
            <div style={{ position: "absolute", left: 56, top: 130, width: 18, height: 4, background: "#111", borderRadius: 2, transform: "rotate(-12deg)" }} />
            <div style={{ position: "absolute", left: 156, top: 130, width: 18, height: 4, background: "#111", borderRadius: 2, transform: "rotate(12deg)" }} />
            <div style={{ position: "absolute", left: 78, top: 120, width: 26, height: 26, borderRadius: "50%", borderTop: "3px solid rgba(255,255,255,0.5)", transform: "rotate(-20deg)" }} />
            <div style={{ position: "absolute", left: 122, top: 120, width: 26, height: 26, borderRadius: "50%", borderTop: "3px solid rgba(255,255,255,0.5)", transform: "rotate(-20deg)" }} />
            <NarizCasa />
            <Boca x={88} y={178} w={54} />
          </>
        }
      />
      {/* brazo izquierdo (carpeta): barra vertical junto al cuerpo */}
      <div style={{ position: "absolute", left: 38, top: 200, width: 22, height: 55, background: "linear-gradient(180deg, #2E7AEA, #14213D)", borderRadius: 11, border: `3px solid ${TRAZO}`, transform: "rotate(6deg)" }} />
      {/* carpeta, a la altura de la cintura */}
      <div style={{ position: "absolute", left: 26, top: 250 }}>
        <CarpetaCasa />
      </div>
      {/* dedos sobre el borde de la carpeta */}
      <div style={{ position: "absolute", left: 38, top: 246, width: 8, height: 16, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 47, top: 244, width: 8, height: 18, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 56, top: 244, width: 8, height: 18, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 65, top: 246, width: 8, height: 16, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
      {/* puño izquierdo */}
      <div style={{ position: "absolute", left: 36, top: 236, width: 14, height: 18, background: "#F8F5F0", border: `2px solid ${TRAZO}`, borderRadius: 3, transform: "rotate(6deg)" }} />
      {/* brazo derecho (palma abierta): barra hacia arriba-derecha */}
      <div style={{ position: "absolute", left: 168, top: 198, width: 66, height: 22, background: "linear-gradient(180deg, #2E7AEA, #14213D)", borderRadius: 11, border: `3px solid ${TRAZO}`, transform: "rotate(-38deg)", transformOrigin: "left center" }} />
      {/* mano derecha (palma abierta, dedos en abanico) */}
      <div style={{ position: "absolute", left: 208, top: 138, width: 34, height: 34, borderRadius: 999, background: `radial-gradient(circle at 38% 30%, ${PIEL_CLARA}, ${PIEL_CLARA_OSC} 78%)`, border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, top: -14, width: 8, height: 22, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 4, transform: "rotate(-22deg)", transformOrigin: "bottom center" }} />
        <div style={{ position: "absolute", left: 8, top: -16, width: 8, height: 24, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 4, transform: "rotate(-8deg)", transformOrigin: "bottom center" }} />
        <div style={{ position: "absolute", left: 16, top: -16, width: 8, height: 24, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 4, transform: "rotate(6deg)", transformOrigin: "bottom center" }} />
        <div style={{ position: "absolute", left: 24, top: -14, width: 8, height: 22, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 4, transform: "rotate(20deg)", transformOrigin: "bottom center" }} />
        <div style={{ position: "absolute", left: 28, top: 8, width: 10, height: 16, background: PIEL_CLARA, border: `2px solid ${TRAZO}`, borderRadius: 5, transform: "rotate(35deg)" }} />
      </div>
      {/* puño derecho */}
      <div style={{ position: "absolute", left: 204, top: 156, width: 14, height: 20, background: "#F8F5F0", border: `2px solid ${TRAZO}`, borderRadius: 3, transform: "rotate(-38deg)" }} />
    </div>
  </div>
);

// ---------- ELENCO DE APOYO (personajes nuevos por escena) ----------
// Misma construcción artistas-vivos v10: chiquitos, sin cuello, pies
// derechos paralelos, cabello real, trazo #241708. Cada uno con diseño,
// ropa y accesorio propios; interactúan, no adornan.
const BrazoApoyo: React.FC<{ lado: "izq" | "der"; ang: number; color: string; piel: string; pielOsc: string; dedo?: boolean }> = ({ lado, ang, color, piel, pielOsc, dedo = false }) => (
  <div style={{ position: "absolute", left: lado === "der" ? 166 : -22, top: 202, width: 88, height: 24, transform: `rotate(${lado === "der" ? ang : -ang}deg)`, transformOrigin: lado === "der" ? "8px 12px" : "80px 12px", zIndex: 3 }}>
    <div style={{ position: "absolute", left: lado === "der" ? 0 : 14, top: 1, width: 74, height: 22, background: color, borderRadius: 11, border: `3px solid ${TRAZO}` }} />
    <div style={{ position: "absolute", left: lado === "der" ? 66 : -4, top: -3, width: 30, height: 30, borderRadius: 999, background: `radial-gradient(circle at 38% 30%, ${piel}, ${pielOsc} 78%)`, border: `3px solid ${TRAZO}` }}>
      {dedo && <div style={{ position: "absolute", left: lado === "der" ? 16 : 2, top: -13, width: 8, height: 18, background: piel, border: `2px solid ${TRAZO}`, borderRadius: 4, transform: `rotate(${lado === "der" ? 38 : -38}deg)`, transformOrigin: "bottom center" }} />}
    </div>
  </div>
);

const ExpresionApoyo: React.FC<{ tipo: "miedo" | "serio" | "sonrisa" | "sorpresa" | "molesta"; piel: string; gafas?: boolean }> = ({ tipo, piel, gafas = false }) => (
  <>
    <OjosKohl x1={78} y={118} dx={44} ceja={tipo === "miedo" || tipo === "sorpresa" ? -32 : tipo === "molesta" ? 26 : undefined} />
    {gafas && (
      <>
        <div style={{ position: "absolute", left: 73, top: 116, width: 44, height: 44, borderRadius: 999, border: "4px solid #111" }} />
        <div style={{ position: "absolute", left: 117, top: 116, width: 44, height: 44, borderRadius: 999, border: "4px solid #111" }} />
        <div style={{ position: "absolute", left: 115, top: 132, width: 12, height: 5, background: "#111", borderRadius: 3 }} />
      </>
    )}
    <NarizCasa piel={piel} />
    {tipo === "miedo" || tipo === "sorpresa" ? (
      <div style={{ position: "absolute", left: 100, top: 176, width: 30, height: 36, borderRadius: "50%", background: "#4A1F10", border: `3px solid ${TRAZO}` }} />
    ) : tipo === "sonrisa" ? (
      <Boca x={88} y={178} w={54} />
    ) : (
      <Boca x={88} y={184} w={54} seria />
    )}
    {(tipo === "miedo" || tipo === "sorpresa") && (
      <>
        <div style={{ position: "absolute", left: 52, top: 150, width: 26, height: 14, borderRadius: "50%", background: "rgba(255,120,120,0.45)" }} />
        <div style={{ position: "absolute", left: 152, top: 150, width: 26, height: 14, borderRadius: "50%", background: "rgba(255,120,120,0.45)" }} />
      </>
    )}
  </>
);

// pelos de la casa para el elenco: una silueta orgánica + mechones
const PeloGorra: React.FC<{ color: string; visera?: string; atras?: boolean }> = ({ color, visera = "#14141C", atras = false }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <path d="M 48 96 L 44 60 Q 46 26 84 14 Q 118 4 152 14 Q 186 26 188 60 L 184 96 Q 176 102 166 90 Q 154 100 140 88 Q 126 98 112 88 Q 98 98 84 88 Q 70 98 58 88 Q 52 94 48 96 Z" fill="#1C1410" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 70 84 Q 82 50 104 24 M 104 82 Q 112 48 128 22 M 140 82 Q 146 50 158 28" fill="none" stroke="#4A3423" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
    <path d="M 42 66 Q 44 22 92 10 Q 140 -2 176 16 Q 196 28 194 66 L 42 66 Z" fill={color} stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 118 8 Q 122 34 120 64 M 78 16 Q 88 38 90 64 M 156 16 Q 148 38 148 64" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
    <ellipse cx={100} cy={26} rx={34} ry={9} fill="#fff" opacity={0.22} transform="rotate(-12 100 26)" />
    {atras ? (
      <path d="M 40 66 L 6 78 Q 2 92 18 94 L 44 86 Z" fill={visera} stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    ) : (
      <path d="M 186 62 L 228 74 Q 234 88 218 92 L 184 84 Z" fill={visera} stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    )}
    <circle cx={118} cy={10} r={8} fill={visera} stroke={TRAZO} strokeWidth={2.5} />
  </svg>
);

const PeloRizadoLargo: React.FC<{ color: string; claro: string }> = ({ color, claro }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <path d="M 34 210 Q 22 120 38 66 Q 50 16 116 10 Q 182 16 194 66 Q 210 120 198 210 Q 186 222 174 206 Q 188 140 182 96 Q 176 104 164 90 Q 150 102 136 88 Q 122 100 108 88 Q 94 100 80 88 Q 66 102 54 90 Q 46 104 50 140 Q 56 182 58 206 Q 46 222 34 210 Z" fill={color} stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    {[[66,44],[100,30],[136,30],[168,46],[48,92],[184,92],[44,140],[188,140],[52,182],[180,182]].map(([cx,cy],i) => (
      <circle key={i} cx={cx} cy={cy} r={17} fill={color} stroke={TRAZO} strokeWidth={2.5} />
    ))}
    {[[76,52],[116,40],[154,54],[58,110],[174,110]].map(([cx,cy],i) => (
      <path key={i} d={`M ${cx-12} ${cy} Q ${cx} ${cy-14} ${cx+12} ${cy}`} fill="none" stroke={claro} strokeWidth={3} strokeLinecap="round" opacity={0.85} />
    ))}
    <ellipse cx={104} cy={30} rx={34} ry={10} fill="#fff" opacity={0.2} transform="rotate(-12 104 30)" />
  </svg>
);

const PeloMono: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <circle cx={116} cy={16} r={27} fill="#2A1A0C" stroke={TRAZO} strokeWidth={3} />
    <path d="M 96 6 Q 116 -6 136 6 M 92 20 Q 116 8 140 20" fill="none" stroke="#5A4030" strokeWidth={3} strokeLinecap="round" />
    <path d="M 48 94 L 44 58 Q 44 26 82 16 Q 116 8 150 16 Q 186 26 188 58 L 184 94 Q 176 100 166 88 Q 152 98 138 86 Q 124 96 110 86 Q 96 96 82 86 Q 68 98 56 88 Q 50 92 48 94 Z" fill="#2A1A0C" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 72 82 Q 86 48 108 26 M 108 80 Q 116 46 130 24 M 142 80 Q 150 50 162 30" fill="none" stroke="#5A4030" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
    <path d="M 47 92 L 59 92 L 58 140 Q 53 146 48 140 Z M 171 92 L 183 92 L 182 140 Q 177 146 172 140 Z" fill="#2A1A0C" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
    <ellipse cx={104} cy={28} rx={32} ry={9} fill="#fff" opacity={0.22} transform="rotate(-12 104 28)" />
  </svg>
);

const PeloDespeinado: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <path d="M 48 96 L 40 58 L 58 66 L 52 30 L 76 48 L 80 14 L 102 40 L 116 8 L 130 38 L 154 12 L 158 44 L 184 26 L 178 60 L 194 52 L 186 94 Q 176 100 164 88 Q 150 100 136 86 Q 122 98 108 86 Q 94 98 80 86 Q 66 100 56 88 Q 50 94 48 96 Z" fill="#3A2412" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 74 80 Q 84 52 100 34 M 112 78 Q 118 50 128 32 M 146 78 Q 152 52 162 38" fill="none" stroke="#7A5230" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
    <path d="M 47 92 L 59 92 L 58 138 Q 53 144 48 138 Z M 171 92 L 183 92 L 182 138 Q 177 144 172 138 Z" fill="#3A2412" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

const PeloPeinado: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <defs>
      <radialGradient id="gradPeloPres" cx="40%" cy="25%" r="75%">
        <stop offset="0%" stopColor="#3A3A44" />
        <stop offset="75%" stopColor="#0E0E14" />
      </radialGradient>
    </defs>
    <path d="M 46 94 L 42 58 Q 42 26 78 14 Q 112 4 146 12 Q 184 22 188 56 L 185 92 Q 178 98 168 86 Q 154 96 140 84 Q 126 94 112 84 Q 98 94 84 84 Q 70 96 58 86 Q 50 90 46 94 Z" fill="url(#gradPeloPres)" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 68 82 Q 82 46 108 22 M 102 80 Q 112 44 132 20 M 136 80 Q 144 48 160 26" fill="none" stroke="#5A5A68" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
    <path d="M 47 92 L 59 92 L 58 140 Q 53 146 48 140 Z M 171 92 L 183 92 L 182 140 Q 177 146 172 140 Z" fill="url(#gradPeloPres)" stroke={TRAZO} strokeWidth={2.5} strokeLinejoin="round" />
    <ellipse cx={106} cy={26} rx={34} ry={9} fill="#fff" opacity={0.28} transform="rotate(-12 106 26)" />
  </svg>
);

const PeloLargoLiso: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <path d="M 38 214 Q 30 110 46 60 Q 60 14 116 12 Q 172 14 186 60 Q 202 110 194 214 Q 182 224 172 208 L 178 100 Q 168 108 156 92 Q 142 104 128 90 Q 114 102 100 90 Q 86 104 74 92 Q 62 108 54 100 L 60 208 Q 50 224 38 214 Z" fill="#14100E" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 62 90 Q 56 150 60 200 M 170 90 Q 176 150 172 200 M 84 78 Q 100 44 124 26" fill="none" stroke="#4A4038" strokeWidth={2.5} strokeLinecap="round" opacity={0.85} />
    <ellipse cx={104} cy={30} rx={32} ry={9} fill="#fff" opacity={0.2} transform="rotate(-12 104 30)" />
  </svg>
);

const BarbaCalvo: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={230} height={230} viewBox="0 0 230 230">
    <path d="M 52 150 Q 50 206 84 222 Q 116 234 148 222 Q 182 206 180 150 Q 168 176 150 184 Q 140 172 116 172 Q 92 172 82 184 Q 64 176 52 150 Z" fill="#241708" stroke={TRAZO} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 76 196 Q 96 212 116 212 M 96 206 Q 116 218 140 206" fill="none" stroke="#5A4632" strokeWidth={2.5} strokeLinecap="round" opacity={0.8} />
    <ellipse cx={96} cy={84} rx={30} ry={12} fill="#fff" opacity={0.4} transform="rotate(-16 96 84)" />
  </svg>
);
// base del elenco: misma caja 230×400, pies derechos 0°, sin cuello
const Apoyo: React.FC<{
  escala?: number; piel: string; pielOsc: string; pelo: React.ReactNode; peloAtras?: React.ReactNode;
  expresion: React.ReactNode; torsoBg: string; torsoExtra?: React.ReactNode;
  pierna?: string; zapato?: string; vestido?: boolean;
  brazoIzq: number; brazoDer: number; manga: string; dedoDer?: boolean; dedoIzq?: boolean;
  accesorio?: React.ReactNode; inclinacion?: number;
}> = ({ escala = 1, piel, pielOsc, pelo, peloAtras, expresion, torsoBg, torsoExtra, pierna = "#232B3D", zapato = "#1C1C22", vestido = false, brazoIzq, brazoDer, manga, dedoDer = false, dedoIzq = false, accesorio, inclinacion = 0 }) => (
  <div style={{ position: "relative", width: 230 * escala, height: 400 * escala }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 230, height: 400, transform: `scale(${escala})`, transformOrigin: "top left" }}>
      <div style={{ position: "absolute", left: 33, top: 388, width: 164, height: 12, borderRadius: "50%", background: "rgba(0,0,0,0.35)" }} />
      {vestido ? (
        <>
          <div style={{ position: "absolute", left: 66, top: 316, width: 34, height: 54, background: piel, border: `3px solid ${TRAZO}` }} />
          <div style={{ position: "absolute", left: 130, top: 316, width: 34, height: 54, background: piel, border: `3px solid ${TRAZO}` }} />
        </>
      ) : (
        <div style={{ position: "absolute", left: 52, top: 310, width: 126, height: 58, background: `linear-gradient(180deg, ${pierna}, #101018)`, border: `3px solid ${TRAZO}`, borderBottom: "none" }}>
          <div style={{ position: "absolute", left: "50%", top: 0, width: 4, height: 58, marginLeft: -2, background: "rgba(0,0,0,0.22)" }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 44, top: 366, width: 56, height: 16, background: zapato, borderRadius: "8px 8px 4px 4px", border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 3, background: "#F2F2F2" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: 366, width: 56, height: 16, background: zapato, borderRadius: "8px 8px 4px 4px", border: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 3, background: "#F2F2F2" }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 196, width: 150, height: vestido ? 136 : 118, background: torsoBg, borderRadius: vestido ? "30px 30px 46px 46px" : "30px 30px 12px 12px", border: `3px solid ${TRAZO}`, overflow: "hidden" }}>
        {torsoExtra}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg, transparent 60%, rgba(0,0,0,0.18) 100%)" }} />
      </div>
      <BrazoApoyo lado="izq" ang={brazoIzq} color={manga} piel={piel} pielOsc={pielOsc} dedo={dedoIzq} />
      <BrazoApoyo lado="der" ang={brazoDer} color={manga} piel={piel} pielOsc={pielOsc} dedo={dedoDer} />
      <CabezaCasa peloAtras={peloAtras ?? <></>} peloFrente={pelo} expresion={expresion} inclinacion={inclinacion} piel={piel} pielOsc={pielOsc} />
      {accesorio}
    </div>
  </div>
);

const Linterna: React.FC<{ haz: number }> = ({ haz }) => (
  <div style={{ position: "relative", width: 54, height: 44 }}>
    <div style={{ position: "absolute", left: -330, top: -66, width: 340, height: 176, background: "linear-gradient(270deg, rgba(255,233,168,0.5), rgba(255,233,168,0.02))", clipPath: "polygon(100% 42%, 100% 58%, 0 100%, 0 0)", opacity: haz, transform: `rotate(${(1 - haz) * 26}deg)`, transformOrigin: "right center" }} />
    <div style={{ position: "absolute", left: 14, top: 12, width: 40, height: 22, background: "linear-gradient(180deg,#4A5568,#232B3D)", border: `3px solid ${TRAZO}`, borderRadius: 6 }} />
    <div style={{ position: "absolute", left: 2, top: 6, width: 16, height: 34, background: "#FFE9A8", border: `3px solid ${TRAZO}`, borderRadius: 5, boxShadow: "0 0 34px rgba(255,233,168,0.95)" }} />
  </div>
);

const BolsaCompra: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "relative", width: 74, height: 96 }}>
    <div style={{ position: "absolute", left: 16, top: 0, width: 42, height: 30, border: `5px solid ${TRAZO}`, borderBottom: "none", borderRadius: "24px 24px 0 0" }} />
    <div style={{ position: "absolute", left: 2, top: 26, width: 70, height: 68, background: color, border: `3px solid ${TRAZO}`, borderRadius: "6px 6px 14px 14px", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 10, top: 14, width: 50, height: 8, background: "rgba(255,255,255,0.55)", borderRadius: 4 }} />
      <div style={{ position: "absolute", left: 10, top: 32, width: 36, height: 8, background: "rgba(255,255,255,0.4)", borderRadius: 4 }} />
    </div>
    <div style={{ position: "absolute", left: 12, top: 14, width: 18, height: 22, background: "#3E9B4F", border: `2.5px solid ${TRAZO}`, borderRadius: 6, transform: "rotate(-12deg)" }} />
    <div style={{ position: "absolute", right: 10, top: 12, width: 16, height: 24, background: "#E8B93C", border: `2.5px solid ${TRAZO}`, borderRadius: 5, transform: "rotate(10deg)" }} />
  </div>
);

const Celular: React.FC = () => (
  <div style={{ position: "relative", width: 36, height: 64, background: "#14141C", border: `3px solid ${TRAZO}`, borderRadius: 8, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 4, background: "linear-gradient(180deg,#7FD8C8,#1E5A4C)", borderRadius: 5 }} />
    <div style={{ position: "absolute", left: 7, top: 8, width: 9, height: 9, borderRadius: 999, background: ROJO }} />
    <div style={{ position: "absolute", left: 8, bottom: 8, width: 20, height: 5, background: "rgba(255,255,255,0.8)", borderRadius: 3 }} />
  </div>
);

// TESTIGO de la calle: hoodie + gorra, linterna temblando
const Testigo: React.FC<{ escala?: number; haz?: number; brazoDer?: number }> = ({ escala = 1, haz = 1, brazoDer = -18 }) => (
  <Apoyo escala={escala} piel="#B97A4A" pielOsc="#8A5630" inclinacion={-4}
    pelo={<PeloGorra color="#7A1F2B" visera="#4A1220" />}
    expresion={<ExpresionApoyo tipo="miedo" piel="#B97A4A" />}
    torsoBg="linear-gradient(180deg,#8A2A3A,#5E1A28)"
    torsoExtra={<>
      <div style={{ position: "absolute", left: 48, top: 0, width: 54, height: 34, background: "#6E2233", border: `3px solid ${TRAZO}`, borderRadius: "0 0 24px 24px" }} />
      <div style={{ position: "absolute", left: 66, top: 30, width: 6, height: 34, background: "#F2EFE6", borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 80, top: 30, width: 6, height: 34, background: "#F2EFE6", borderRadius: 3 }} />
      <div style={{ position: "absolute", left: 38, bottom: 16, width: 74, height: 40, background: "#6E2233", border: `3px solid ${TRAZO}`, borderRadius: 10 }} />
    </>}
    pierna="#2E3448" zapato="#F2F2F2" manga="#7A2436" brazoIzq={38} brazoDer={brazoDer} dedoDer
    accesorio={<div style={{ position: "absolute", left: 196, top: 196 }}><Linterna haz={haz} /></div>}
  />
);

// GUARDIA de la oficina: uniforme, placa, radio, palma de alto
const Guardia: React.FC<{ escala?: number; brazoDer?: number; expresion?: "serio" | "sorpresa" }> = ({ escala = 1, brazoDer = -72, expresion = "serio" }) => (
  <Apoyo escala={escala} piel="#8A5630" pielOsc="#633C20" inclinacion={2}
    pelo={<PeloGorra color="#1C2C4E" visera="#0E1830" />}
    expresion={<ExpresionApoyo tipo={expresion} piel="#8A5630" />}
    torsoBg="linear-gradient(180deg,#2A4A7A,#16283F)"
    torsoExtra={<>
      <div style={{ position: "absolute", left: 62, top: 0, width: 26, height: 52, background: "#F2EFE6", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
      <div style={{ position: "absolute", left: 96, top: 30, width: 30, height: 34, background: `radial-gradient(circle at 40% 32%, #FFE9A8, ${ORO} 75%)`, border: `3px solid ${TRAZO}`, borderRadius: "8px 8px 14px 14px" }}>
        <div style={{ position: "absolute", left: 8, top: 6, fontFamily: "Figtree", fontWeight: 800, fontSize: 17, color: "#5A4010" }}>★</div>
      </div>
      <div style={{ position: "absolute", left: 14, top: 18, width: 26, height: 40, background: "#14141C", border: `3px solid ${TRAZO}`, borderRadius: 6 }}>
        <div style={{ position: "absolute", left: 8, top: -20, width: 5, height: 22, background: "#14141C", borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 5, top: 8, width: 12, height: 12, borderRadius: 999, background: ROJO }} />
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 20, background: "#101018", borderTop: `3px solid ${TRAZO}` }}>
        <div style={{ position: "absolute", left: 60, top: 2, width: 30, height: 14, background: ORO, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
      </div>
    </>}
    pierna="#16283F" manga="#24405F" brazoIzq={52} brazoDer={brazoDer}
  />
);

// CAMARÓGRAFO del estudio: chaleco, cámara al hombro (se suelta)
const Camarografo: React.FC<{ escala?: number; conCamara?: boolean; expresion?: "serio" | "miedo" }> = ({ escala = 1, conCamara = true, expresion = "serio" }) => (
  <Apoyo escala={escala} piel="#E8B98A" pielOsc="#C98A52" inclinacion={-3}
    pelo={<PeloDespeinado />}
    expresion={<ExpresionApoyo tipo={expresion} piel="#E8B98A" />}
    torsoBg="linear-gradient(180deg,#3E5A3A,#24381F)"
    torsoExtra={<>
      <div style={{ position: "absolute", left: 52, top: 0, width: 46, height: 46, background: "#E8E2D2", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
      {[16, 58].map((y) => (
        <div key={y} style={{ position: "absolute", left: 12, top: y, width: 52, height: 34, background: "#2E4429", border: `3px solid ${TRAZO}`, borderRadius: 6 }} />
      ))}
      {[16, 58].map((y) => (
        <div key={y} style={{ position: "absolute", right: 12, top: y, width: 52, height: 34, background: "#2E4429", border: `3px solid ${TRAZO}`, borderRadius: 6 }} />
      ))}
      <div style={{ position: "absolute", left: 70, top: 8, width: 12, height: 26, background: "#14141C", border: `2px solid ${TRAZO}`, borderRadius: 4 }} />
    </>}
    pierna="#3A3428" manga="#35522F" brazoIzq={conCamara ? -52 : -80} brazoDer={conCamara ? -30 : -96}
    accesorio={conCamara ? (
      <div style={{ position: "absolute", left: 128, top: 128, width: 128, height: 76, background: "linear-gradient(180deg,#2A2A32,#14141C)", border: `4px solid ${TRAZO}`, borderRadius: 12, transform: "rotate(-4deg)" }}>
        <div style={{ position: "absolute", left: -34, top: 14, width: 38, height: 48, background: "#1C1C24", border: `4px solid ${TRAZO}`, borderRadius: 8 }}>
          <div style={{ position: "absolute", left: 4, top: 8, width: 24, height: 30, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #9FD8FF, #12365E 75%)", border: `3px solid ${TRAZO}` }} />
        </div>
        <div style={{ position: "absolute", left: 26, top: -20, width: 64, height: 20, background: "#2A2A32", border: `3px solid ${TRAZO}`, borderRadius: 9 }} />
        <div style={{ position: "absolute", right: 12, top: 10, width: 15, height: 15, borderRadius: 999, background: ROJO, boxShadow: "0 0 16px rgba(255,45,45,0.9)" }} />
        <div style={{ position: "absolute", left: 20, top: 34, width: 52, height: 10, background: "rgba(255,255,255,0.25)", borderRadius: 5 }} />
      </div>
    ) : undefined}
  />
);

// VECINA del callejón: vestido, pelo rizado largo, bolsas de compra
const Vecina: React.FC<{ escala?: number; conBolsas?: boolean; expresion?: "sonrisa" | "miedo" }> = ({ escala = 1, conBolsas = true, expresion = "sonrisa" }) => (
  <Apoyo escala={escala} piel="#C98A52" pielOsc="#9A6438" inclinacion={3} vestido
    pelo={<PeloRizadoLargo color="#4A2A16" claro="#8A5A34" />}
    expresion={<ExpresionApoyo tipo={expresion} piel="#C98A52" />}
    torsoBg="repeating-linear-gradient(0deg, transparent 0 18px, rgba(255,255,255,0.22) 18px 22px), linear-gradient(180deg,#C65A7A,#96405E)"
    torsoExtra={<>
      <div style={{ position: "absolute", left: 50, top: 0, width: 50, height: 30, background: "#F8F5F0", borderRadius: "0 0 26px 26px", border: `3px solid ${TRAZO}` }} />
      <div style={{ position: "absolute", left: 0, top: 58, width: "100%", height: 14, background: "#7A2E4A", borderTop: `3px solid ${TRAZO}`, borderBottom: `3px solid ${TRAZO}` }} />
      <div style={{ position: "absolute", left: 66, top: 60, width: 18, height: 10, background: ORO, border: `2px solid ${TRAZO}`, borderRadius: 3 }} />
    </>}
    zapato="#7A2E4A" manga="#B04E6E" brazoIzq={conBolsas ? 58 : -84} brazoDer={conBolsas ? 58 : -96}
    accesorio={conBolsas ? (
      <>
        <div style={{ position: "absolute", left: -58, top: 268 }}><BolsaCompra color="#2E7AEA" /></div>
        <div style={{ position: "absolute", left: 214, top: 268 }}><BolsaCompra color="#E8B93C" /></div>
      </>
    ) : undefined}
  />
);

// CIENTÍFICA del laboratorio: bata, gafas, moño, puntero/borrador
const Cientifica: React.FC<{ escala?: number; brazoDer?: number; expresion?: "serio" | "molesta" | "sonrisa" }> = ({ escala = 1, brazoDer = -44, expresion = "serio" }) => (
  <Apoyo escala={escala} piel="#E8B98A" pielOsc="#C98A52" inclinacion={-2}
    pelo={<PeloMono />}
    expresion={<ExpresionApoyo tipo={expresion} piel="#E8B98A" gafas />}
    torsoBg="linear-gradient(180deg,#F8F5F0,#DCD6C8)"
    torsoExtra={<>
      <div style={{ position: "absolute", left: 52, top: 0, width: 46, height: 74, background: "#2E7A6B", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
      <div style={{ position: "absolute", left: 71, top: 74, width: 8, height: 44, background: "#B8B2A2" }} />
      {[82, 98].map((y) => (
        <div key={y} style={{ position: "absolute", left: 84, top: y, width: 9, height: 9, borderRadius: 999, background: "#5A4632" }} />
      ))}
      <div style={{ position: "absolute", left: 12, top: 66, width: 40, height: 34, background: "#EDE8DA", border: `3px solid ${TRAZO}`, borderRadius: 5 }}>
        <div style={{ position: "absolute", left: 8, top: -12, width: 6, height: 20, background: ROJO, border: `2px solid ${TRAZO}`, borderRadius: 3, transform: "rotate(-10deg)" }} />
        <div style={{ position: "absolute", left: 20, top: -12, width: 6, height: 20, background: AZUL, border: `2px solid ${TRAZO}`, borderRadius: 3, transform: "rotate(8deg)" }} />
      </div>
      <div style={{ position: "absolute", right: 12, top: 66, width: 40, height: 34, background: "#EDE8DA", border: `3px solid ${TRAZO}`, borderRadius: 5 }} />
    </>}
    pierna="#2E3448" manga="#EDE8DA" brazoIzq={46} brazoDer={brazoDer} dedoDer
    accesorio={<div style={{ position: "absolute", left: 238, top: 150, width: 8, height: 92, background: "linear-gradient(180deg,#C8C8C8,#7A7A82)", border: `2px solid ${TRAZO}`, borderRadius: 4, transform: "rotate(38deg)", transformOrigin: "bottom center" }} />}
  />
);

// ARCHIVERO de evidencias: uniforme, gorra, encoge los hombros
const Archivero: React.FC<{ escala?: number; hombros?: number }> = ({ escala = 1, hombros = 0 }) => (
  <Apoyo escala={escala} piel="#B97A4A" pielOsc="#8A5630" inclinacion={2}
    pelo={<PeloGorra color="#3A4A63" visera="#232E47" />}
    expresion={<ExpresionApoyo tipo="serio" piel="#B97A4A" />}
    torsoBg="linear-gradient(180deg,#4A5A78,#2C3A55)"
    torsoExtra={<>
      <div style={{ position: "absolute", left: 60, top: 0, width: 30, height: 44, background: "#E8E2D2", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
      <div style={{ position: "absolute", left: 100, top: 26, width: 34, height: 24, background: "#F2EFE6", border: `3px solid ${TRAZO}`, borderRadius: 4 }}>
        <div style={{ position: "absolute", left: 5, top: 5, width: 24, height: 5, background: AZUL, borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 5, top: 14, width: 16, height: 5, background: "#8A94A8", borderRadius: 3 }} />
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 18, background: "#141A28", borderTop: `3px solid ${TRAZO}` }} />
    </>}
    pierna="#2C3A55" manga="#3E4E6E" brazoIzq={-18 - hombros * 46} brazoDer={-18 - hombros * 46}
  />
);

// FANS de la azotea: tres diseños distintos con celular
const Fan: React.FC<{ escala?: number; variante: 1 | 2 | 3; brazoDer?: number; expresion?: "sonrisa" | "sorpresa" }> = ({ escala = 1, variante, brazoDer = -88, expresion = "sonrisa" }) => {
  const pieles = { 1: ["#E8B98A", "#C98A52"], 2: ["#C98A52", "#9A6438"], 3: ["#8A5630", "#633C20"] } as const;
  const [piel, pielOsc] = pieles[variante];
  return (
    <Apoyo escala={escala} piel={piel} pielOsc={pielOsc} inclinacion={variante === 2 ? 3 : -3}
      pelo={variante === 1 ? <PeloGorra color="#2E7A6B" visera="#1C4A40" atras /> : variante === 2 ? <PeloLargoLiso /> : <BarbaCalvo />}
      expresion={<ExpresionApoyo tipo={expresion} piel={piel} />}
      torsoBg={variante === 1 ? "linear-gradient(180deg,#E8B93C,#C4932A)" : variante === 2 ? "linear-gradient(180deg,#7A4AB0,#523078)" : "linear-gradient(180deg,#2A2A32,#14141C)"}
      torsoExtra={variante === 3 ? (
        <div style={{ position: "absolute", left: 34, top: 34, width: 82, height: 56, borderRadius: "50%", border: `5px solid ${VERDE}`, opacity: 0.9 }}>
          <div style={{ position: "absolute", left: 26, top: 14, width: 10, height: 26, borderRadius: "50%", background: VERDE }} />
          <div style={{ position: "absolute", left: 48, top: 14, width: 10, height: 26, borderRadius: "50%", background: VERDE }} />
        </div>
      ) : variante === 1 ? (
        <div style={{ position: "absolute", left: 0, top: 44, width: "100%", height: 16, background: "#14141C" }} />
      ) : (
        <div style={{ position: "absolute", left: 58, top: 26, fontFamily: "Figtree", fontWeight: 800, fontSize: 34, color: "#fff" }}>👁</div>
      )}
      pierna="#232B3D" zapato="#F2F2F2" manga={variante === 1 ? "#D9A92E" : variante === 2 ? "#68409A" : "#1C1C24"}
      brazoIzq={variante === 2 ? -70 : 40} brazoDer={brazoDer}
      accesorio={<div style={{ position: "absolute", left: 226, top: 96, transform: "rotate(12deg)" }}><Celular /></div>}
    />
  );
};

// ---------- EL OJO REPTIL (genérico, en la pantalla) ----------
// Ojo enorme con iris verde y pupila que se estrecha a vertical.
// parpadeo: 0 abierto, 1 cerrado. pupilaV: 0 redonda, 1 vertical.
const OjoReptil: React.FC<{ parpadeo: number; pupilaV: number; escamas: number; miraX: number }> = ({ parpadeo, pupilaV, escamas, miraX }) => {
  const apertura = 1 - parpadeo * 0.96;
  const pupW = 150 - pupilaV * 118;
  const pupH = 300 + pupilaV * 150;
  return (
    <div style={{ position: "relative", width: 760, height: 560 }}>
      {/* piel escamosa alrededor */}
      <div style={{ position: "absolute", inset: -60, borderRadius: "50%", background: "radial-gradient(circle at 50% 45%, #1E4D33 0%, #0C2A1B 55%, transparent 78%)", opacity: 0.55 + escamas * 0.45 }} />
      {escamas > 0.02 &&
        Array.from({ length: 42 }, (_, i) => {
          const a = (i / 42) * Math.PI * 2;
          const rx = 330 + (i % 3) * 46;
          const ry = 235 + (i % 3) * 34;
          return (
            <div key={i} style={{ position: "absolute", left: 380 + Math.cos(a) * rx - 34, top: 280 + Math.sin(a) * ry - 24, width: 68, height: 48, borderRadius: "50% 50% 50% 50% / 62% 62% 38% 38%", background: "linear-gradient(180deg, #2E7A4C, #123B24)", border: "3px solid #071A0F", opacity: escamas * 0.95, transform: `rotate(${(a * 180) / Math.PI + 90}deg)` }} />
          );
        })}
      {/* blanco del ojo */}
      <div style={{ position: "absolute", left: 30, top: 60, width: 700, height: 440, borderRadius: "50%", background: "radial-gradient(circle at 50% 42%, #F4E9C8 0%, #D9C48F 55%, #9A7F45 100%)", border: "8px solid #071A0F", overflow: "hidden", transform: `scaleY(${apertura.toFixed(3)})`, transformOrigin: "center" }}>
        {/* venas */}
        {[-160, -70, 60, 150].map((dx, i) => (
          <div key={i} style={{ position: "absolute", left: 350 + dx, top: i % 2 ? 330 : 40, width: 150, height: 7, background: "rgba(180,40,40,0.55)", borderRadius: 4, transform: `rotate(${dx > 0 ? 24 : -24}deg)` }} />
        ))}
        {/* iris */}
        <div style={{ position: "absolute", left: 350 - 210 + miraX, top: 220 - 210, width: 420, height: 420, borderRadius: "50%", background: "radial-gradient(circle at 42% 38%, #B8F04D 0%, #57B52E 38%, #1E6B2A 72%, #0C3A18 100%)", border: "7px solid #071A0F", overflow: "hidden" }}>
          {Array.from({ length: 24 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 5, height: 200, background: "rgba(6,40,16,0.5)", transform: `rotate(${i * 15}deg) translateY(-100px)`, transformOrigin: "center" }} />
          ))}
          {/* pupila */}
          <div style={{ position: "absolute", left: 210 - pupW / 2, top: 210 - pupH / 2, width: pupW, height: pupH, borderRadius: "50%", background: "#020604", boxShadow: "0 0 40px rgba(0,0,0,0.8)" }} />
          <div style={{ position: "absolute", left: 128, top: 92, width: 74, height: 74, borderRadius: "50%", background: "#fff", opacity: 0.92 }} />
          <div style={{ position: "absolute", left: 262, top: 262, width: 34, height: 34, borderRadius: "50%", background: "#fff", opacity: 0.55 }} />
        </div>
      </div>
      {/* párpados escamosos que cierran */}
      <div style={{ position: "absolute", left: 10, top: 20, width: 740, height: 300, borderRadius: "50% 50% 0 0", background: "linear-gradient(180deg, #2E7A4C, #123B24)", border: "6px solid #071A0F", transform: `translateY(${(-300 + parpadeo * 285).toFixed(1)}px)`, opacity: parpadeo > 0.02 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 10, top: 260, width: 740, height: 300, borderRadius: "0 0 50% 50%", background: "linear-gradient(0deg, #2E7A4C, #123B24)", border: "6px solid #071A0F", transform: `translateY(${(300 - parpadeo * 285).toFixed(1)}px)`, opacity: parpadeo > 0.02 ? 1 : 0 }} />
    </div>
  );
};

// ---------- sombra reptiliana tras el cristal (silueta genérica) ----------
const SombraReptil: React.FC<{ x: number; opacidad: number }> = ({ x, opacidad }) => (
  <svg style={{ position: "absolute", left: x, top: 96, opacity: opacidad }} width={340} height={620} viewBox="0 0 340 620">
    <path d="M170 30 Q240 30 252 110 Q258 160 238 205 L286 300 Q306 345 282 392 L238 330 L232 520 L262 600 L196 600 L178 470 L160 600 L94 600 L122 512 L116 332 L72 394 Q46 346 68 298 L116 204 Q94 158 102 108 Q114 30 170 30 Z" fill="#02120A" />
    <path d="M96 92 L66 40 L118 66 L104 14 L150 54 L168 6 L188 54 L234 14 L222 66 L274 40 L246 94 Q210 58 170 58 Q130 58 96 92 Z" fill="#02120A" />
    <ellipse cx="138" cy="128" rx="13" ry="24" fill="#B8F04D" />
    <ellipse cx="202" cy="128" rx="13" ry="24" fill="#B8F04D" />
    <ellipse cx="138" cy="128" rx="4" ry="20" fill="#020604" />
    <ellipse cx="202" cy="128" rx="4" ry="20" fill="#020604" />
    <path d="M232 520 Q316 560 330 470 Q300 590 214 566 Z" fill="#02120A" />
  </svg>
);

// ---------- control remoto (pasa de mano en mano) ----------
const ControlRemoto: React.FC = () => (
  <div style={{ position: "relative", width: 54, height: 128, transform: "rotate(14deg)" }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #3A3A44, #17171E)", border: `4px solid ${TRAZO}`, borderRadius: 14 }} />
    <div style={{ position: "absolute", left: 13, top: 10, width: 20, height: 20, borderRadius: 999, background: ROJO, border: `3px solid ${TRAZO}`, boxShadow: `0 0 14px ${ROJO}` }} />
    {[46, 68, 90].map((y) => (
      <div key={y} style={{ position: "absolute", left: 10, top: y, width: 26, height: 11, borderRadius: 5, background: "#8A8E9A", border: `2px solid ${TRAZO}` }} />
    ))}
  </div>
);

// ---------- iconos de poder en la pantalla ----------
const IconoPoder: React.FC<{ tipo: "gobierno" | "banco" | "medios"; etiqueta: string }> = ({ tipo, etiqueta }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <svg width={150} height={130} viewBox="0 0 150 130">
      {tipo === "gobierno" && (
        <g fill="#D9E4F2" stroke={TRAZO} strokeWidth={4}>
          <path d="M75 8 L142 44 L8 44 Z" fill={AMBAR} />
          <rect x="18" y="54" width="16" height="52" />
          <rect x="48" y="54" width="16" height="52" />
          <rect x="78" y="54" width="16" height="52" />
          <rect x="108" y="54" width="16" height="52" />
          <rect x="8" y="110" width="134" height="12" fill={AMBAR} />
        </g>
      )}
      {tipo === "banco" && (
        <g>
          <circle cx="75" cy="65" r="56" fill={ORO} stroke={TRAZO} strokeWidth={5} />
          <circle cx="75" cy="65" r="44" fill="none" stroke="#7A5A00" strokeWidth={4} />
          <text x="75" y="92" textAnchor="middle" fontFamily="Figtree" fontWeight={800} fontSize={66} fill="#5A4000">$</text>
        </g>
      )}
      {tipo === "medios" && (
        <g>
          <rect x="10" y="22" width="130" height="88" rx="10" fill="#122C48" stroke={TRAZO} strokeWidth={5} />
          <path d="M62 44 L102 66 L62 88 Z" fill={ROJO} stroke={TRAZO} strokeWidth={3} />
          <path d="M40 22 L75 2 L110 22" fill="none" stroke="#D9E4F2" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
    </svg>
    <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: 1, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>{etiqueta}</div>
  </div>
);

// ---------- 10 ESCENAS, corte cada 3-9 s ----------
// Subtítulos ABAJO (video.json arriba=1276). Títulos en zona superior
// (y≈196), acción entre y≈360 y y≈1240. Nada toca los subtítulos.
const S = (sec: number) => Math.round(sec * 60);

// personaje anclado por los pies en (x, sueloY)
const Perso: React.FC<{ x: number; sueloY?: number; esc?: number; rot?: number; flip?: boolean; children: React.ReactNode }> = ({ x, sueloY = 1268, esc = 1.25, rot = 0, flip = false, children }) => (
  <div style={{ position: "absolute", left: x, top: sueloY - 400 * esc, transform: `rotate(${rot}deg) scaleX(${flip ? -1 : 1})`, transformOrigin: "bottom center" }}>
    {children}
  </div>
);

// envoltorio de escena: entra deslizando con punch, sale en corte rápido
const Escena: React.FC<{ desde: number; hasta: number; dir?: number; children: React.ReactNode }> = ({ desde, hasta, dir = 1, children }) => {
  const { f } = useVoz();
  if (f < desde || f >= hasta) return null;
  const en = rampa(f, desde, desde + 10);
  const sa = 1 - rampa(f, hasta - 5, hasta);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(en * 1.6, sa), transform: `translateX(${((1 - en) * 130 * dir).toFixed(1)}px) scale(${(0.97 + en * 0.03).toFixed(3)})`, transformOrigin: "center 800px" }}>
      {children}
    </div>
  );
};

// título en zona superior, lejos de subtítulos
const Titular: React.FC<{ desde: number; hasta: number; children: React.ReactNode }> = ({ desde, hasta, children }) => {
  const { f } = useVoz();
  if (f < desde || f >= hasta) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 192, zIndex: 6, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      {children}
    </div>
  );
};

// figura genérica de traje (sin identidad) con ojo que puede volverse reptil
const Trajeado: React.FC<{ x: number; sueloY?: number; esc?: number; ojoReptil?: number; tono?: string }> = ({ x, sueloY = 1080, esc = 1, ojoReptil = 0, tono = "#232B3D" }) => (
  <div style={{ position: "absolute", left: x, top: sueloY - 460 * esc, width: 190 * esc, height: 460 * esc }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 190, height: 460, transform: `scale(${esc})`, transformOrigin: "top left" }}>
      <div style={{ position: "absolute", left: 45, top: 0, width: 100, height: 118, borderRadius: "48% 48% 46% 46%", background: "linear-gradient(180deg,#3A4358,#232B3D)", border: `4px solid ${TRAZO}` }} />
      {/* ojos: uno normal, otro puede volverse reptil */}
      <div style={{ position: "absolute", left: 66, top: 52, width: 20, height: 13, borderRadius: "50%", background: "#E8E2D2" }}>
        <div style={{ position: "absolute", left: 6, top: 2, width: 8, height: 9, borderRadius: "50%", background: "#10141F" }} />
      </div>
      <div style={{ position: "absolute", left: 104, top: 50, width: 22, height: 16, borderRadius: "50%", background: ojoReptil > 0.4 ? "#B8F04D" : "#E8E2D2", boxShadow: ojoReptil > 0.4 ? "0 0 22px #B8F04D" : "none" }}>
        <div style={{ position: "absolute", left: ojoReptil > 0.4 ? 9 : 7, top: ojoReptil > 0.4 ? 1 : 3, width: ojoReptil > 0.4 ? 4 : 8, height: ojoReptil > 0.4 ? 14 : 9, borderRadius: "50%", background: "#020604" }} />
      </div>
      <div style={{ position: "absolute", left: 78, top: 92, width: 34, height: 6, borderRadius: 3, background: "#141A28" }} />
      {/* torso traje */}
      <div style={{ position: "absolute", left: 25, top: 112, width: 140, height: 210, background: `linear-gradient(180deg, ${tono}, #141A28)`, borderRadius: "34px 34px 10px 10px", border: `4px solid ${TRAZO}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 50, top: 0, width: 40, height: 74, background: "#E8E2D2", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
        <div style={{ position: "absolute", left: 62, top: 8, width: 16, height: 84, background: "#7A1F2B", clipPath: "polygon(20% 0,80% 0,100% 85%,50% 100%,0 85%)" }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 318, width: 48, height: 128, background: "#141A28", border: `4px solid ${TRAZO}` }} />
      <div style={{ position: "absolute", left: 102, top: 318, width: 48, height: 128, background: "#141A28", border: `4px solid ${TRAZO}` }} />
      <div style={{ position: "absolute", left: 32, top: 444, width: 62, height: 16, borderRadius: "8px 8px 4px 4px", background: "#0C0F16", border: `3px solid ${TRAZO}` }} />
      <div style={{ position: "absolute", left: 96, top: 444, width: 62, height: 16, borderRadius: "8px 8px 4px 4px", background: "#0C0F16", border: `3px solid ${TRAZO}` }} />
    </div>
  </div>
);

const Estrellas: React.FC<{ n?: number; hasta?: number }> = ({ n = 46, hasta = 760 }) => {
  const { f } = useVoz();
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 173) % 1040 + 14, top: 300 + ((i * 211) % hasta), width: 4, height: 4, borderRadius: 999, background: "#DCEBFF", opacity: 0.35 + 0.55 * Math.abs(Math.sin(f / 22 + i * 1.7)) }} />
      ))}
    </>
  );
};

export default function Video() {
  const { f, cue } = useVoz();
  const respira = 1 + 0.012 * Math.sin(f / 16);
  const bobD = -Math.abs(Math.sin(f / 13)) * 5;
  const bobO = -Math.abs(Math.sin(f / 15 + 2)) * 5;

  const cParpadeo = cue("parpadeo"), cHumanos = cue("humanos"), cReptiles = cue("reptiles");
  const cReptilianos = cue("reptilianos"), cPoder = cue("poder");
  const cGobiernos = cue("gobiernos"), cBancos = cue("bancos"), cMedios = cue("medios");
  const cOjos = cue("ojos"), cPupilas = cue("pupilas"), cAlargan = cue("alargan");
  const cPiel = cue("piel"), cParpadeos = cue("parpadeos"), cImposibles = cue("imposibles");
  const cDisfraz = cue("disfraz"), cVivo = cue("vivo");
  const cOficial = cue("oficial"), cCompresion = cue("compresión"), cLuz = cue("luz");
  const cEdicion = cue("edición"), cCerebro = cue("cerebro"), cCaras = cue("caras");
  const cPrueba = cue("prueba"), cNada = cue("nada");
  const cEsconderia = cue("escondería"), cElite = cue("élite");
  const cMillones = cue("millones"), cSeguidores = cue("seguidores");
  const cRaro = cue("raro"), cImaginacion = cue("imaginación"), cCuenteme = cue("Cuénteme");

  // límites de escena (frames)
  const E2 = S(9.96), E3 = S(16.78), E4 = S(23.62), E5 = S(35.74), E6 = S(42.12);
  const E7 = S(55.34), E8 = S(63.0), E9 = S(71.78), E10 = S(75.46), FIN = S(84.2);
  const contador = Math.round(rampa(f, cMillones, cSeguidores + 50) * 97) / 10;

  return (
    <AbsoluteFill style={{ background: FONDO, overflow: "hidden" }}>
      <Audio src={staticFile("musica.mp3")} volume={0.22} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 560, background: "radial-gradient(ellipse at 50% 115%, rgba(46,230,168,0.20), rgba(10,20,40,0.0) 62%)", pointerEvents: "none" }} />

      {/* ============ ESC 1 v3 · GANCHO EXPLOSIVO: TV, cortes 1.5-3 s ============ */}
      <Escena desde={0} hasta={E2}>
        {/* fondo sala con TV; el encuadre salta en cada beat (corte duro) */}
        <div style={{ position: "absolute", inset: 0, background: f < S(5.06) ? "radial-gradient(circle at 50% 36%, #14382A 0%, #071A12 58%, #02070A 100%)" : f < S(7.32) ? "linear-gradient(180deg,#1B2438 0%,#0C1220 100%)" : "radial-gradient(circle at 50% 40%, #1E4A32 0%, #04120B 70%)" }} />
        <Estrellas n={22} hasta={420} />
        {f < S(5.06) ? (
          <>
            {/* TV encendida con el ojo; zoom de impacto en "parpadeo" y "loca" */}
            <div style={{ position: "absolute", left: 90, top: 340, width: 900, height: 620, background: "#05090F", border: "14px solid #26324A", borderRadius: 26, overflow: "hidden", boxShadow: "0 0 90px rgba(46,230,168,0.45)", transform: `scale(${(1 + pulso(f, cParpadeo, cParpadeo + 40) * 0.16 + pulso(f, S(3.2), S(3.2) + 36) * 0.1).toFixed(3)}) rotate(${(pulso(f, S(3.8), S(3.8) + 30) * -2.2).toFixed(2)}deg)`, transformOrigin: "center 420px" }}>
              {!(f >= S(3.2) && f < S(3.8)) ? (
                <div style={{ position: "absolute", left: -60, top: -40, transform: "scale(1.18)", transformOrigin: "center" }}>
                  <OjoReptil parpadeo={Math.min(1, pulso(f, cParpadeo, cParpadeo + 24) + pulso(f, S(3.8), S(3.8) + 22))} pupilaV={0.25 + rampa(f, S(3.8), S(5.06)) * 0.5} escamas={0.4} miraX={Math.sin(f / 26) * 90} />
                </div>
              ) : (
                <div style={{ position: "absolute", inset: 0, background: "#0A0E14", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 72, color: "#3A4A63", letterSpacing: 4 }}>SIN SEÑAL</div>
                </div>
              )}
              <div style={{ position: "absolute", left: 26, top: 22, display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 22, height: 22, borderRadius: 999, background: ROJO, opacity: Math.sin(f / 8) > 0 ? 1 : 0.35 }} />
                <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 38, color: "#fff", letterSpacing: 2, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>EN VIVO</div>
              </div>
            </div>
            {/* patas de la TV */}
            <div style={{ position: "absolute", left: 300, top: 972, width: 26, height: 90, background: "#26324A", transform: "rotate(10deg)" }} />
            <div style={{ position: "absolute", left: 756, top: 972, width: 26, height: 90, background: "#26324A", transform: "rotate(-10deg)" }} />
          </>
        ) : f < S(7.32) ? (
          <>
            {/* CORTE: siluetas de poder tras cristal; Duda arrastra a Oficial a mirar */}
            <div style={{ position: "absolute", left: 70, top: 350, width: 940, height: 640, background: "linear-gradient(165deg,rgba(120,220,190,0.15),rgba(16,40,30,0.5))", border: "10px solid #2E5A48", borderRadius: 20, overflow: "hidden" }}>
              <Trajeado x={110} sueloY={640} esc={0.95} tono="#101C16" />
              <Trajeado x={395} sueloY={640} esc={1.05} ojoReptil={pulso(f, cHumanos, cHumanos + 70)} tono="#0C1712" />
              <Trajeado x={690} sueloY={640} esc={0.95} tono="#101C16" />
              <div style={{ position: "absolute", left: -120, top: -60, width: 280, height: 800, background: "linear-gradient(100deg,transparent,rgba(255,255,255,0.2),transparent)", transform: "rotate(15deg)" }} />
            </div>
          </>
        ) : (
          <>
            {/* CORTE: ojo a pantalla completa, pupila vertical, escamas */}
            <div style={{ position: "absolute", left: -30, top: 360, transform: `scale(${(1.42 + pulso(f, cReptiles, cReptiles + 44) * 0.22).toFixed(3)})`, transformOrigin: "center" }}>
              <OjoReptil parpadeo={pulso(f, S(8.48), S(8.48) + 24)} pupilaV={1} escamas={0.85} miraX={Math.sin(f / 20) * 110} />
            </div>
          </>
        )}
        <div style={{ position: "absolute", left: 0, top: 1128, width: 1080, height: 120, background: "rgba(6,12,20,0.85)", borderTop: "5px solid #24405F" }} />
        {/* DUDA: salta señalando la TV, grita ¡AHÍ!, forcejea, reenciende de un manotazo, arrastra a Oficial */}
        <Perso x={40 + rampa(f, 0, 26) * 130 + pulso(f, S(3.8), S(5.06)) * 60 + (f >= S(5.06) && f < S(7.32) ? pulso(f, S(5.06), S(7.32)) * 40 : 0) - pulso(f, cReptiles, E2) * 70} esc={1.42} rot={5 - pulso(f, S(1.58), S(3.2)) * 7 + pulso(f, S(3.8), S(5.06)) * 6}>
          <div style={{ transform: `translateY(${(-Math.abs(Math.sin(f / 7)) * (f < S(5.06) ? 22 : 9)).toFixed(1)}px) scale(${respira})` }}><Duda escala={1.42} /></div>
        </Perso>
        {/* OFICIAL: entra, le tapa la boca a Duda, apaga la TV, tropieza, es arrastrado, retrocede */}
        <Perso x={880 - rampa(f, S(1.3), S(2.2)) * 300 + pulso(f, S(3.8), S(5.06)) * 130 - (f >= S(5.06) && f < S(7.32) ? pulso(f, S(5.06), S(7.32)) * 30 : 0) + pulso(f, cReptiles, E2) * 60} esc={1.42} rot={-5 - pulso(f, S(3.8), S(5.06)) * 9}>
          <div style={{ transform: `translateY(${(-Math.abs(Math.sin(f / 7 + 2)) * (f < S(5.06) ? 18 : 8)).toFixed(1)}px) scale(${respira})` }}><Oficial escala={1.42} /></div>
        </Perso>
        {/* mano de Oficial tapándole la boca a Duda (1.9-3.2 s) */}
        {f >= S(1.9) && f < S(3.2) && <Mano x={318 + Math.sin(f / 4) * 7} y={884} rot={-24} esc={1.15} />}
        {/* manotazo de Duda reencendiendo la TV */}
        <Impacto x={760} y={880} desde={S(3.8)} />
        <Impacto x={250} y={620} desde={cParpadeo} color={VERDE} />
        <Impacto x={520} y={560} desde={cReptiles} color={ROJO} tam={190} />
        {/* grito visual de Duda */}
        {f >= S(0.6) && f < S(1.9) && (
          <div style={{ position: "absolute", left: 330, top: 640, zIndex: 6, transform: `rotate(-8deg) scale(${(1 + pulso(f, S(0.6), S(1.9)) * 0.18).toFixed(3)})`, background: "#fff", border: `5px solid ${TRAZO}`, borderRadius: 26, padding: "8px 30px", fontFamily: "Figtree", fontWeight: 800, fontSize: 74, color: ROJO, boxShadow: "0 10px 30px rgba(0,0,0,0.55)" }}>¡AHÍ!</div>
        )}
        {f >= S(2.2) && f < S(3.2) && (
          <div style={{ position: "absolute", left: 560, top: 620, zIndex: 6, transform: "rotate(6deg)", background: AZUL, border: `5px solid ${TRAZO}`, borderRadius: 26, padding: "8px 28px", fontFamily: "Figtree", fontWeight: 800, fontSize: 56, color: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.55)" }}>¡SHHH!</div>
        )}
        {/* etiquetas de rol: quién es quién en 5 segundos */}
        <EtiquetaRol nombre="DUDA" rol="el que investiga 🔎" color={VERDE} desde={S(0.7)} hasta={S(4.4)} lado="izq" />
        <EtiquetaRol nombre="OFICIAL" rol="el que no cree nada" color={AZUL} desde={S(2.0)} hasta={S(5.6)} lado="der" />
      </Escena>
      <Titular desde={cParpadeo} hasta={S(5.06)}>
        <Cinetica desde={cParpadeo}><Titulo tam={62}>UN SOLO <span style={{ color: VERDE }}>PARPADEO</span></Titulo></Cinetica>
      </Titular>
      <Titular desde={S(5.06)} hasta={S(7.32)}>
        <Cinetica desde={S(5.06)}><Titulo tam={62}>LOS QUE <span style={{ color: AMBAR }}>MANDAN</span>…</Titulo></Cinetica>
      </Titular>
      <Titular desde={S(7.32)} hasta={E2}>
        <Cinetica desde={S(7.32)}><Titulo tam={62}>¿NO SON <span style={{ color: ROJO }}>HUMANOS</span>?</Titulo></Cinetica>
        {f >= cReptiles && <Cinetica desde={cReptiles}><Titulo tam={62} color={VERDE}>¡REPTILES DISFRAZADOS!</Titulo></Cinetica>}
      </Titular>

      {/* ============ ESC 2 · CALLE DE NOCHE: persecución ============ */}
      <Escena desde={E2} hasta={E3} dir={-1}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0A1428 0%,#0D1B33 52%,#131A26 53%,#0A0E16 100%)" }} />
        <Estrellas n={40} hasta={420} />
        <div style={{ position: "absolute", left: 872, top: 318, width: 96, height: 96, borderRadius: 999, background: "radial-gradient(circle at 38% 34%, #FFF6D8, #D9C48F)", boxShadow: "0 0 70px rgba(255,240,190,0.55)" }} />
        {/* edificios */}
        {[0, 210, 640, 850].map((x, i) => (
          <div key={i} style={{ position: "absolute", left: x, top: 470 + (i % 2) * 90, width: 230, height: 620, background: "#0E1626", border: "4px solid #1C2A44" }}>
            {Array.from({ length: 12 }, (_, j) => (
              <div key={j} style={{ position: "absolute", left: 24 + (j % 3) * 66, top: 30 + Math.floor(j / 3) * 120, width: 40, height: 56, background: (j + i) % 3 ? "rgba(255,214,120,0.75)" : "rgba(90,120,170,0.35)" }} />
            ))}
          </div>
        ))}
        {/* farola */}
        <div style={{ position: "absolute", left: 512, top: 560, width: 12, height: 560, background: "#26324A" }} />
        <div style={{ position: "absolute", left: 478, top: 516, width: 80, height: 54, borderRadius: "50%", background: "#FFE9A8", boxShadow: "0 0 90px rgba(255,220,140,0.8)" }} />
        <div style={{ position: "absolute", left: 330, top: 560, width: 380, height: 660, background: "linear-gradient(180deg, rgba(255,220,140,0.20), transparent 75%)", clipPath: "polygon(42% 0,58% 0,100% 100%,0 100%)" }} />
        {/* acera */}
        <div style={{ position: "absolute", left: 0, top: 1120, width: 1080, height: 130, background: "#1A2233", borderTop: "5px solid #2C3A55" }} />
        {/* sombra con cola que cruza y dobla */}
        <div style={{ position: "absolute", left: 0, top: 300 }}><SombraReptil x={-380 + rampa(f, E2 + 20, E3 - 30) * 1500} opacidad={0.95} /></div>
        {/* Duda persigue; Oficial lo frena del chaleco */}
        <Perso x={90 + rampa(f, E2, cReptilianos + 90) * 210 - pulso(f, cReptilianos + 90, E3) * 90 + pulso(f, S(14.3), S(15.6)) * 150} esc={1.38} rot={7 - pulso(f, S(14.3), S(15.6)) * 12}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 6)) * 16}px)` }}><Duda escala={1.38} /></div>
        </Perso>
        <Perso x={590 + rampa(f, E2 + 30, cReptilianos + 90) * 120 + pulso(f, S(15.6), E3) * 90} esc={1.38} rot={-8 + Math.sin(f / 5) * (f >= S(13.6) && f < S(14.3) ? 5 : 0) - pulso(f, S(15.6), E3) * 8}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 6 + 2)) * 13}px)` }}><Oficial escala={1.38} /></div>
        </Perso>
        {/* v4 TESTIGO con linterna: tiembla, alumbra la sombra, Duda lo interroga, Oficial le baja la linterna */}
        <Perso x={706 + Math.sin(f * 1.5) * 4 - pulso(f, S(15.6), E3) * 40} esc={1.2} rot={-4 + Math.sin(f * 1.5) * 1.6 + pulso(f, S(15.6), E3) * 7}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 5)) * 7}px)` }}>
            <Testigo escala={1.2} haz={1 - pulso(f, S(15.6), E3) * 0.78} brazoDer={-18 + pulso(f, S(15.6), E3) * 44} />
          </div>
        </Perso>
        {f >= S(12.4) && f < S(14.3) && (
          <div style={{ position: "absolute", left: 636, top: 612, zIndex: 6, transform: `rotate(5deg) scale(${(1 + pulso(f, S(12.4), S(14.3)) * 0.14).toFixed(3)})`, background: "#fff", border: `5px solid ${TRAZO}`, borderRadius: 24, padding: "6px 26px", fontFamily: "Figtree", fontWeight: 800, fontSize: 58, color: ROJO, boxShadow: "0 10px 30px rgba(0,0,0,0.55)" }}>¡LO VI!</div>
        )}
        {f >= S(15.6) && <Mano x={906} y={930 + pulso(f, S(15.6), E3) * 54} rot={128} esc={1.05} />}
        {/* Duda se esconde detrás de Oficial y lo empuja al frente */}
        {f >= S(14.3) && f < S(15.6) && <Mano x={690} y={900} rot={70} />}
        <Impacto x={880} y={880} desde={S(15.6)} tam={120} />
      </Escena>
      <Titular desde={cReptilianos} hasta={E3}>
        <Cinetica desde={cReptilianos}><Titulo tam={78} color={VERDE}>LOS REPTILIANOS</Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 3 · OFICINA DE PODER ============ */}
      <Escena desde={E3} hasta={E4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1B2438 0%,#141C2E 60%,#0C1220 100%)" }} />
        {/* ventanales */}
        {[60, 400, 740].map((x, i) => (
          <div key={i} style={{ position: "absolute", left: x, top: 350, width: 280, height: 470, background: "linear-gradient(180deg,#2A4A73,#16283F)", border: "8px solid #33415E", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: -60, top: 0, width: 130, height: 560, background: "linear-gradient(100deg,transparent,rgba(255,255,255,0.16),transparent)", transform: "rotate(14deg)" }} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, top: 1080, width: 1080, height: 170, background: "#232E47", borderTop: "5px solid #3A4A6E" }} />
        {/* fila de trajeados; el del centro parpadea reptil */}
        <Trajeado x={70} sueloY={1096} esc={0.98} tono="#2A3550" />
        <Trajeado x={300} sueloY={1096} esc={1.06} ojoReptil={pulso(f, cPoder + 30, cPoder + 130)} tono="#232B3D" />
        <Trajeado x={540} sueloY={1096} esc={0.98} tono="#2E3A56" />
        <Trajeado x={760} sueloY={1096} esc={0.92} tono="#26314A" />
        {/* iconos al nombrarlos */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 348, display: "flex", justifyContent: "center", gap: 56 }}>
          {[{ t: "gobierno" as const, e: "GOBIERNOS", d: cGobiernos }, { t: "banco" as const, e: "BANCOS", d: cBancos }, { t: "medios" as const, e: "MEDIOS", d: cMedios }].map((ic) => (
            <div key={ic.e} style={{ opacity: ventana(f, ic.d, E4), transform: `translateY(${((1 - rampa(f, ic.d, ic.d + 24)) * 56).toFixed(1)}px) scale(0.92)` }}>
              <IconoPoder tipo={ic.t} etiqueta={ic.e} />
            </div>
          ))}
        </div>
        {/* Duda señala al trajeado; Oficial le baja el brazo empujándolo */}
        <Perso x={110 + pulso(f, cPoder, cGobiernos) * 70 - pulso(f, cMedios, E4) * 60} esc={1.4} rot={4 + pulso(f, cMedios, E4) * 10}>
          <div style={{ transform: `translateY(${bobD + pulso(f, cMedios, E4) * 44}px) scale(${respira})` }}><Duda escala={1.4} /></div>
        </Perso>
        <Perso x={640 - pulso(f, cGobiernos, cBancos + 40) * 150 - pulso(f, cMedios, E4) * 120} esc={1.4} rot={-4 - pulso(f, cGobiernos, cBancos + 40) * 6 - pulso(f, cMedios, E4) * 8}>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}><Oficial escala={1.4} /></div>
        </Perso>
        {/* v4 GUARDIA: bloquea a Duda con la palma; Oficial muestra la carpeta y el guardia se aparta */}
        <Perso x={398 + rampa(f, cBancos, cMedios) * 196} esc={1.34} rot={-3 + Math.sin(f / 6) * (f < cBancos ? 2.2 : 0)} flip>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}>
            <Guardia escala={1.34} brazoDer={-74 + rampa(f, cBancos, cMedios) * 118} expresion={f >= cBancos && f < cMedios ? "sorpresa" : "serio"} />
          </div>
        </Perso>
        {f >= E3 + 26 && f < cGobiernos + 30 && (
          <div style={{ position: "absolute", left: 392, top: 636, zIndex: 6, transform: "rotate(-5deg)", background: AZUL, border: `5px solid ${TRAZO}`, borderRadius: 24, padding: "6px 28px", fontFamily: "Figtree", fontWeight: 800, fontSize: 58, color: "#fff", boxShadow: "0 10px 30px rgba(0,0,0,0.55)" }}>¡ALTO!</div>
        )}
        <Impacto x={560} y={900} desde={cBancos + 16} color={AMBAR} tam={120} />
        {/* Oficial intenta estamparle la carpeta; Duda se agacha */}
        <Impacto x={430} y={760} desde={cMedios + 18} color={AZUL} tam={140} />
      </Escena>
      <Titular desde={cPoder} hasta={E4}>
        <Cinetica desde={cPoder}><Titulo tam={64}>PUESTOS DE <span style={{ color: AMBAR }}>PODER</span></Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 4 · ESTUDIO DE NOTICIAS / VIDEOS VIRALES ============ */}
      <Escena desde={E4} hasta={E5} dir={-1}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#101E38 0%,#0A1428 62%,#060B16 100%)" }} />
        {/* pantalla del estudio */}
        <div style={{ position: "absolute", left: 110, top: 356, width: 860, height: 560, background: "#0B1E33", border: "10px solid #2A4A73", borderRadius: 22, overflow: "hidden", boxShadow: "0 0 70px rgba(46,122,234,0.35)" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#17365E,#0B1E33)" }} />
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, top: i * 64, width: 860, height: 2, background: "rgba(140,190,255,0.14)" }} />
          ))}
          {/* presentador genérico; la piel se escama en "piel" */}
          <div style={{ position: "absolute", left: 300 + (f >= cPupilas && f < cPiel ? Math.sin(f * 1.9) * 7 : 0), top: 30, transform: `scale(${(1.55 + 0.35 * rampa(f, cPupilas, cAlargan + 50)).toFixed(3)})`, transformOrigin: "top center" }}>
            <Trajeado x={0} sueloY={460} esc={1} ojoReptil={rampa(f, cAlargan, cAlargan + 55)} tono="#31456B" />
            {f >= cPiel && Array.from({ length: 16 }, (_, i) => (
              <div key={i} style={{ position: "absolute", left: 52 + (i % 4) * 24, top: 18 + Math.floor(i / 4) * 26, width: 26, height: 19, borderRadius: "50% 50% 50% 50% / 62% 62% 38% 38%", background: "linear-gradient(180deg,#2E7A4C,#123B24)", border: "2px solid #071A0F", opacity: rampa(f, cPiel, cPiel + 70) * 0.95 }} />
            ))}
          </div>
          {/* glitch */}
          {f >= cPupilas && f < cImposibles && [0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 0, top: 120 + i * 150 + Math.sin(f * 2.3 + i * 2) * 26, width: 860, height: 16, background: i % 2 ? "rgba(46,230,168,0.35)" : "rgba(255,45,45,0.30)" }} />
          ))}
          {/* micrófono del presentador genérico */}
          <div style={{ position: "absolute", left: 586, top: 300, transform: `rotate(24deg) translateY(${f >= cPiel ? Math.sin(f * 1.9) * 6 : 0}px)` }}>
            <div style={{ width: 16, height: 120, background: "#14141C", border: `3px solid ${TRAZO}`, borderRadius: 8, margin: "0 auto" }} />
            <div style={{ position: "absolute", left: -22, top: -58, width: 60, height: 66, borderRadius: "50%", background: "radial-gradient(circle at 38% 32%, #5A5A68, #1C1C24 78%)", border: `4px solid ${TRAZO}` }}>
              <div style={{ position: "absolute", left: 8, top: 20, width: 36, height: 22, background: ROJO, border: `2.5px solid ${TRAZO}`, borderRadius: 5, fontFamily: "Figtree", fontWeight: 800, fontSize: 15, color: "#fff", textAlign: "center", lineHeight: "20px" }}>TV</div>
            </div>
          </div>
          {/* cintillo de noticias */}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 74, background: ROJO, display: "flex", alignItems: "center", paddingLeft: 30, gap: 18 }}>
            <div style={{ fontFamily: "Figtree", fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: 1 }}>EN VIVO</div>
            <div style={{ width: 20, height: 20, borderRadius: 999, background: "#fff", opacity: Math.sin(f / 12) > 0 ? 1 : 0.3 }} />
            <div style={{ fontFamily: "Figtree", fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.92)" }}>video viral · millones de vistas</div>
          </div>
        </div>
        {/* Duda congela con el control; Oficial se lo arrebata en "imposibles" */}
        <Perso x={120 + pulso(f, cPiel, cParpadeos) * 130} esc={1.4} rot={4 - pulso(f, cImposibles, E5) * 8 + Math.sin(f / 4) * (f >= cPiel && f < cImposibles ? 3.5 : 0)}>
          <div style={{ transform: `translateY(${bobD}px) scale(${respira})` }}><Duda escala={1.4} /></div>
        </Perso>
        <Perso x={650 - pulso(f, cPiel, cImposibles + 30) * 210} esc={1.4} rot={-4 - pulso(f, cParpadeos, cImposibles + 30) * 7 - Math.sin(f / 4) * (f >= cPiel && f < cImposibles ? 3.5 : 0)}>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}><Oficial escala={1.4} /></div>
        </Perso>
        {/* forcejeo por el control: manos de ambos agarrándolo */}
        {f >= cPiel && f < cImposibles && <><Mano x={400 + Math.sin(f / 4) * 26} y={1000} rot={40} /><Mano x={520 - Math.sin(f / 4) * 26} y={1000} rot={-40} /></>}
        <div style={{ position: "absolute", left: 392 + rampa(f, cImposibles, cImposibles + 34) * 250, top: 1036 - Math.sin(rampa(f, cImposibles, cImposibles + 34) * Math.PI) * 120, transform: `rotate(${(rampa(f, cImposibles, cImposibles + 34) * 170).toFixed(1)}deg)` }}>
          <ControlRemoto />
        </div>
        {/* v4 CAMARÓGRAFO: graba el estudio, se asusta con el glitch y suelta la cámara */}
        <Perso x={792 + pulso(f, cImposibles, E5) * 76} esc={1.28} rot={-3 - pulso(f, cImposibles, E5) * 9 + Math.sin(f * 1.6) * (f >= cPiel && f < cImposibles ? 1.8 : 0)}>
          <div style={{ transform: `translateY(${bobO - pulso(f, cImposibles, cImposibles + 40) * 26}px) scale(${respira})` }}>
            <Camarografo escala={1.28} conCamara={f < cImposibles} expresion={f >= cPiel ? "miedo" : "serio"} />
          </div>
        </Perso>
        {f >= cImposibles && (
          <div style={{ position: "absolute", left: 884 + rampa(f, cImposibles, cImposibles + 44) * 60, top: 858 + Math.pow(rampa(f, cImposibles, cImposibles + 44), 2) * 300 - Math.sin(rampa(f, cImposibles + 44, cImposibles + 80) * Math.PI) * 34, width: 128, height: 76, background: "linear-gradient(180deg,#2A2A32,#14141C)", border: `4px solid ${TRAZO}`, borderRadius: 12, transform: `rotate(${(rampa(f, cImposibles, cImposibles + 44) * 128).toFixed(1)}deg)` }}>
            <div style={{ position: "absolute", left: -34, top: 14, width: 38, height: 48, background: "#1C1C24", border: `4px solid ${TRAZO}`, borderRadius: 8 }}>
              <div style={{ position: "absolute", left: 4, top: 8, width: 24, height: 30, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #9FD8FF, #12365E 75%)", border: `3px solid ${TRAZO}` }} />
            </div>
            <div style={{ position: "absolute", right: 12, top: 10, width: 15, height: 15, borderRadius: 999, background: ROJO, opacity: Math.sin(f / 6) > 0 ? 1 : 0.25 }} />
          </div>
        )}
        <Impacto x={940} y={1080} desde={cImposibles + 44} tam={130} />
      </Escena>
      <Titular desde={cOjos} hasta={E5}>
        <Cinetica desde={cOjos}><Titulo tam={64}>MIRA LOS <span style={{ color: VERDE }}>OJOS</span> 👀</Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 5 · CALLEJÓN CON ESPEJO ============ */}
      <Escena desde={E5} hasta={E6}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#141021 0%,#1C1530 55%,#0D0A18 100%)" }} />
        {/* pared de ladrillos */}
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 6 }, (_, c) => (
          <div key={`${r}-${c}`} style={{ position: "absolute", left: (c * 190 + (r % 2) * 95) - 60, top: 340 + r * 104, width: 178, height: 92, background: r % 2 ? "#241B3D" : "#2A2048", border: "3px solid #171126", borderRadius: 6 }} />
        )))}
        {/* espejo grande */}
        <div style={{ position: "absolute", left: 300, top: 372, width: 480, height: 640, background: "linear-gradient(160deg,#3D5A78 0%,#22384F 45%,#16263A 100%)", border: "12px solid #8A6A2F", borderRadius: 18, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.65)" }}>
          <div style={{ position: "absolute", left: -70, top: -40, width: 190, height: 760, background: "linear-gradient(100deg,transparent,rgba(255,255,255,0.22),transparent)", transform: "rotate(16deg)" }} />
          {/* reflejo de Duda con pupila vertical por un instante */}
          <div style={{ position: "absolute", left: 26, top: 250, opacity: 0.82, transform: "scaleX(-1)" }}>
            <Duda escala={0.92} />
          </div>
          {f >= cDisfraz && f < cVivo + 26 && (
            <div style={{ position: "absolute", left: 176, top: 372, width: 30, height: 44, borderRadius: "50%", background: "#B8F04D", boxShadow: "0 0 30px #B8F04D" }}>
              <div style={{ position: "absolute", left: 12, top: 3, width: 6, height: 38, borderRadius: "50%", background: "#020604" }} />
            </div>
          )}
          {/* reflejo de Oficial que parpadea raro al final */}
          <div style={{ position: "absolute", right: 16, top: 250, opacity: 0.82, transform: "scaleX(-1)" }}>
            <Oficial escala={0.92} />
          </div>
          {f >= cVivo + 10 && (
            <div style={{ position: "absolute", right: 150, top: 372, width: 30, height: 44, borderRadius: "50%", background: "#B8F04D", boxShadow: "0 0 30px #B8F04D" }}>
              <div style={{ position: "absolute", left: 12, top: 3, width: 6, height: 38, borderRadius: "50%", background: "#020604" }} />
            </div>
          )}
        </div>
        <div style={{ position: "absolute", left: 0, top: 1128, width: 1080, height: 120, background: "#171126", borderTop: "5px solid #2E2450" }} />
        {/* Duda frente al espejo; Oficial se ríe y luego retrocede */}
        <Perso x={96 + pulso(f, E5 + 60, cDisfraz) * 150 - pulso(f, cDisfraz, cVivo) * 90} esc={1.4} rot={5 + pulso(f, E5 + 60, cDisfraz) * 8 - pulso(f, cDisfraz, cVivo) * 9}>
          <div style={{ transform: `translateY(${bobD}px) scale(${respira})` }}><Duda escala={1.4} /></div>
        </Perso>
        <Impacto x={600} y={840} desde={E5 + 120} tam={130} />
        <Impacto x={300} y={840} desde={cDisfraz + 20} color={AZUL} tam={130} />
        <Perso x={668 + pulso(f, cVivo, E6) * 110} esc={1.4} rot={-4 + (f >= E5 && f < cDisfraz ? Math.sin(f / 5) * 3.4 : 0) - pulso(f, cVivo, E6) * 10}>
          <div style={{ transform: `translateY(${bobO - (f < cDisfraz ? Math.abs(Math.sin(f / 5)) * 9 : 0)}px) scale(${respira})` }}><Oficial escala={1.4} /></div>
        </Perso>
        {/* v4 VECINA con bolsas: ve el reflejo raro, suelta las bolsas y sale corriendo */}
        <Perso x={736 + rampa(f, cDisfraz + 12, E6) * 460} esc={1.22} rot={3 + rampa(f, cDisfraz + 12, E6) * 11}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / (f >= cDisfraz ? 4.5 : 9))) * (f >= cDisfraz ? 20 : 6)}px)` }}>
            <Vecina escala={1.22} conBolsas={f < cDisfraz} expresion={f >= cDisfraz ? "miedo" : "sonrisa"} />
          </div>
        </Perso>
        {f >= cDisfraz && (
          <>
            <div style={{ position: "absolute", left: 676, top: 1086 + Math.sin(rampa(f, cDisfraz, cDisfraz + 36) * Math.PI) * -26, transform: "rotate(-24deg)" }}><BolsaCompra color="#2E7AEA" /></div>
            <div style={{ position: "absolute", left: 928, top: 1096 + Math.sin(rampa(f, cDisfraz, cDisfraz + 36) * Math.PI) * -20, transform: "rotate(28deg)" }}><BolsaCompra color="#E8B93C" /></div>
            <Impacto x={820} y={1040} desde={cDisfraz + 30} tam={110} />
          </>
        )}
        {f >= cDisfraz + 16 && f < cVivo + 20 && (
          <div style={{ position: "absolute", left: 236, top: 646, zIndex: 6, transform: "rotate(-6deg)", background: "#fff", border: `5px solid ${TRAZO}`, borderRadius: 24, padding: "6px 26px", fontFamily: "Figtree", fontWeight: 800, fontSize: 54, color: ROJO, boxShadow: "0 10px 30px rgba(0,0,0,0.55)" }}>¡SEÑORA!</div>
        )}
        {f >= cVivo && <div style={{ position: "absolute", left: 872, top: 716, fontFamily: "Figtree", fontWeight: 800, fontSize: 92, color: AMBAR, textShadow: `0 0 32px ${AMBAR}88` }}>!</div>}
      </Escena>
      <Titular desde={cDisfraz} hasta={E6}>
        <Cinetica desde={cDisfraz}><Titulo tam={64}>EL <span style={{ color: ROJO }}>DISFRAZ</span> FALLANDO</Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 6 · LABORATORIO OFICIAL ============ */}
      <Escena desde={E6} hasta={E7} dir={-1}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg,#16263F 0%,#101E33 60%,#0A1424 100%)`, opacity: f >= cLuz && f < cEdicion ? (Math.sin(f * 2.7) > 0.2 ? 1 : 0.45) : 1 }} />
        {/* pizarra */}
        <div style={{ position: "absolute", left: 130, top: 360, width: 820, height: 540, background: "#F2EFE6", border: "12px solid #5A4632", borderRadius: 16, overflow: "hidden", boxShadow: "0 24px 56px rgba(0,0,0,0.55)" }}>
          <div style={{ position: "absolute", left: 36, top: 26, fontFamily: "Figtree", fontWeight: 800, fontSize: 44, color: "#22384F", letterSpacing: 1 }}>EXPLICACIÓN OFICIAL</div>
          {/* bloques de compresión */}
          {f >= cCompresion && Array.from({ length: 24 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 50 + (i % 6) * 122, top: 110 + Math.floor(i / 6) * 92, width: 104, height: 76, background: i % 3 ? "rgba(46,122,234,0.55)" : "rgba(46,230,168,0.55)", border: "3px solid rgba(20,30,50,0.35)" }} />
          ))}
          {/* línea de edición */}
          {f >= cEdicion && (
            <div style={{ position: "absolute", left: 46, right: 46, bottom: 34, height: 66, background: "#14213D", borderRadius: 10 }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{ position: "absolute", left: 14 + i * 178, top: 13, width: 160, height: 40, background: i % 2 ? AZUL : "#1C4E8A", borderRadius: 6 }} />
              ))}
              <div style={{ position: "absolute", left: 14 + rampa(f, cEdicion, cCerebro) * 680, top: -8, width: 5, height: 82, background: ROJO }} />
            </div>
          )}
          {/* patrón de caras */}
          {f >= cCaras && Array.from({ length: 6 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 70 + (i % 3) * 250, top: 116 + Math.floor(i / 3) * 196, width: 124, height: 124, borderRadius: "50%", border: `6px dashed ${AZUL}`, opacity: 0.9 }}>
              <div style={{ position: "absolute", left: 28, top: 42, width: 16, height: 16, borderRadius: 999, background: AZUL }} />
              <div style={{ position: "absolute", left: 78, top: 42, width: 16, height: 16, borderRadius: 999, background: AZUL }} />
              <div style={{ position: "absolute", left: 36, top: 80, width: 52, height: 24, borderBottom: `6px solid ${AZUL}`, borderRadius: "0 0 40px 40px" }} />
            </div>
          ))}
          {/* Duda dibuja un reptil encima; Oficial lo borra */}
          {f >= cCerebro && (
            <svg style={{ position: "absolute", right: 36, top: 96, opacity: 1 - rampa(f, cCaras + 40, cCaras + 90) }} width={210} height={240} viewBox="0 0 210 240">
              <path d="M105 16 Q160 16 168 76 Q172 112 154 140 L186 196 L150 176 L146 224 L64 224 L60 176 L24 196 L56 140 Q38 112 42 76 Q50 16 105 16 Z" fill="none" stroke="#0E7A55" strokeWidth={7} strokeLinejoin="round" />
              <ellipse cx="82" cy="78" rx="10" ry="19" fill="#0E7A55" />
              <ellipse cx="128" cy="78" rx="10" ry="19" fill="#0E7A55" />
              <path d="M146 224 Q204 216 200 160" fill="none" stroke="#0E7A55" strokeWidth={7} strokeLinecap="round" />
            </svg>
          )}
        </div>
        {/* lámpara que parpadea en "mala luz" */}
        <div style={{ position: "absolute", left: 470, top: 330, width: 140, height: 26, borderRadius: 13, background: "#FFE9A8", boxShadow: `0 0 ${f >= cLuz && f < cEdicion && Math.sin(f * 2.7) <= 0.2 ? 8 : 70}px rgba(255,233,168,0.9)`, opacity: f >= cLuz && f < cEdicion && Math.sin(f * 2.7) <= 0.2 ? 0.35 : 1 }} />
        <div style={{ position: "absolute", left: 0, top: 1128, width: 1080, height: 120, background: "#0E1A2E", borderTop: "5px solid #24405F" }} />
        {/* Oficial explica señalando la pizarra; Duda bosteza y niega */}
        <Perso x={636} esc={1.4} rot={-4}>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}><Oficial escala={1.4} /></div>
        </Perso>
        <Perso x={116} esc={1.4} rot={4 + Math.sin(f / 8) * 3}>
          <div style={{ transform: `translateY(${bobD + pulso(f, cCompresion, cLuz) * 12}px) scale(${respira})` }}><Duda escala={1.4} /></div>
        </Perso>
        {/* v4 CIENTÍFICA: explica con el puntero y borra molesta el reptil de Duda */}
        <Perso x={336 + rampa(f, cCerebro, cCaras) * 150} esc={1.32} rot={-3 + Math.sin(f / 7) * 2 - pulso(f, cCerebro, cCaras + 90) * 5}>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}>
            <Cientifica escala={1.32} brazoDer={f >= cCerebro && f < cCaras + 90 ? -58 + Math.sin(f * 1.8) * 26 : -44} expresion={f >= cCerebro && f < cCaras + 90 ? "molesta" : "serio"} />
          </div>
        </Perso>
        {f >= cCerebro && f < cCaras + 90 && (
          <div style={{ position: "absolute", left: 806 + Math.sin(f * 1.8) * 44, top: 492 + Math.cos(f * 1.8) * 30, width: 74, height: 36, background: "#5A4632", border: `4px solid ${TRAZO}`, borderRadius: 8, transform: `rotate(${Math.sin(f * 1.8) * 16}deg)`, zIndex: 5 }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 12, background: "#2A2A32" }} />
          </div>
        )}
        {f >= cCompresion && f < cEdicion && <div style={{ position: "absolute", left: 330, top: 742, fontFamily: "Figtree", fontWeight: 800, fontSize: 54, color: "#BFD8FF", transform: `translateY(${(-pulso(f, cCompresion, cLuz) * 44).toFixed(1)}px)`, opacity: pulso(f, cCompresion, cLuz) }}>z z z</div>}
      </Escena>
      <Titular desde={cOficial} hasta={E7}>
        <Cinetica desde={cOficial}><Titulo tam={66} color={AZUL}>VERSIÓN OFICIAL</Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 7 · SALA DE EVIDENCIAS VACÍA ============ */}
      <Escena desde={E7} hasta={E8}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1E2A3A 0%,#16202E 60%,#0D141F 100%)" }} />
        {/* estantes vacíos */}
        {[392, 612, 832].map((y, r) => (
          <div key={r}>
            <div style={{ position: "absolute", left: 70, top: y + 168, width: 940, height: 20, background: "#3A4A63", border: `4px solid ${TRAZO}` }} />
            {[120, 470, 820].map((x, c) => (
              <div key={c} style={{ position: "absolute", left: x, top: y + 62, width: 150, height: 106, background: "#8A6F45", border: `4px solid ${TRAZO}`, borderRadius: 6 }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 26, background: "#75592F", borderBottom: `3px solid ${TRAZO}` }} />
                <div style={{ position: "absolute", left: 38, top: 44, fontFamily: "Figtree", fontWeight: 800, fontSize: 30, color: "rgba(30,20,8,0.75)" }}>VACÍA</div>
              </div>
            ))}
          </div>
        ))}
        <div style={{ position: "absolute", left: 0, top: 1128, width: 1080, height: 120, background: "#111A28", borderTop: "5px solid #2C3E5A" }} />
        {/* v4 ARCHIVERO: entrega la caja vacía empujándola y se encoge de hombros */}
        <Perso x={462 - pulso(f, cPrueba, cNada) * 30} esc={1.28} rot={3 + pulso(f, E7, E7 + 50) * 6}>
          <div style={{ transform: `translateY(${bobO - pulso(f, cPrueba, cNada) * 14}px) scale(${respira})` }}>
            <Archivero escala={1.28} hombros={pulso(f, cPrueba, cNada)} />
          </div>
        </Perso>
        {/* caja abierta frente a Duda: busca con la lupa dentro */}
        <div style={{ position: "absolute", left: 392, top: 1024, width: 250, height: 150, background: "#8A6F45", border: `5px solid ${TRAZO}`, borderRadius: 8, transform: `translateX(${((1 - rampa(f, E7 + 6, E7 + 56)) * 210).toFixed(1)}px)` }}>
          <div style={{ position: "absolute", left: -64, top: -34, width: 130, height: 40, background: "#75592F", border: `4px solid ${TRAZO}`, transform: "rotate(-24deg)", transformOrigin: "right center" }} />
          <div style={{ position: "absolute", right: -64, top: -34, width: 130, height: 40, background: "#75592F", border: `4px solid ${TRAZO}`, transform: "rotate(24deg)", transformOrigin: "left center" }} />
          <div style={{ position: "absolute", inset: 14, background: "#4A3A20", borderRadius: 5 }} />
        </div>
        <Perso x={116} esc={1.4} rot={9}>
          <div style={{ transform: `translateY(${bobD + 18}px) scale(${respira})` }}><Duda escala={1.4} /></div>
        </Perso>
        {/* Oficial brazos cruzados (pose cerrada: inclinado, carpeta al frente) */}
        <Perso x={668} esc={1.4} rot={-2}>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}><Oficial escala={1.4} /></div>
        </Perso>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center" }}>
          <Sello texto="SIN PRUEBAS" desde={cNada - 26} color={AZUL} />
        </div>
      </Escena>
      <Titular desde={cPrueba} hasta={E8}>
        <Cinetica desde={cPrueba}><Titulo tam={66}>¿Y LA <span style={{ color: AZUL }}>PRUEBA</span>?</Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 8 · CRISTAL DE LA ÉLITE ============ */}
      <Escena desde={E8} hasta={E9} dir={-1}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0A1A14 0%,#07130E 60%,#040B08 100%)" }} />
        {/* muro de cristal con siluetas detrás */}
        <div style={{ position: "absolute", left: 70, top: 360, width: 940, height: 660, background: "linear-gradient(165deg,rgba(120,220,190,0.16),rgba(30,80,60,0.30) 55%,rgba(10,35,25,0.45))", border: "10px solid #2E5A48", borderRadius: 20, overflow: "hidden" }}>
          <Trajeado x={90} sueloY={640} esc={0.92} tono="#101C16" />
          <Trajeado x={380} sueloY={640} esc={1.0} ojoReptil={rampa(f, cElite, cElite + 60)} tono="#0C1712" />
          <Trajeado x={680} sueloY={640} esc={0.92} tono="#101C16" />
          <div style={{ position: "absolute", left: 0, top: 60 }}><SombraReptil x={-360 + rampa(f, cEsconderia, E9 - 40) * 1420} opacidad={0.9} /></div>
          <div style={{ position: "absolute", left: -120, top: -60, width: 300, height: 820, background: "linear-gradient(100deg,transparent,rgba(255,255,255,0.20),transparent)", transform: "rotate(15deg)" }} />
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 232 + i * 238, top: 0, width: 8, height: 660, background: "rgba(160,240,210,0.28)" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, top: 1128, width: 1080, height: 120, background: "#081711", borderTop: "5px solid #1E4D38" }} />
        {/* Duda empuja a Oficial hacia el cristal; Oficial se resiste */}
        <Perso x={130 + pulso(f, cEsconderia - 10, cElite + 90) * 170} esc={1.4} rot={6 + pulso(f, cEsconderia - 10, cElite + 90) * 7}>
          <div style={{ transform: `translateY(${bobD}px) scale(${respira})` }}><Duda escala={1.4} /></div>
        </Perso>
        <Perso x={620 + pulso(f, cEsconderia, cElite + 100) * 120} esc={1.4} rot={-5 - pulso(f, cEsconderia, cElite + 100) * 9}>
          <div style={{ transform: `translateY(${bobO - pulso(f, cEsconderia, cElite + 100) * 16}px) scale(${respira})` }}><Oficial escala={1.4} /></div>
        </Perso>
      </Escena>
      <Titular desde={cElite} hasta={E9}>
        <Cinetica desde={cElite}><Titulo tam={62}>LA <span style={{ color: VERDE }}>ÉLITE</span> QUE CONTROLA TODO</Titulo></Cinetica>
      </Titular>

      {/* ============ ESC 9+10 · AZOTEA: contador y cierre ============ */}
      <Escena desde={E9} hasta={FIN}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0A1430 0%,#12204A 48%,#1B2A52 62%,#0D1526 100%)" }} />
        <Estrellas n={52} hasta={560} />
        <div style={{ position: "absolute", left: 856, top: 330, width: 104, height: 104, borderRadius: 999, background: "radial-gradient(circle at 38% 34%, #FFF6D8, #D9C48F)", boxShadow: "0 0 80px rgba(255,240,190,0.6)" }} />
        {/* ciudad */}
        {[0, 170, 350, 560, 730, 900].map((x, i) => (
          <div key={i} style={{ position: "absolute", left: x, top: 640 + (i % 3) * 70, width: 180, height: 500, background: "#0E1830", border: "4px solid #22345E" }}>
            {Array.from({ length: 15 }, (_, j) => {
              const ventanaSilueta = i === 2 && j === 4;
              const apagada = ventanaSilueta && f >= S(77.5);
              return (
                <div key={j} style={{ position: "absolute", left: 18 + (j % 3) * 54, top: 24 + Math.floor(j / 3) * 88, width: 36, height: 52, background: apagada ? "#050B08" : (j + i) % 3 ? "rgba(255,214,120,0.85)" : "rgba(110,150,210,0.4)", overflow: "hidden" }}>
                  {apagada && (
                    <>
                      <div style={{ position: "absolute", left: 6, top: 16, width: 8, height: 15, borderRadius: "50%", background: "#B8F04D", boxShadow: "0 0 12px #B8F04D" }} />
                      <div style={{ position: "absolute", left: 22, top: 16, width: 8, height: 15, borderRadius: "50%", background: "#B8F04D", boxShadow: "0 0 12px #B8F04D" }} />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {/* azotea */}
        <div style={{ position: "absolute", left: 0, top: 1108, width: 1080, height: 140, background: "#16223E", borderTop: "6px solid #2E4470" }} />
        <div style={{ position: "absolute", left: 60, top: 1036, width: 120, height: 74, background: "#1C2C4E", border: `4px solid ${TRAZO}` }} />
        <div style={{ position: "absolute", right: 70, top: 1052, width: 90, height: 58, background: "#1C2C4E", border: `4px solid ${TRAZO}` }} />
        {/* contador de seguidores */}
        {f < E10 + 30 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", fontFamily: "Figtree", fontWeight: 800, fontSize: 128, color: VERDE, textShadow: `0 0 54px ${VERDE}99, 0 6px 0 rgba(0,0,0,0.55)` }}>
            {contador.toFixed(1)} M
          </div>
        )}
        {/* ambos miran la ciudad y al final a cámara */}
        <Perso x={170} esc={1.42} rot={3 - rampa(f, S(77.5), S(79)) * 3}>
          <div style={{ transform: `translateY(${bobD}px) scale(${respira})` }}><Duda escala={1.42} /></div>
        </Perso>
        <Perso x={620} esc={1.42} rot={-3 + rampa(f, S(77.5), S(79)) * 3}>
          <div style={{ transform: `translateY(${bobO}px) scale(${respira})` }}><Oficial escala={1.42} /></div>
        </Perso>
        {/* v4 MULTITUD de seguidores con celulares: graban, saltan con el contador y reaccionan a la ventana */}
        <Perso x={424 - pulso(f, S(77.5), S(79.5)) * 26} sueloY={1272} esc={0.92} rot={-3 - pulso(f, S(77.5), S(79.5)) * 7}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 6)) * (f < E10 ? 15 : 6)}px)` }}>
            <Fan escala={0.92} variante={1} brazoDer={f >= S(77.5) ? -118 : -88} expresion={f >= S(77.5) ? "sorpresa" : "sonrisa"} />
          </div>
        </Perso>
        <Perso x={540 - pulso(f, S(77.5), S(79.5)) * 58} sueloY={1276} esc={0.96} rot={3 - pulso(f, S(77.5), S(79.5)) * 9}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 6 + 2)) * (f < E10 ? 17 : 6)}px)` }}>
            <Fan escala={0.96} variante={2} brazoDer={f >= S(77.5) ? -124 : -92} expresion={f >= S(77.5) ? "sorpresa" : "sonrisa"} />
          </div>
        </Perso>
        <Perso x={852 + pulso(f, S(77.5), S(79.5)) * 26} sueloY={1272} esc={0.92} rot={4 + pulso(f, S(77.5), S(79.5)) * 6}>
          <div style={{ transform: `translateY(${-Math.abs(Math.sin(f / 6 + 4)) * (f < E10 ? 14 : 6)}px)` }}>
            <Fan escala={0.92} variante={3} brazoDer={f >= S(77.5) ? -112 : -84} expresion={f >= S(77.5) ? "sorpresa" : "sonrisa"} />
          </div>
        </Perso>
        {f >= S(77.5) && f < cImaginacion + 40 && (
          <div style={{ position: "absolute", left: 500, top: 700, fontFamily: "Figtree", fontWeight: 800, fontSize: 84, color: AMBAR, textShadow: `0 0 32px ${AMBAR}88` }}>!</div>
        )}
      </Escena>
      <Titular desde={cMillones} hasta={E10}>
        <Cinetica desde={cMillones}><Titulo tam={64}><span style={{ color: VERDE }}>MILLONES</span> DE SEGUIDORES</Titulo></Cinetica>
      </Titular>
      <Titular desde={S(75.46)} hasta={FIN}>
        <Cinetica desde={S(75.46)}><Titulo tam={64}>¿REPTILIANOS O</Titulo></Cinetica>
        <Cinetica desde={cImaginacion}><Titulo tam={64} color={VERDE}>PURA IMAGINACIÓN?</Titulo></Cinetica>
        {f >= cCuenteme && (
          <div style={{ marginTop: 8, transform: `scale(${(1 + 0.05 * Math.sin(f / 9)).toFixed(3)})` }}>
            <Chip texto="CUÉNTEME 👇" />
          </div>
        )}
      </Titular>

    </AbsoluteFill>
  );
}
