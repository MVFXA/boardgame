/* 장기판 그리기와 기물 옮기기. 초가 아래쪽. co: 좌표 글자 보이기(규칙 탭) */
import { at, xy, isCho, nameOf, king, checkers, split } from "./logic.js?v=2701030122";
import { E, wood, jgPic, tilted, TILT } from "../looks.js?v=2701030122";
const M = 88, T = 74, UX = 112.5, W = M*2+900;
let uid = 0;
export function makeJanggi(el, onPlay, co = false){ const id = "j"+(++uid), svg = E("svg", {class:"gb jb", viewBox:`0 0 ${W} ${W}`}, el);
  /* 실사 기물이면 판이 조금 더 길다. UY: 가로줄 간격, H: 판의 세로 길이 */
  let UY = 100, H = W; const px = s => { const [x, y] = xy(s); return [M+x*UX, T+(10-y)*UY]; };
  E("defs", {}, svg).innerHTML = `<radialGradient id="${id}s"><stop offset="0" stop-color="#231200" stop-opacity=".32"/><stop offset=".72" stop-color="#231200" stop-opacity=".25"/><stop offset="1" stop-color="#231200" stop-opacity="0"/></radialGradient><radialGradient id="${id}c"><stop offset="0" stop-color="#f00"/><stop offset=".45" stop-color="#e01500" stop-opacity=".85"/><stop offset="1" stop-color="#b00" stop-opacity="0"/></radialGradient><clipPath id="${id}k"><rect y="-60" width="${W}" height="1400"/></clipPath><marker id="${id}a" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2f7d32"/></marker>`;
  const base = E("g", {}, svg), low = E("g", {}, svg), S = E("g", {"clip-path":`url(#${id}k)`}, svg), top = E("g", {}, svg), pick = E("g", {}, svg); let node = {}, cur = {}, side = null, dests = () => [], sel = null, drag = null, skip = false, auto = false;
  const R = M+900, paint = () => { UY = tilted("janggi") ? 106.5 : 100; H = (tilted("janggi") ? 1123 : W)-(co ? 0 : tilted("janggi") ? 16 : 28); const B = T+9*UY; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); el.style.aspectRatio = `${W}/${H}`; const line = wood(svg, base, W, "janggi", H); for(let i = 0; i<9; i++) line(`M${M+i*UX} ${T}V${B}`, i%8===0); for(let i = 0; i<10; i++) line(`M${M} ${T+i*UY}H${R}`, i%9===0);
    if(svg.classList.contains("tl")) line(`M${M-14} ${T-13}H${R+14}V${B+13}H${M-14}Z`);
    for(const y of [T, T+7*UY]) line(`M${M+3*UX} ${y}l${2*UX} ${2*UY}m0 ${-2*UY}l${-2*UX} ${2*UY}`);
    if(co) for(let i = 0; i<9; i++) E("text", {x:M+i*UX, y:H-14, class:"co"}, base).textContent = "abcdefghi"[i]; if(co) for(let i = 1; i<11; i++) E("text", {x:W-18, y:T+(10-i)*UY+9, class:"co"}, base).textContent = i; }; paint();
  addEventListener("look", e => { if(e.detail!=="janggi") return; paint(); S.innerHTML = ""; for(const s in node) node[s] = put(s, cur[s]); order(); if(shown) marked(shown); });
  /* 빛은 왼쪽 위에서 온다. 오른쪽 아래로 갈수록 기물도 판처럼 조금씩 어두워진다 */
  const shade = (g, x, y) => { const i = g.querySelector(".bo"); if(i) i.style.filter = `brightness(${(1.03-.1*(x/W*.5+y/H*.5)).toFixed(3)})`; };
  const put = (s, p) => { const g = E("g", {"data-k":s+p, class:"pc"}, S), k = p.toLowerCase(), w = k==="k" ? 130 : 111; if(tilted("janggi")){ const z = (k==="k" ? 1.02 : k==="a" || k==="p" ? .7 : .86)*UX; E("image", {href:"janggi/pieces/ivory/sh.webp", x:-z*1.8, y:-z*1.8+4, width:z*3.6, height:z*3.6, class:"sh"}, g); E("image", {href:jgPic(p), x:-z*.56, y:-z*.56+4, width:z*1.12, height:z*1.12, class:"bo"}, g); const [x, y] = px(s); g.style.transform = `translate(${x}px,${y}px)`; shade(g, x, y); return g; } E("circle", {cx:3, cy:8, r:k==="k" ? 68 : k==="a" || k==="p" ? 43 : 58, fill:`url(#${id}s)`}, g); E("image", {href:jgPic(p), x:-w/2, y:-w/2+3, width:w, height:w}, g); const [x, y] = px(s); g.style.transform = `translate(${x}px,${y}px)`; return g; };
  /* 아랫줄 기물이 앞에 오도록 순서를 맞춘다. 움직이는 기물(keep)은 건드리지 않아야 움직임이 끊기지 않는다 */
  const order = keep => { const L = Object.keys(node).sort((a, b) => xy(b)[1]-xy(a)[1]).map(s => node[s]), i = L.indexOf(keep); if(i<0) return S.append(...L); for(const n of L.slice(0, i)) S.insertBefore(n, keep); S.append(...L.slice(i+1)); };
  let shown = null;
  /* 마크의 크기: 실사 기물이면 바닥에 놓인 타원으로 */
  const ring = (s, r, cls, p, fill) => { const [x, y] = px(s), t = tilted("janggi"), c = cur[s]?.toLowerCase(), q = t && c ? ((c==="k" ? 1.02 : c==="a" || c==="p" ? .7 : .86)*UX/2)*1.08+9 : r; E("ellipse", {cx:x, cy:y, rx:q, ry:t ? q*TILT : q, ...(cls ? {class:cls} : {}), ...(fill ? {fill} : {})}, p); };
  /* marks: e9 동그라미, .e9 갈 수 있는 자리, xe9 못 가는 자리, a9-e9 화살표 */
  function draw(q){ const {g} = q; let held = null; shown = q; unpick(); const gone = Object.keys(node).filter(s => cur[s]!==g[s]), come = Object.keys(g).filter(s => cur[s]!==g[s]), from = {}; for(const t of come){ const s = gone.find(a => cur[a]===g[t] && !from[a]); if(s) from[s] = t; }
    if(Object.keys(from).length>1){ S.innerHTML = ""; node = {}; for(const s in g) node[s] = put(s, g[s]); }
    else { const mv = Object.entries(from)[0], keep = mv && node[mv[0]]; for(const s of gone){ if(node[s]!==keep) node[s].remove(); delete node[s]; } for(const t of come) if(mv?.[1]===t){ const [x, y] = px(t); S.append(keep); held = keep; keep.getBoundingClientRect(); keep.style.transform = `translate(${x}px,${y}px)`; keep.dataset.k = t+g[t]; shade(keep, x, y); node[t] = keep; } else node[t] = put(t, g[t]); }
    cur = g; order(held); marked(q); }
  function marked({g, last, marks = []}){ low.innerHTML = top.innerHTML = "";
    if(last){ const [a, b] = split(last); for(const s of new Set([a, b]))ring(s, s===b ? 59 : 30, "lst", low); }
    for(const c of [true, false]) if(checkers(g, c).length){ const k = king(g, c), [x, y] = px(k); E("ellipse", {cx:x, cy:y, rx:88, ry:tilted("janggi") ? 76 : 88, fill:`url(#${id}c)`}, low); }
    for(const m of marks){ if(m.includes("-")){ const [a, b] = m.split("-").map(px), L = Math.hypot(b[0]-a[0], b[1]-a[1]), u = [(b[0]-a[0])/L, (b[1]-a[1])/L], e = g[m.split("-")[1]] ? 46 : 12; E("path", {d:`M${a[0]+u[0]*36} ${a[1]+u[1]*36}L${b[0]-u[0]*e} ${b[1]-u[1]*e}`, class:"mk ar", "marker-end":`url(#${id}a)`}, top); continue; }
      const k = m[0], s = /[x.]/.test(k) ? m.slice(1) : m, [x, y] = px(s); if(k==="x") E("path", {d:`M${x-22} ${y-22}l44 44m0 -44l-44 44`, class:"mk cx"}, top); else if(k===".") E("ellipse", {cx:x, cy:y, rx:17, ry:tilted("janggi") ? 14.5 : 17, class:"mk dt"}, top); else ring(s, g[s] ? 57 : 36, "mk ri", tilted("janggi") ? low : top); } }
  function unpick(){ sel = null; pick.innerHTML = ""; low.querySelectorAll(".sl,.sc").forEach(e => e.remove()); }
  function choose(s){ unpick(); sel = s; const P = tilted("janggi") ? low : pick, old = low.querySelectorAll(".sl,.sc"); old.forEach(e => e.remove()); ring(s, 58, "sl", P); for(const t of dests(s)){ if(t===s) continue; ring(t, cur[t] ? 54 : 16, cur[t] ? "sc" : "sd", cur[t] ? P : pick); } }
  const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*W, (e.clientY-r.top)/r.height*H]; }, hit = e => { const [x, y] = pos(e); return at(Math.round((x-M)/UX), 10-Math.round((y-T)/UY)); }, mine = s => s && cur[s] && side && isCho(cur[s])===(side==="w");
  const go = t => { const s = sel; unpick(); onPlay(s+t); };
  svg.addEventListener("pointerdown", e => { if(e.button || !side) return; const s = hit(e); skip = false; if(sel && s!==sel && dests(sel).includes(s)){ skip = true; return go(s); } if(mine(s)){ skip = sel!==s || auto; auto = false; if(sel!==s) choose(s); if(e.pointerType==="mouse"){ drag = {s, on:false, x:e.clientX, y:e.clientY}; svg.setPointerCapture(e.pointerId); } } else unpick(); });
  svg.addEventListener("pointermove", e => { if(e.pointerType!=="mouse") return; if(!drag){ const s = side && hit(e); svg.style.cursor = mine(s) || sel && dests(sel).includes(s) ? "pointer" : ""; return; } if(!drag.on && Math.hypot(e.clientX-drag.x, e.clientY-drag.y)<5) return; if(!drag.on){ drag.on = true; S.append(node[drag.s]); node[drag.s].classList.add("dg"); } const [x, y] = pos(e); node[drag.s].style.transform = `translate(${x}px,${y}px)`; });
  const drop = e => { const d = drag; drag = null; if(!d?.on) return; const n = node[d.s], t = e.type==="pointerup" ? hit(e) : null, [x, y] = px(d.s); if(t && t!==d.s && dests(d.s).includes(t)){ const [a, b] = px(t); n.style.transform = `translate(${a}px,${b}px)`; n.getBoundingClientRect(); n.classList.remove("dg"); skip = true; return go(t); } n.classList.remove("dg"); n.style.transform = `translate(${x}px,${y}px)`; skip = true; };
  svg.addEventListener("pointerup", drop); svg.addEventListener("pointercancel", drop);
  /* 고른 기물을 한 번 더 누르면 놓는다. 쉴 수 있을 때 궁이면 한 수 쉰다 */
  svg.addEventListener("click", e => { if(skip){ skip = false; return; } const s = hit(e); if(sel && s===sel) dests(s).includes(s) ? go(s) : unpick(); });
  return {draw, el, pick:s => { choose(s); auto = true; }, play:(c, f) => { side = c; dests = f || (() => []); unpick(); svg.style.cursor = ""; }}; }
