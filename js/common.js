/* 같이 쓰는 것: 판, 소리, 저장, 설명 문장 */
import { IC } from "./icons.js?v=2701022159";
import { Chessground } from "../vendor/chessground.min.js?v=2701022159";

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

/* 저장 (이 브라우저에만 남는다) */
const KEY = "boardgame-chess";
export const store = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e){}
  return { get:(k, v) => d[k] ?? v, set:(k, v) => { d[k] = v; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch(e){} } }; })();

/* 소리: 전에 직접 넣어 둔 파일 두 개(움직이기, 잡기)만 쓴다. 이 브라우저에만 저장돼 있다 */
let actx = null, on = store.get("sound", true); const buf = {};
const mine = () => store.get("mySound", null);
const decode = () => { const m = mine(); if(!m || !actx) return; for(const k of ["move","capture"]) if(!buf[k]){ const bin = atob(m[k]), u = new Uint8Array(bin.length); for(let i = 0; i<bin.length; i++) u[i] = bin.charCodeAt(i); buf[k] = "…"; actx.decodeAudioData(u.buffer).then(b => { buf[k] = b; }).catch(() => { buf[k] = null; }); } };
/* 바둑과 장기의 놓는 소리. 그 게임을 열면 미리 받아 둔다. 바둑은 다섯 개를 번갈아 낸다 */
const files = () => { const g = document.documentElement.dataset.game; if(g==="janggi") return ["janggi/sound/move.mp3"]; if(g!=="go") return null; const k = store.get("look", {})["go-sound"]==="faint" ? "faint" : "soft"; return [0,1,2,3,4].map(i => `go/sound/${k}${i}.mp3`); };
let raw = null, clicks = [], lastC = -1, kind = "";
const clicksOn = () => { const F = files(); if(!F) return; if(F[0]!==kind){ kind = F[0]; raw = F.map(f => fetch(f).then(r => r.arrayBuffer()).catch(() => null)); clicks = []; } if(actx && !clicks.length) clicks = raw.map(p => p.then(b => b && actx.decodeAudioData(b)).catch(() => null)); };
export async function stoneSound(test){ const hear = test==="test"; if(!on && !hear || !actx) return; clicksOn(); const n = clicks.length; let i; do i = Math.floor(Math.random()*n); while(n>1 && i===lastC); lastC = i; const t = performance.now(), b = await clicks[i]; if(!b || performance.now()-t>(hear ? 2000 : 250)) return; const s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(); }
const unlock = () => { try { actx = actx || new AudioContext(); if(actx.state==="suspended") actx.resume(); decode(); clicksOn(); } catch(e){} };
["pointerdown","keydown"].forEach(ev => document.addEventListener(ev, unlock, true));
export function moveSound(san){ const b = buf[/x/.test(san) ? "capture" : "move"]; if(!on || !actx || !b || b==="…") return;
  const s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(); }
/* 소리 켜고 끄기. 낼 소리가 없는 게임에서는 단추도 숨긴다 */
{ const b = document.getElementById("snd"), p = () => { b.innerHTML = on ? IC.vol : IC.mute; b.title = on ? "소리 끄기" : "소리 켜기"; b.setAttribute("aria-label", b.title); }; addEventListener("viewchange", () => { document.getElementById("sndRow").hidden = !mine() && !files(); clicksOn(); }); p();
  b.onclick = () => { on = !on; store.set("sound", on); p(); if(on) setTimeout(() => files() ? stoneSound() : moveSound("e4"), 80); }; }

