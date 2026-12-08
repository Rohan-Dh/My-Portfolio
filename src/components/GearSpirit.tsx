import { useEffect, useId, useRef, useState } from "react";
import { useMotionPref } from "@/hooks/use-motion-pref";

/** Original vector fan art. Each mode has its own silhouette; no downloaded character assets. */
function GearFive() {
  const id = useId().replace(/:/g, "");
  const paint = (name: string) => `url(#${id}-${name})`;
  return <svg className="spirit-art spirit-five" viewBox="0 0 420 380" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-cloth`} x1="0" y1="0" x2=".85" y2="1">
        <stop stopColor="#fffef9" /><stop offset=".55" stopColor="#f0edf5" /><stop offset="1" stopColor="#bab4cb" />
      </linearGradient>
      <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="1" y2=".8">
        <stop stopColor="#ffe5cb" /><stop offset=".6" stopColor="#edc4a6" /><stop offset="1" stopColor="#c58e76" />
      </linearGradient>
      <linearGradient id={`${id}-sash`} x1="0" y1="0" x2=".4" y2="1">
        <stop stopColor="#d3bbff" /><stop offset=".5" stopColor="#ad88e7" /><stop offset="1" stopColor="#70529b" />
      </linearGradient>
    </defs>
    {/* Shoulder steam is a continuous ribbon, with a separate foreground curl. */}
    <g className="spirit-steam" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M156 206C112 222 85 194 94 170C101 151 126 154 126 168C126 180 109 181 109 169M152 137C115 132 115 97 139 91C159 85 165 109 151 112C140 115 135 104 142 99M255 121C296 137 335 106 326 78C320 58 296 61 299 76C302 88 314 84 313 77M327 138C366 130 377 150 366 165C356 177 343 164 351 158" stroke="#aca3bd" strokeWidth="11" />
      <path d="M156 203C112 219 85 191 94 167C101 148 126 151 126 165C126 177 109 178 109 166M152 134C115 129 115 94 139 88C159 82 165 106 151 109C140 112 135 101 142 96M255 118C296 134 335 103 326 75C320 55 296 58 299 73C302 85 314 81 313 74M327 135C366 127 377 147 366 162C356 174 343 161 351 155" stroke="#fffdf7" strokeWidth="8" />
    </g>
    <g className="spirit-body" stroke="var(--spirit-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Bare lower legs, ankles and sandals; the lifted leg completes the running arc. */}
      <path d="M239 255C253 253 267 265 278 266C287 264 293 250 303 241L315 249C307 270 293 290 278 289C257 287 245 277 231 272Z" fill={paint("skin")} />
      <path d="M276 278C289 277 297 264 303 253L309 252C305 272 293 288 279 287Z" fill="#bf8c78" stroke="none" opacity=".45" />
      <path d="M307 239Q311 229 317 232L324 240Q326 247 320 253L309 253Z" fill={paint("skin")} />
      <path d="M319 233Q324 227 329 233L333 244Q332 253 325 257L312 255L311 250L320 247Z" fill="#b69a6d" />
      <path d="M318 236L329 242L322 249L313 247" fill="none" stroke="#352c33" strokeWidth="4" />
      <path d="M324 234L328 237M325 248L330 246" fill="none" stroke="#edddbb" strokeWidth="1" />
      <path d="M175 261C162 278 157 287 164 302L177 328L165 340C151 325 143 304 143 290C143 274 151 262 155 252Z" fill={paint("skin")} />
      <path d="M151 284Q146 303 167 331L169 333L163 334Q142 307 146 289Z" fill="#bd8b77" stroke="none" opacity=".45" />
      <path d="M173 326Q180 338 174 345L160 349L139 348Q129 348 128 341Q129 337 137 338L156 335L163 328Z" fill={paint("skin")} />
      <path d="M128 344Q143 350 169 344L176 340L177 348Q161 357 131 352Q123 351 125 345Z" fill="#b69a6d" />
      <path d="M144 337L151 346L166 336M149 340L160 337" fill="none" stroke="#352c33" strokeWidth="4" />
      <path d="M130 342L130 346M135 341L135 345M140 341L140 345M132 350L168 350" fill="none" stroke="#6e5146" strokeWidth=".8" />
      {/* Loose shorts split at the crotch, with separate soft rolled cuffs. */}
      <path d="M184 209Q208 214 243 210L258 244L272 260Q264 276 247 280L212 249L192 266L179 279Q157 278 147 263L164 234Z" fill={paint("cloth")} />
      <path d="M211 224Q215 234 212 249M213 239L234 262M178 228L163 258M239 229L252 255M184 247L174 262" fill="none" stroke="#9990ac" strokeWidth="1.3" />
      <path d="M214 248L226 251L249 277L244 278Z" fill="#a8a0b8" stroke="none" opacity=".65" />
      <path d="M149 259Q152 254 157 259Q162 255 166 261Q172 258 176 265Q182 261 187 267L182 277Q176 284 171 279Q165 283 161 277Q154 279 153 273Q146 271 149 266Q145 262 149 259Z" fill="#fffdf7" />
      <path d="M245 269Q248 263 253 267Q256 260 262 264Q266 258 270 263L276 269Q274 276 269 275Q269 283 262 282Q258 289 253 284Q246 287 243 281Q238 276 245 269Z" fill="#fffdf7" />
      <path d="M155 265L159 268M165 268L168 272M175 271L177 275M249 275L253 278M260 272L262 277M268 268L270 271" fill="none" stroke="#c8c0d1" strokeWidth="1.2" />
      {/* Open shirt frames the torso, rather than filling it with a white blob. */}
      <path d="M203 115L203 129L184 139L185 187L193 211Q215 220 240 210L246 162L244 136L232 126L233 112Z" fill={paint("skin")} />
      <path d="M209 128L218 139L231 131M219 141L217 158M197 150Q205 145 215 150M223 150Q233 142 241 148M207 177L217 181L228 175M214 185L212 195M225 184L223 195M215 202L220 203" fill="none" stroke="#ad7d6c" strokeWidth="1.1" />
      <path d="M204 151L225 170M226 148L203 172" stroke="#b37c76" strokeWidth="4.4" />
      <path d="M205 151L223 168M225 150L205 171" stroke="#e2aaa0" strokeWidth="1.4" />
      <path d="M201 128Q183 127 172 139L159 162L172 179L183 169L173 204L184 218L199 212L193 193L197 163Z" fill={paint("cloth")} />
      <path d="M236 126Q250 124 260 132L277 114L288 132L272 160L257 159L260 182L251 215L237 214L242 190L239 167Z" fill={paint("cloth")} />
      <path d="M195 136L187 159L190 180M180 174L175 191M242 135L247 154L246 178M255 170L250 193M249 207L254 190" fill="none" stroke="#aaa2ba" strokeWidth="1.3" />
      <path d="M197 133L192 169L187 190L194 208L187 210L181 197L187 166Z" fill="#c1b9ce" stroke="none" opacity=".55" />
      <path d="M245 161L254 162L253 184L246 204L242 208Z" fill="#b4abc4" stroke="none" opacity=".55" />
      <circle cx="191" cy="158" r="1.7" fill="#e4d1aa" /><circle cx="187" cy="178" r="1.7" fill="#e4d1aa" /><circle cx="190" cy="199" r="1.7" fill="#e4d1aa" />
      {/* Bent left forearm and a hand resting across the ribs. */}
      <path d="M161 157Q153 160 150 174Q147 186 159 189L182 184L190 174L184 164L165 173Z" fill={paint("skin")} />
      <path d="M159 180Q167 181 182 175M155 170L158 176" fill="none" stroke="#b88974" strokeWidth="1" />
      <path d="M181 166L190 157Q194 152 197 155L194 162L204 156Q209 155 209 159L199 167L211 163Q216 165 211 169L201 174Q206 175 205 178Q201 182 194 181L182 183L177 176Z" fill={paint("skin")} />
      <path d="M188 166L194 162M192 171L199 167M192 176L201 174" fill="none" stroke="#b38370" strokeWidth=".9" />
      <path d="M158 153L172 162L167 174Q159 174 152 168Z" fill={paint("cloth")} />
      <path d="M157 157L169 164M158 163L166 167" fill="none" stroke="#bab1ca" strokeWidth="1" />
      {/* Raised arm and forehead hand follow a natural elbow-to-wrist chain. */}
      <path d="M274 121L289 99Q293 90 287 84L267 65L257 77L274 94L260 111Z" fill={paint("skin")} />
      <path d="M282 93L273 83M283 102L275 115" fill="none" stroke="#b88974" strokeWidth="1.2" />
      <path d="M269 112L284 120L278 135Q269 137 261 128Z" fill={paint("cloth")} />
      <path d="M269 120L280 126" fill="none" stroke="#b0a6c2" strokeWidth="1.2" />
      {/* Layered fabric folds and a flowing, asymmetrical violet sash. */}
      <g className="spirit-sash">
        <path d="M239 211C261 211 266 228 288 225C308 222 321 209 336 219L324 229L338 238C314 251 303 236 286 238C266 240 252 233 237 224Z" fill={paint("sash")} />
        <path d="M258 222C279 241 302 218 320 228L326 231C306 225 282 248 258 228Z" fill="#6f5097" stroke="none" opacity=".6" />
        <path d="M181 208Q208 218 242 207L247 222Q213 233 181 222Z" fill={paint("sash")} />
        <path d="M186 216Q210 223 238 215M188 222Q208 229 232 222" fill="none" stroke="#e1ceff" strokeWidth="1.1" />
        <path d="M235 211Q244 207 249 215L245 225Q239 228 234 222Z" fill={paint("sash")} />
      </g>
      <g className="spirit-head">
        <path d="M204 77Q204 67 223 66Q245 65 250 83L246 106Q241 120 225 127Q211 124 203 110L199 91Z" fill={paint("skin")} />
        <path d="M247 86Q257 82 257 93Q257 104 246 104M250 91Q254 89 252 96" fill={paint("skin")} />
        <path d="M238 112L231 122L223 123Q214 118 211 112" fill="#bf8d78" stroke="none" opacity=".35" />
        {/* Hair sweeps upward in flame/cloud locks, with negative spaces between curls. */}
        <path d="M204 98Q189 92 193 77Q180 78 179 67Q164 59 177 47Q169 34 187 30Q187 16 202 20Q211 8 222 19Q235 17 238 5Q247 12 244 24Q260 15 266 26Q278 24 281 35Q295 33 299 24Q305 43 291 52Q304 58 295 71Q283 80 271 74Q272 89 257 94L247 100L246 82Q237 84 235 70Q230 83 216 79Q217 91 204 98Z" fill={paint("cloth")} />
        <path d="M199 72Q185 65 193 55Q203 49 205 59Q205 65 199 63M217 49Q209 40 217 33Q225 29 227 37Q227 44 221 42M247 47Q238 36 247 31Q254 28 256 35Q257 41 251 39M267 67Q281 69 283 58Q281 50 275 54M183 44Q184 37 192 37M239 62Q247 68 256 59" fill="none" stroke="#aaa1b9" strokeWidth="1.4" />
        <path d="M194 75Q188 69 190 64M230 27Q236 21 238 14M287 43L294 38M259 78L262 72" fill="none" stroke="#fffefb" strokeWidth="3" />
        {/* Curled brows, closed laughing eyes and the stitched scar below the left eye. */}
        <path d="M205 86Q204 79 212 80Q219 81 215 86Q212 89 209 85M228 84Q227 76 235 77Q244 80 237 84" fill="none" stroke="#fffef8" strokeWidth="3.5" />
        <path d="M205 93Q209 88 215 91M228 90Q233 85 240 89" fill="none" strokeWidth="1.8" />
        <path d="M218 92L216 98L220 100M205 99L214 101M207 97L207 102M211 98L211 103" fill="none" strokeWidth=".9" />
        <path d="M208 104Q223 112 242 100Q239 119 227 122Q216 122 208 104Z" fill="#3c2431" />
        <path d="M211 106Q225 111 239 103L236 110Q226 116 215 112Z" fill="#fffdf7" stroke="none" />
        <path d="M221 119Q225 114 233 117L228 120Z" fill="#d68c9c" stroke="none" />
        <path d="M214 106L215 111M220 108L220 113M226 108L226 113M232 106L232 111" fill="none" stroke="#bbaab0" strokeWidth=".5" />
      </g>
      {/* Forehead fingers overlap the hair, with individual knuckles and a thumb. */}
      <path d="M269 68L259 59L246 54Q241 53 239 56Q238 59 244 61L249 64L238 62Q232 62 233 66L246 70L233 69Q229 69 230 73L245 77L236 76Q231 77 234 80L250 84Q257 84 261 77L266 77Z" fill={paint("skin")} />
      <path d="M249 64L254 67M246 70L251 72M245 77L250 78M257 62L260 67" fill="none" stroke="#b38370" strokeWidth=".9" />
    </g>
    <g className="spirit-steam" fill="none" strokeLinecap="round">
      <path d="M143 135C112 143 105 168 124 181C145 196 170 179 161 166C155 157 143 163 148 169M261 175C293 190 329 182 332 159C334 141 313 137 308 150C304 163 319 168 322 158M132 287C110 288 93 281 98 269C102 260 114 267 108 272" stroke="#ada3bd" strokeWidth="11" />
      <path d="M143 132C112 140 105 165 124 178C145 193 170 176 161 163C155 154 143 160 148 166M261 172C293 187 329 179 332 156C334 138 313 134 308 147C304 160 319 165 322 155M132 284C110 285 93 278 98 266C102 257 114 264 108 269" stroke="#fffdf7" strokeWidth="8" />
    </g>
    <g className="spirit-impact" fill="none" stroke="hsl(var(--gear-accent))" strokeWidth="2" strokeLinecap="round"><path d="M106 54L119 69M321 28L313 46M357 218L375 222M100 327L85 339" /><circle cx="218" cy="187" r="166" strokeDasharray="2 20" /></g>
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
