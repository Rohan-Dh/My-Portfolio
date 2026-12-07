import { Braces, Cpu, GitBranch, Sparkles, Terminal } from "lucide-react";
import GrandLine from "./GrandLine";

export function DesktopScene({ layout }: { layout: string }) {
  return <div className="shore-desktop" data-layout={layout}>
    <div className="shore-desktop-bar"><span>arch / hyprland</span><span>● ● ●</span></div>
    <div className="shore-desktop-area">
      <div className="shore-window shore-window-terminal"><span><i />terminal</span><pre><b>rohan@arch</b>{"\n~ / dotfiles\n\n$ fastfetch\n  /\\    Arch Linux\n /  \\   Hyprland\n/____\\  Omarchy"}<i className="shore-terminal-cursor" /></pre></div>
      <div className="shore-window shore-window-editor"><span><i />hyprland.conf</span><div className="shore-code-lines"><i /><i /><i /><i /><i /></div></div>
      <div className="shore-window shore-window-files"><span><i />workspace</span><p>~/config<br />~/projects<br />~/experiments</p></div>
    </div>
    <div className="shore-desktop-dock"><Terminal /><Braces /><GitBranch /><span>01</span></div>
  </div>;
}

export function KeyboardScene({ lighting }: { lighting: number }) {
  return <div className="shore-keyboard-scene" data-lighting={lighting}>
    <span className="shore-switch-label">Hall Effect · magnetic switches</span>
    <div className="shore-keyboard-board">
      {["esc", "1", "2", "3", "4", "tab", "Q", "W", "E", "R", "ctrl", "A", "S", "D", "F"].map((key) => <span key={key}>{key}</span>)}
      <span className="shore-spacebar">curiosity</span>
    </div>
  </div>;
}

export function MotorcycleScene() {
  return <div className="shore-motorcycle-scene"><span className="shore-scene-note">Two wheels. Plenty to explore.</span><svg viewBox="0 0 300 170" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" focusable="false">
    <path d="M14 143H286" className="shore-road" />
    <g className="shore-bike-wheel"><circle cx="69" cy="118" r="31" /><circle cx="69" cy="118" r="23" /><path d="M69 95V141M46 118H92M53 102L85 134M53 134L85 102" /></g>
    <g className="shore-bike-wheel"><circle cx="231" cy="118" r="31" /><circle cx="231" cy="118" r="23" /><path d="M231 95V141M208 118H254M215 102L247 134M215 134L247 102" /></g>
    <path d="M69 118L111 74L149 119H69L129 88L194 86M149 119L194 86L231 118M231 118L203 51L191 47M197 47H218M95 71H127" />
    <path d="M119 75Q129 53 160 58L187 75L170 89H132Z" className="shore-bike-tank" />
    <path d="M78 87Q63 77 45 94M210 88Q236 78 258 97M156 118H181L191 111M109 75L100 59H84" />
    <circle cx="150" cy="110" r="12" /><path d="M145 104H157M145 110H157M145 116H157" />
  </svg></div>;
}

export function OpenSourceScene() {
  return <div className="shore-open-source-scene"><svg viewBox="0 0 440 120" fill="none" focusable="false">
    <path d="M24 72H416M100 72C150 72 135 27 190 27H275C320 27 305 72 360 72" className="shore-branch-path" />
    {[24, 100, 190, 275, 360, 416].map((x, i) => <circle key={x} cx={x} cy={i === 2 || i === 3 ? 27 : 72} r={i === 4 ? 7 : 5} />)}
  </svg><span>fork it. improve it. share it.</span></div>;
}

export function ExplorationScene() {
  return <div className="shore-exploration-scene">
    <div className="shore-orbit shore-orbit-one" /><div className="shore-orbit shore-orbit-two" />
    <div className="shore-explore-core"><Sparkles /></div>
    <span className="shore-orbit-node shore-orbit-ai">AI</span><span className="shore-orbit-node shore-orbit-terminal"><Terminal /></span><span className="shore-orbit-node shore-orbit-cpu"><Cpu /></span>
    <span className="shore-explore-label">Always another rabbit hole.</span>
  </div>;
}

export function VoyageScene() {
  return <div className="shore-voyage-scene">
    <svg className="shore-voyage-chart" viewBox="0 0 600 460" fill="none" focusable="false"><circle cx="425" cy="90" r="72" /><circle cx="425" cy="90" r="57" strokeDasharray="2 7" /><path d="M425 18V162M353 90H497M88 305C60 240 180 254 215 187S330 200 365 142" strokeDasharray="3 8" /><path d="M425 44L432 83L471 90L432 97L425 136L418 97L379 90L418 83Z" /><path d="M65 192Q89 158 117 179T169 188Q149 211 117 211T65 192ZM420 301Q443 275 470 286T521 308Q491 327 466 323T420 301Z" /><circle cx="88" cy="305" r="5" /><circle cx="365" cy="142" r="5" /></svg>
    <span className="shore-voyage-coordinate">Somewhere on the Grand Line</span>
    <GrandLine />
  </div>;
}