/* 판 */
/* 실사 기물일 때의 원과 화살표: 판 바닥에 놓인 것처럼 기물 아래에 그리고, 기물에 가린 부분은 옅게 비친다 */
const NS = "http://www.w3.org/2000/svg", TINT = {"#15781B":"#3fa648", "#e07b00":"#f08a1c", "#1f6fd6":"#3d86e8", "#882020":"#d2453c"};
const foot = (ux, uy) => 1/Math.hypot(ux/.42, uy/.3);
function floorMarks(w, cg, el){
  const [lo, hi] = ["lo", "hi"].map(c => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 8 8"); s.classList.add("fl", c); el.append(s); return s; });
  const at = k => { const x = k.charCodeAt(0)-97, y = k[1]-1; return cg.state.orientation==="black" ? [7.5-x, y+.5] : [x+.5, 7.5-y]; };
  const arrow = (o, d, c) => { const [x1, y1] = at(o), [x2, y2] = at(d), L = Math.hypot(x2-x1, y2-y1), ux = (x2-x1)/L, uy = (y2-y1)/L, r = foot(ux, uy), P = cg.state.pieces; let s = P.has(o) ? r-.06 : .1, e = L-(P.has(d) ? r : .08); const lack = .5-(e-s); if(lack>0){ s -= lack*.6; e += lack*.4; }
    const q = (a, b) => `${(x1+ux*a-uy*b).toFixed(3)} ${(y1+uy*a+ux*b).toFixed(3)}`, n = e-.32, t = .062, h = .17;
    return `<path d="M${q(s,-t)}L${q(n,-t)}L${q(n,-h)}L${q(e,0)}L${q(n,h)}L${q(n,t)}L${q(s,t)}Z" fill="${c}" stroke="${c}"/>`; };
  function draw(){ let a = "", b = ""; if(document.documentElement.classList.contains("tall")){ const D = cg.state.drawable; for(const s of [...D.autoShapes, ...D.shapes, ...(D.current ? [D.current] : [])]){ const c0 = D.brushes[s.brush]?.color; if(!c0) continue; const c = TINT[c0] || c0;
      if(s.dest && s.dest!==s.orig){ const p = arrow(s.orig, s.dest, c); a += p; b += p; } else { const [x, y] = at(s.orig); a += `<ellipse cx="${x}" cy="${y}" rx=".445" ry=".318" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width=".06"/>`; } } }
    if(lo.innerHTML!==a) lo.innerHTML = a; if(hi.innerHTML!==b) hi.innerHTML = b; }
  let t = 0; const soon = () => { cancelAnimationFrame(t); t = requestAnimationFrame(draw); };
  new MutationObserver(soon).observe(w, {childList:true, subtree:true}); addEventListener("look", soon); soon();
}
export const animMs = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220;
export function makeBoard(el, cfg = {}){
  const w = document.createElement("div"); el.append(w);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 800 800"); svg.classList.add("ov"); el.append(svg);
  const cg = Chessground(w, { coordinates:true, addPieceZIndex:true, animation:{enabled:animMs>0, duration:animMs}, highlight:{lastMove:true, check:true}, movable:{free:false, showDests:true}, premovable:{enabled:false}, predroppable:{enabled:false}, drawable:{enabled:true, brushes:{att:{key:"att", color:"#e07b00", opacity:1, lineWidth:10}, def:{key:"def", color:"#1f6fd6", opacity:1, lineWidth:10}}}, draggable:{showGhost:true, distance:3}, ...cfg });
  floorMarks(w, cg, el);
  let rz = 0; new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => cg.redrawAll()); }).observe(el);
  return {cg, svg, el};
}
export const destsOf = (g, only) => { const m = new Map(); for(const v of g.moves({verbose:true})){ if(only && v.from!==only) continue; if(!m.has(v.from)) m.set(v.from, []); m.get(v.from).push(v.to); } return m; };
export const colorOf = c => c==="w" ? "white" : "black";

/* 승진할 기물 고르기 */
export const needsPromo = (g, from, to) => { const p = g.get(from); return p && p.type==="p" && (to[1]==="8" || to[1]==="1"); };
export function askPromo(el, color){ return new Promise(res => { const d = document.createElement("div"); d.className = "promo"; d.setAttribute("role", "dialog");
  for(const [t, n] of [["q","퀸"],["n","나이트"],["r","룩"],["b","비숍"]]){ const b = document.createElement("button"); b.setAttribute("aria-label", n); b.dataset.t = t; b.style.backgroundImage = `url("${PIECE[color==="w" ? t.toUpperCase() : t]}")`; b.onclick = () => { d.remove(); res(t); }; d.append(b); }
  el.append(d); d.querySelector("button").focus({preventScroll:true}); }); }

