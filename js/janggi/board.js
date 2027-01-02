/* 장기판 그리기와 기물 옮기기. 초가 아래쪽 */
import { at, xy, isCho, nameOf, king, checkers, split } from "./logic.js?v=2701020935";
const NS = "http://www.w3.org/2000/svg", M = 88, T = 74, UX = 112.5, UY = 100, W = M*2+900;
const E = (t, a, p) => { const e = document.createElementNS(NS, t); for(const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
const src = p => `janggi/pieces/${isCho(p) ? "c" : "h"}${p.toUpperCase()}.svg?v=2701020935`, px = s => { const [x, y] = xy(s); return [M+x*UX, T+(10-y)*UY]; };
export const pic = src;
let uid = 0;
export function makeJanggi(el, onPlay){ const id = "j"+(++uid), svg = E("svg", {class:"gb jb", viewBox:`0 0 ${W} ${W}`}, el);
  E("defs", {}, svg).innerHTML = `<linearGradient id="${id}t" x2=".6" y2="1"><stop offset="0" stop-color="#ecca8d"/><stop offset="1" stop-color="#e2bb78"/></linearGradient><radialGradient id="${id}c"><stop offset="0" stop-color="#f00"/><stop offset=".45" stop-color="#e01500" stop-opacity=".85"/><stop offset="1" stop-color="#b00" stop-opacity="0"/></radialGradient><marker id="${id}a" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f7d32"/></marker>`;
  const base = E("g", {}, svg), low = E("g", {}, svg), S = E("g", {}, svg), top = E("g", {}, svg), pick = E("g", {}, svg); let node = {}, cur = {}, side = null, dests = () => [], sel = null, drag = null, skip = false, auto = false;
  E("rect", {width:W, height:W, fill:`url(#${id}t)`}, base); const R = M+900, B = T+900;
  for(let i = 0; i<9; i++) E("path", {d:`M${M+i*UX} ${T}V${B}`, class:i%8 ? "ln" : "ln e"}, base); for(let i = 0; i<10; i++) E("path", {d:`M${M} ${T+i*UY}H${R}`, class:i%9 ? "ln" : "ln e"}, base);
  for(const y of [T, T+7*UY]) E("path", {d:`M${M+3*UX} ${y}l${2*UX} ${2*UY}m0 ${-2*UY}l${-2*UX} ${2*UY}`, class:"ln"}, base);
  for(let i = 0; i<9; i++) E("text", {x:M+i*UX, y:W-10, class:"co"}, base).textContent = "abcdefghi"[i]; for(let i = 1; i<11; i++) E("text", {x:W-18, y:T+(10-i)*UY+9, class:"co"}, base).textContent = i;
  const put = (s, p) => { const g = E("g", {"data-k":s+p, class:"pc"}, S), w = p.toLowerCase()==="k" ? 130 : 111; E("image", {href:src(p), x:-w/2, y:-w/2+3, width:w, height:w}, g); const [x, y] = px(s); g.style.transform = `translate(${x}px,${y}px)`; return g; };
  /* marks: e9 동그라미, .e9 갈 수 있는 자리, xe9 못 가는 자리, a9-e9 화살표 */
  function draw({g, last, marks = []}){ unpick(); const gone = Object.keys(node).filter(s => cur[s]!==g[s]), come = Object.keys(g).filter(s => cur[s]!==g[s]), from = {}; for(const t of come){ const s = gone.find(a => cur[a]===g[t] && !from[a]); if(s) from[s] = t; }
    if(Object.keys(from).length>1){ S.innerHTML = ""; node = {}; for(const s in g) node[s] = put(s, g[s]); }
    else { const mv = Object.entries(from)[0], keep = mv && node[mv[0]]; for(const s of gone){ if(node[s]!==keep) node[s].remove(); delete node[s]; } for(const t of come) if(mv?.[1]===t){ const [x, y] = px(t); S.append(keep); keep.getBoundingClientRect(); keep.style.transform = `translate(${x}px,${y}px)`; keep.dataset.k = t+g[t]; node[t] = keep; } else node[t] = put(t, g[t]); }
    cur = g; low.innerHTML = top.innerHTML = "";
    if(last){ const [a, b] = split(last); for(const s of new Set([a, b])){ const [x, y] = px(s); E("circle", {cx:x, cy:y, r:s===b ? 59 : 30, class:"lst"}, low); } }
    for(const c of [true, false]) if(checkers(g, c).length){ const [x, y] = px(king(g, c)); E("circle", {cx:x, cy:y, r:86, fill:`url(#${id}c)`}, low); }
    for(const m of marks){ if(m.includes("-")){ const [a, b] = m.split("-").map(px), L = Math.hypot(b[0]-a[0], b[1]-a[1]), u = [(b[0]-a[0])/L, (b[1]-a[1])/L], e = g[m.split("-")[1]] ? 46 : 12; E("path", {d:`M${a[0]+u[0]*36} ${a[1]+u[1]*36}L${b[0]-u[0]*e} ${b[1]-u[1]*e}`, class:"mk ar", "marker-end":`url(#${id}a)`}, top); continue; }
      const k = m[0], s = /[x.]/.test(k) ? m.slice(1) : m, [x, y] = px(s); if(k==="x") E("path", {d:`M${x-22} ${y-22}l44 44m0 -44l-44 44`, class:"mk cx"}, top); else if(k===".") E("circle", {cx:x, cy:y, r:17, class:"mk dt"}, top); else E("circle", {cx:x, cy:y, r:g[s] ? 57 : 36, class:"mk ri"}, top); } }
  function unpick(){ sel = null; pick.innerHTML = ""; }
  function choose(s){ unpick(); sel = s; const [x, y] = px(s); E("circle", {cx:x, cy:y, r:58, class:"sl"}, pick); for(const t of dests(s)){ if(t===s) continue; const [a, b] = px(t); E("circle", {cx:a, cy:b, r:cur[t] ? 54 : 16, class:cur[t] ? "sc" : "sd"}, pick); } }
  const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W, (e.clientY-r.top)/r.height*W]; }, hit = e => { const [x, y] = pos(e); return at(Math.round((x-M)/UX), 10-Math.round((y-T)/UY)); }, mine = s => s && cur[s] && side && isCho(cur[s])===(side==="w");
  const go = t => { const s = sel; unpick(); onPlay(s+t); };
  svg.addEventListener("pointerdown", e => { if(e.button || !side) return; const s = hit(e); skip = false; if(sel && s!==sel && dests(sel).includes(s)){ skip = true; return go(s); } if(mine(s)){ skip = sel!==s || auto; auto = false; if(sel!==s) choose(s); if(e.pointerType==="mouse"){ drag = {s, on:false, x:e.clientX, y:e.clientY}; svg.setPointerCapture(e.pointerId); } } else unpick(); });
  svg.addEventListener("pointermove", e => { if(e.pointerType!=="mouse") return; if(!drag){ const s = side && hit(e); svg.style.cursor = mine(s) || sel && dests(sel).includes(s) ? "pointer" : ""; return; } if(!drag.on && Math.hypot(e.clientX-drag.x, e.clientY-drag.y)<5) return; if(!drag.on){ drag.on = true; S.append(node[drag.s]); node[drag.s].classList.add("dg"); } const [x, y] = pos(e); node[drag.s].style.transform = `translate(${x}px,${y}px)`; });
  const drop = e => { const d = drag; drag = null; if(!d?.on) return; const n = node[d.s], t = e.type==="pointerup" ? hit(e) : null, [x, y] = px(d.s); if(t && t!==d.s && dests(d.s).includes(t)){ const [a, b] = px(t); n.style.transform = `translate(${a}px,${b}px)`; n.getBoundingClientRect(); n.classList.remove("dg"); skip = true; return go(t); } n.classList.remove("dg"); n.style.transform = `translate(${x}px,${y}px)`; skip = true; };
  svg.addEventListener("pointerup", drop); svg.addEventListener("pointercancel", drop);
  /* 고른 기물을 한 번 더 누르면 놓는다. 쉴 수 있을 때 궁이면 한 수 쉰다 */
  svg.addEventListener("click", e => { if(skip){ skip = false; return; } const s = hit(e); if(sel && s===sel) dests(s).includes(s) ? go(s) : unpick(); });
  return {draw, el, pick:s => { choose(s); auto = true; }, play:(c, f) => { side = c; dests = f || (() => []); unpick(); svg.style.cursor = ""; }}; }
for(const p of "KRCNBAPkrcnbap") new Image().src = src(p);
