import { useEffect, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";

/** Original vector fan art. Each mode has its own silhouette; no downloaded character assets. */
function GearFive() {
  return <svg className="spirit-art spirit-five" viewBox="0 0 420 340" aria-hidden="true" focusable="false">
    <g className="spirit-steam" fill="none" stroke="var(--spirit-paper)" strokeWidth="9" strokeLinecap="round">
      <path d="M114 264C51 249 67 215 92 221C116 227 100 248 82 232M309 234C378 227 375 173 344 183C319 190 342 215 355 195" />
      <path d="M113 170C54 153 66 99 95 110C118 118 97 140 84 121M298 112C332 89 344 55 318 49C293 43 293 68 311 68" />
    </g>
    <g className="spirit-body" stroke="var(--spirit-ink)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M174 239Q167 276 147 279L126 299Q125 310 146 310L180 290L202 252M227 246L253 285L282 301Q297 306 302 294L279 270L267 233" fill="var(--spirit-paper)" />
      <path d="M136 290L167 281M270 279L290 288" fill="none" />
      <path d="M171 199L163 247Q180 261 207 250Q231 263 269 247L257 196Z" fill="var(--spirit-paper)" />
      <path d="M162 240Q172 235 181 241T201 241M230 242Q243 236 252 242T270 240" fill="none" strokeWidth="7" stroke="var(--spirit-paper)" />
      <path d="M158 137Q132 148 143 189L170 213L259 211Q286 190 274 148L249 129Z" fill="var(--spirit-paper)" />
      <path d="M199 132L189 182L215 211L238 171L225 129" fill="var(--spirit-face)" />
      <path d="M207 171L216 182L225 170M213 183L209 194M225 182L228 193" fill="none" strokeWidth="2" />
      <path d="M164 201Q211 211 262 197L264 215Q212 227 165 216Z" fill="hsl(var(--gear-accent))" />
      <path d="M258 207Q295 192 315 213L285 224L305 244Q273 246 253 216" fill="hsl(var(--gear-accent))" />
      <path d="M155 146Q128 136 117 157Q111 178 146 183L165 165M257 148Q280 148 288 131L271 112L251 131" fill="var(--spirit-paper)" />
      <path d="M274 129Q253 121 248 107Q248 96 258 99L266 106Q258 88 268 88Q278 92 282 106Q279 85 289 90L300 114Q304 128 289 138Z" fill="var(--spirit-face)" />
      <g className="spirit-head">
        <path d="M166 80Q160 122 186 143Q211 157 239 130Q254 108 246 79Z" fill="var(--spirit-face)" />
        <path d="M165 106Q149 95 151 80Q134 77 142 60Q133 43 152 38Q147 20 167 23Q178 5 194 20Q209 6 222 22Q242 8 252 28Q277 23 271 45Q292 54 275 70Q278 88 255 90L244 72Q224 88 209 69Q197 86 184 72Q181 94 165 106Z" fill="var(--spirit-paper)" />
        <path d="M160 58Q174 38 189 53Q185 66 176 61M220 42Q233 25 244 40Q246 51 235 48M204 28Q213 33 207 42" fill="none" strokeWidth="2.5" />
        <path d="M177 103Q185 94 192 100M218 99Q228 91 235 101" fill="none" />
        <path d="M184 111Q206 122 232 109Q225 143 204 140Q187 137 184 111Z" fill="var(--spirit-ink)" />
        <path d="M187 114Q207 123 228 113L223 122Q207 130 191 122Z" fill="var(--spirit-paper)" stroke="none" />
        <path d="M195 133Q206 126 217 133" fill="none" stroke="hsl(var(--gear-accent))" strokeWidth="4" />
        <path d="M179 109L188 112M181 105L181 114M185 107L184 115" fill="none" strokeWidth="1.5" />
      </g>
      <path d="M130 151C109 147 107 122 128 122C131 99 157 104 160 119C174 112 189 125 180 139C175 147 162 143 164 135M259 138C278 153 307 146 304 126C329 132 344 112 328 98C343 78 316 68 307 85" fill="none" stroke="var(--spirit-paper)" strokeWidth="15" />
    </g>
    <g className="spirit-impact" fill="none" stroke="hsl(var(--gear-accent))" strokeWidth="3" strokeLinecap="round"><path d="M80 51L99 72M311 19L301 44M345 138L372 132M95 290L76 303" /><circle cx="210" cy="165" r="140" strokeDasharray="2 18" /></g>
  </svg>;
}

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
        <div className="gear-spirit-caption"><span className="spirit-five-copy">05 / Liberation</span><span className="spirit-four-copy">04 / Boundman</span><span>Tap for a little chaos</span></div>
      </div>
      <button type="button" className="gear-spirit-figure" aria-label="Animate the Gear spirit" disabled={!motion} onClick={bounce}><GearFive /><GearFour /></button>
    </div>
  </aside>;
}