/* 복사 */
export async function copy(btn, text){ const old = btn.innerHTML, icon = btn.querySelector("svg"), say = ok => { if(icon){ btn.innerHTML = ok ? IC.check : IC.close; btn.title = ok ? "복사했어요" : "복사하지 못했어요"; } else btn.textContent = ok ? "복사했어요" : "복사하지 못했어요"; }, t0 = btn.title;
  try { await navigator.clipboard.writeText(text); say(true); }
  catch(e){ const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand("copy"); t.remove(); say(ok); }
  setTimeout(() => { btn.innerHTML = old; btn.title = t0; }, 1500); }

/* ---------- 수를 말로 풀기 ---------- */
export const NAME = {p:"폰", n:"나이트", b:"비숍", r:"룩", q:"퀸", k:"킹"}, VAL = {p:1, n:3, b:3, r:5, q:9, k:99};
const last = w => { const c = w.charCodeAt(w.length-1); return c>=0xAC00 ? (c-0xAC00)%28 : 0; };
export const josa = (w, a, b) => w + (last(w) ? a : b);           /* 받침 있으면 a, 없으면 b */
const DIG = {1:1,2:0,3:1,4:0,5:0,6:1,7:1,8:1};
export const sqJ = (s, a, b) => s + (DIG[s[1]] ? a : b);
export const sqTo = s => s + ((s[1]==="3" || s[1]==="6") ? "으로" : "로");
const flip = fen => { const p = fen.split(" "); p[1] = p[1]==="w" ? "b" : "w"; p[3] = "-"; return p.join(" "); };
/* 그 칸의 기물이 잡으면 이득인 상대 기물들 */
export function threats(fen, sq){ const g = new Chess(); if(!g.load(flip(fen))) return []; const me = g.get(sq); if(!me) return [];
  return g.moves({square:sq, verbose:true}).filter(m => m.captured && m.captured!=="k").filter((m, i, a) => a.findIndex(x => x.to===m.to)===i).filter(m => { if(VAL[m.captured] > VAL[me.type]) return true;
    const h = new Chess(g.fen()); h.move(m); return m.captured!=="p" && !h.moves({verbose:true}).some(x => x.to===m.to); }).map(m => ({sq:m.to, t:m.captured})); }
export function tell(fen, mv, prev){ const g = new Chess(fen), was = g.in_check(), only = g.moves().length===1, m = g.move(mv), after = g.fen(); if(!m) return "";
  const me = NAME[m.piece]; let s;
  if(m.san.startsWith("O-O")) s = m.san.startsWith("O-O-O") ? "퀸 쪽으로 캐슬링해요" : "킹 쪽으로 캐슬링해요";
  else if(m.flags.includes("e")) s = `폰이 지나간 폰을 앙파상으로 잡아요`;
  else if(m.captured) s = `${josa(me,"이","가")} ${m.to}의 ${josa(NAME[m.captured],"을","를")} ${prev && prev.to===m.to && prev.captured ? "되잡아요" : "잡아요"}`;
  else s = `${josa(me,"이","가")} ${sqTo(m.to)} ${was && m.piece==="k" ? "피해요" : "가요"}`;
  if(m.promotion) s += `. 끝줄에 닿아서 ${josa(NAME[m.promotion],"으로","로")} 승진해요`;
  if(g.in_checkmate()) return `${s}. **체크메이트예요.**`;
  const T = threats(after, m.to), nm = T.sort((a,b) => VAL[b.t]-VAL[a.t]).map(t => `${t.sq} ${NAME[t.t]}`);
  if(g.in_check()){ s += ". **체크**예요"; if(nm.length) s += `. 동시에 ${josa(nm[0],"을","를")} 노려요`; }
  else if(nm.length>=2) s += `. ${josa(nm[0],"과","와")} ${josa(nm[1],"을","를")} **한꺼번에 노려요**`;
  else if(nm.length===1) s += `. 이제 ${josa(nm[0],"을","를")} 노려요`;
  if(only) s += ". 둘 수 있는 수가 이것뿐이에요";
  return s + "."; }
