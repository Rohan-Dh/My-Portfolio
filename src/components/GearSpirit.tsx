import { useEffect, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";
import LuffyArt from "./LuffyArt";

/** Gear 4 stays vector art; Gear 5 preserves the owner's exact 2D reference. */
function GearFour() {
  return <svg className="spirit-art spirit-four" viewBox="0 0 420 340" aria-hidden="true" focusable="false">
    <g className="spirit-steam" fill="none" stroke="var(--spirit-paper)" strokeWidth="10" strokeLinecap="round"><path d="M105 224C50 220 57 158 84 168C112 179 80 198 74 181M311 192C380 190 365 108 336 124C315 137 347 154 350 135M138 86C97 79 106 35 132 45M277 70C312 42 331 71 314 87" /></g>
    <g className="spirit-body" stroke="var(--spirit-ink)" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M174 255L154 281L132 293Q124 307 144 309L181 289L198 263M236 257L254 288L284 306Q302 309 298 294L277 278L261 250" fill="var(--spirit-ink)" />
      <path d="M143 300L166 289M274 289L290 300" fill="none" stroke="hsl(var(--gear-accent))" strokeWidth="6" />
      <path d="M162 217L155 262Q181 275 208 258Q231 274 267 256L258 215Z" fill="hsl(var(--gear-accent))" />
      <path d="M156 255L189 260M234 259L268 249" fill="none" stroke="var(--spirit-paper)" strokeWidth="10" />
      <path d="M155 111Q123 130 141 187Q145 220 166 232L258 229Q284 207 282 167Q281 118 251 107Z" fill="var(--spirit-face)" />
      <path d="M146 151Q180 130 207 155Q235 127 274 151M157 185Q179 173 197 189M218 189Q239 175 267 184" fill="none" strokeWidth="3" />
      <path d="M193 177L224 212M221 177L192 211" stroke="hsl(var(--gear-accent))" strokeWidth="8" />
      <path d="M145 122Q111 102 89 133Q71 159 91 187Q118 209 147 185L167 157Z" fill="var(--spirit-ink)" />
      <path d="M275 122Q308 101 332 129Q354 154 334 183Q311 208 279 185L258 154Z" fill="var(--spirit-ink)" />
      <path d="M95 143Q116 119 135 144Q143 161 121 177M284 145Q308 120 326 144Q333 161 309 181" fill="none" stroke="hsl(var(--gear-accent))" strokeWidth="7" />
      <path d="M94 157L114 141M111 178L131 161M291 159L310 141M307 178L329 160" stroke="hsl(var(--gear-accent))" strokeWidth="3" />
      <g className="spirit-head">
        <path d="M171 71Q163 115 189 130Q211 143 238 120Q252 99 243 69Z" fill="var(--spirit-face)" />
        <path d="M166 101L155 75L161 55L155 39L177 40L185 23L201 33L218 19L227 37L247 31L246 49L264 56L251 75L244 95L233 74L216 78L206 65L186 80L179 72Z" fill="var(--spirit-ink)" />
        <path d="M179 96L193 91M221 91L235 96" fill="none" strokeWidth="4" />
        <path d="M185 108Q206 118 233 105Q226 132 205 129Q190 128 185 108Z" fill="var(--spirit-paper)" />
        <path d="M190 117L226 115M180 100L186 104M180 102L180 108" fill="none" strokeWidth="1.5" />
      </g>
      <path d="M125 139C105 122 126 98 144 108C147 89 169 94 172 110M263 115C280 93 305 106 298 121C324 119 333 141 310 149" fill="none" stroke="var(--spirit-paper)" strokeWidth="14" />
    </g>
    <g className="spirit-impact" fill="none" stroke="hsl(var(--gear-accent))" strokeWidth="4"><path d="M66 83L93 108M334 58L317 87M345 234L368 250M83 262L60 277" /><circle cx="210" cy="168" r="146" strokeDasharray="3 19" /></g>
  </svg>;
}

export default function GearSpirit() {
  const root = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const { motion } = useMotionPref();
  const [running, setRunning] = useState(false);
  const [burst, setBurst] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el || !motion) { setRunning(false); setBurst(false); return; }
    const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(timer.current); };
  }, [motion]);
  const bounce = () => { if (!motion) return; setBurst(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setBurst(false), 850); };
  return <aside ref={root} className="gear-spirit" data-running={running} data-burst={burst} aria-label="One Piece inspired theme artwork">
    <div className="gear-spirit-inner">
      <div className="gear-spirit-copy">
        <span className="gear-chapter"><i />A different kind of energy</span>
        <p className="spirit-five-copy">A little more<br /><em>freedom.</em></p>
        <p className="spirit-four-copy">A little more<br /><em>impact.</em></p>
        <div className="gear-spirit-caption"><span className="spirit-five-copy">05 / Liberation</span><span className="spirit-four-copy">04 / Boundman</span><span className="spirit-four-copy">Tap for a little chaos</span></div>
      </div>
      <div className="gear-spirit-stage"><LuffyArt visible={running} /><button type="button" className="gear-spirit-figure spirit-four" aria-label="Animate the Gear spirit" disabled={!motion} onClick={bounce}><GearFour /></button></div>
    </div>
  </aside>;
}
