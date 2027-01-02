/* 바둑판 그리기. view: 보여 줄 부분(왼쪽 줄, 아래 줄, 줄 수). 잘린 쪽은 줄이 끝까지 이어져 보인다 */
import { COL, at, xy } from "./logic.js?v=2701022008";
import { E, wood, stone, stoneDefs } from "../looks.js?v=2701022008";
const U = 100, M = 88;
let uid = 0;
export function makeGo(el, onPlay){ const id = "g"+(++uid), svg = E("svg", {class:"gb"}, el); let N = 19, V = {x:0, y:0, n:19}, turn = null, ok = () => true, shown = null;
  const D = E("defs", {}, svg);
  D.innerHTML = stoneDefs(id);
  const base = E("g", {}, svg), low = E("g", {}, svg), S = E("g", {}, svg), top = E("g", {}, svg), ghost = E("circle", {r:46, class:"gh", visibility:"hidden"}, svg);
  const px = p => { const [x, y] = xy(p); return [M+(x-V.x)*U, M+(V.n-1-(y-V.y))*U]; };
  function size(n, view){ N = n; V = view || {x:0, y:0, n}; const W = M*2+(V.n-1)*U; svg.setAttribute("viewBox", `0 0 ${W} ${W}`); const line = wood(svg, base, W, "go");
    const L = V.x>0 ? 0 : M, R = V.x+V.n<N ? W : W-M, B = V.y>0 ? W : W-M, T = V.y+V.n<N ? 0 : M;
    for(let i = 0; i<V.n; i++){ const edge = k => k===0 || k===N-1, a = M+i*U, vx = edge(V.x+i), hy = edge(V.y+V.n-1-i); line(`M${a} ${T}V${B}`, vx); line(`M${L} ${a}H${R}`, hy); }
    const star = N===19 ? [3,9,15] : N===9 ? [2,4,6] : []; for(const a of star) for(const b of star){ if(N===9 && (a===4)!==(b===4)) continue; if(a<V.x || a>=V.x+V.n || b<V.y || b>=V.y+V.n) continue; const [x, y] = px(at(a, b)); E("circle", {cx:x, cy:y, r:9, class:"st"}, base); }
    for(let i = 0; i<V.n; i++){ E("text", {x:M+i*U, y:W-11, class:"co"}, base).textContent = COL[V.x+i]; E("text", {x:W-20, y:M+(V.n-1-i)*U+9, class:"co"}, base).textContent = V.y+i+1; } }
  /* marks: S1 동그라미, *S1 집 자리, xS1 못 두는·죽은 자리, .S1 활로, bS1·wS1 흑집·백집 */
  function draw(q){ const {st, last, marks = []} = shown = q; const was = new Set([...S.children].map(e => e.dataset.k)); S.innerHTML = low.innerHTML = top.innerHTML = ""; for(const p in st){ const [x, y] = xy(p); if(x<V.x || x>=V.x+V.n || y<V.y || y>=V.y+V.n) continue; const [a, b] = px(p), g = E("g", {"data-k":p+st[p], class:was.size && !was.has(p+st[p]) ? "nw" : ""}, S); g.style.transformOrigin = `${a}px ${b}px`; stone(g, id, st[p], a, b, p, undefined, low); }
    if(last && st[last]){ const [a, b] = px(last); E("circle", {cx:a, cy:b, r:17, class:"lm "+st[last]}, top); }
    for(const m of marks){ const k = m[0], p = /[*x.bw]/.test(k) ? m.slice(1) : m, [a, b] = px(p), on = st[p]; if(k==="*") E("rect", {x:a-25, y:b-25, width:50, height:50, rx:9, class:"mk ey"}, top); else if(k==="x") E("path", {d:`M${a-24} ${b-24}l48 48m0 -48l-48 48`, class:"mk cx"}, top); else if(k==="b" || k==="w") E("rect", {x:a-17, y:b-17, width:34, height:34, class:"mk t"+k}, top); else if(k===".") E("circle", {cx:a, cy:b, r:16, class:"mk li"}, top); else E("circle", {cx:a, cy:b, r:on ? 55 : 42, class:"mk ri"}, top); } }
  const hit = e => { const r = svg.getBoundingClientRect(), W = M*2+(V.n-1)*U, x = Math.round(((e.clientX-r.left)/r.width*W-M)/U), y = V.n-1-Math.round(((e.clientY-r.top)/r.height*W-M)/U); return x<0 || y<0 || x>=V.n || y>=V.n ? null : at(V.x+x, V.y+y); };
  const hide = () => ghost.setAttribute("visibility", "hidden");
  svg.addEventListener("pointermove", e => { if(e.pointerType!=="mouse") return; const p = turn && hit(e); if(!p || !ok(p)){ svg.style.cursor = ""; return hide(); } const [a, b] = px(p); ghost.setAttribute("cx", a); ghost.setAttribute("cy", b); ghost.setAttribute("fill", `url(#${id}${turn})`); ghost.setAttribute("visibility", "visible"); svg.style.cursor = "pointer"; });
  svg.addEventListener("pointerleave", hide); svg.addEventListener("click", e => { const p = turn && hit(e); if(p){ hide(); onPlay(p); } });
  addEventListener("look", e => { if(e.detail==="go" && shown){ size(N, V); draw(shown); } });
  return {size, draw, el, play:(c, f) => { turn = c; ok = f || (() => true); hide(); svg.style.cursor = ""; }}; }
/* 돌이 모두 보이는 가장 작은 정사각형을 귀에 붙여 고른다 */
export function viewOf(st, N, least = 9){ const P = Object.keys(st).map(xy), X = P.map(p => p[0]), Y = P.map(p => p[1]), fit = (a, b, n) => { const lo = a<N-1-b; return lo ? 0 : N-n; };
  const need = (a, b) => a<N-1-b ? b+2 : N-a+1, n = Math.min(N, Math.max(least, need(Math.min(...X), Math.max(...X)), need(Math.min(...Y), Math.max(...Y)))); return {x:fit(Math.min(...X), Math.max(...X), n), y:fit(Math.min(...Y), Math.max(...Y), n), n}; }
