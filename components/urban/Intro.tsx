"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Small entry sequence. No greetings cycle: it opens straight on "Khamma Ghani" with the Urban Pulse logo floating
 * in 3D above it (it tilts toward the pointer). Click the pill, press a key, or wait a few seconds to enter.
 */
export default function Intro() {
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");
  const tilt = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.style.overflow = phase === "done" ? "" : "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [phase]);

  const enter = () => setPhase((p) => (p === "in" ? "out" : p));

  useEffect(() => {
    const t = setTimeout(enter, 5200);
    const k = () => enter();
    window.addEventListener("keydown", k);
    return () => { clearTimeout(t); window.removeEventListener("keydown", k); };
  }, []);

  useEffect(() => {
    if (phase !== "out") return;
    const t = setTimeout(() => setPhase("done"), 900);
    return () => clearTimeout(t);
  }, [phase]);

  const onMove = (e: React.PointerEvent) => {
    const el = tilt.current;
    if (!el) return;
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    el.style.setProperty("--ry", `${x * 28}deg`);
    el.style.setProperty("--rx", `${-y * 18}deg`);
  };

  if (phase === "done") return null;

  return (
    <div
      className={`upi ${phase === "out" ? "upi--out" : ""}`}
      onPointerMove={onMove}
      role="dialog"
      aria-label="Welcome"
    >
      <div className="upi-stage">
        <div className="upi-logo" ref={tilt}>
          <i className="upi-ring" />
          <i className="upi-ring upi-ring--2" />
          {/* a short stack of the logo gives it real depth as it tilts */}
          {Array.from({ length: 10 }).map((_, i) => (
            <img key={i} src="/dashboard/assets/logo-icon.png" alt={i === 9 ? "Urban Pulse" : ""} aria-hidden={i !== 9} style={{ transform: `translateZ(${(i - 5) * 3}px)`, opacity: i === 9 ? 1 : 0.55 }} />
          ))}
        </div>
        <button className="upi-btn" onClick={enter}>
          <span>Khamma Ghani.</span>
        </button>
        <img className="upi-word" src="/dashboard/assets/logo.png" alt="" aria-hidden />
        <p className="upi-hint">click to enter</p>
      </div>
      <style>{css}</style>
    </div>
  );
}

const css = `
.upi{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;
  background:linear-gradient(116deg,rgba(73,48,37,.35),transparent 43%,rgba(162,101,63,.24) 76%),linear-gradient(0deg,rgba(53,33,25,.34),transparent 58%),#ab8e76;
  transition:opacity .8s ease, transform .9s cubic-bezier(.7,0,.2,1);}
.upi--out{opacity:0;transform:scale(1.06);pointer-events:none}
.upi-stage{display:flex;flex-direction:column;align-items:center;gap:22px;padding:24px;text-align:center}
.upi-logo{--rx:0deg;--ry:0deg;position:relative;width:clamp(110px,16vw,170px);aspect-ratio:130/215;perspective:900px;transform-style:preserve-3d;
  transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .18s ease-out;animation:upi-pop 1s cubic-bezier(.2,1.2,.3,1) both, upi-float 4.2s ease-in-out 1s infinite}
.upi-logo img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 24px rgba(35,21,14,.3))}
.upi-ring{position:absolute;left:50%;top:50%;width:230%;aspect-ratio:1;border-radius:50%;border:1px solid rgba(255,246,233,.55);transform:translate(-50%,-50%) translateZ(-30px) scale(.4);opacity:0;animation:upi-ring 2.4s ease-out .5s infinite}
.upi-ring--2{animation-delay:1.7s}
.upi-btn{cursor:pointer;border:1px solid rgba(255,250,245,.45);color:#fffaf5;background:rgba(38,30,27,.82);backdrop-filter:blur(14px) saturate(1.3);
  padding:16px 34px;border-radius:999px;font:600 clamp(18px,2.2vw,24px)/1 var(--font-sans),Inter,system-ui,sans-serif;letter-spacing:-.01em;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 16px 36px rgba(35,21,14,.38);animation:upi-rise .8s ease .7s both;transition:transform .25s ease,background .25s ease}
.upi-btn:hover{transform:translateY(-2px) scale(1.03);background:#261e1b}
.upi-word{height:clamp(26px,3.2vw,38px);width:auto;opacity:.9;animation:upi-rise .8s ease 1s both}
.upi-hint{margin:0;font:500 11px/1 var(--font-sans),Inter,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:rgba(37,32,30,.6);animation:upi-rise .8s ease 1.3s both}
@keyframes upi-pop{from{opacity:0;transform:rotateX(60deg) rotateY(-90deg) scale(.5)}to{opacity:1;transform:rotateX(var(--rx)) rotateY(var(--ry)) scale(1)}}
@keyframes upi-float{50%{translate:0 -10px}}
@keyframes upi-ring{0%{opacity:.7;transform:translate(-50%,-50%) translateZ(-30px) scale(.4)}100%{opacity:0;transform:translate(-50%,-50%) translateZ(-30px) scale(1)}}
@keyframes upi-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.upi-logo,.upi-ring,.upi-btn,.upi-word,.upi-hint{animation:none}}
`;
