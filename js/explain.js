/* 자세한 해설: 글과 판이 같이 움직인다.
   글 속 [구절](표시): @n 그 문단 수순에서 n수 뒤, =a1b2.c3d4 따로 보여 줄 수순, e4 그 칸, e1>h4 노림, e1-h4 지킴
   문단: t 글, m 판에서 둘 수순, k 글 아래에 풀어 줄 용어, d 다 두고 나서 남길 표시(없으면 글 속 표시에서 고른다) */
import { rich, moveSound } from "./common.js?v=2701020413";
import { THEME } from "./themes.js?v=2701020413";
const uci = u => ({from:u.slice(0,2), to:u.slice(2,4), promotion:u[4] || "q"});
const walk = (fen, L, last, cap) => { const c = new Chess(fen), o = [{fen, last, cap}]; for(const u of L){ const m = c.move(uci(u)); if(!m) break; o.push({fen:c.fen(), last:[m.from, m.to], san:m.san, cap:m.captured}); } return o; };
const isMove = k => k[0]==="@" || k[0]==="=";
const shape = k => /^[a-h][1-8]$/.test(k) ? {orig:k, brush:"green"} : {orig:k.slice(0,2), dest:k.slice(3,5), brush:k[2]===">" ? "att" : "def"};
/* show(장면, 표시들): 판 그리기, change(지금 문단, 전체): 진행 표시 */
export function explainer(el, P, show, change){
  let cur = 0, run = 0, hover = null, at = null; /* 정답 수순을 따라가는 문단이면 수순 전체를 보여 주고, 다른 길이면 그 길을 보여 준다 */
  const sol = s => s.m.every((u, i) => u===P.line[i]), full = walk(P.fen, P.line, P.lm, P.cap), S = P.x.map(s => walk(P.fen, s.m, P.lm, P.cap)), marks = [];
  const road = i => sol(P.x[i]) ? {L:full, main:true} : {L:S[i], main:false};
  const draw = (s, sh, R = road(cur), n = R.L.findIndex(x => x.fen===s.fen)) => { at = s; show(s, sh, {...R, n}); };
  el.innerHTML = P.x.map((s, i) => `<div class="xs" data-i="${i}"><p>${s.t.split(/(\[[^\]]+\]\([^)]*\))/).map(t => { const m = t.match(/^\[([^\]]+)\]\(([^)]*)\)$/); if(!m) return rich(t); marks.push({i, k:m[2].split(",")}); return `<span class="hv" tabindex="0" data-h="${marks.length-1}">${rich(m[1])}</span>`; }).join("")}</p>${(s.k || []).filter(k => THEME[k]).map(k => `<p class="tm"><b>${THEME[k][0]}</b>${THEME[k][1]}</p>`).join("")}</div>`).join("");
  /* n수 뒤 장면에 저절로 보여 줄 표시: 그 장면을 말하는 첫 구절 것만 */
  const auto = S.map((L, i) => L.map((_, n) => { if(P.x[i].d && n===L.length-1) return P.x[i].d.split(",").map(shape);
    const m = marks.find(x => x.i===i && !x.k.some(k => k[0]==="=") && +(x.k.find(k => k[0]==="@") || "@"+(L.length-1)).slice(1)===n && x.k.some(k => !isMove(k))); return m ? m.k.filter(k => !isMove(k)).map(shape) : []; }));
  const scene = n => draw(S[cur][n], auto[cur][n]), rest = () => scene(S[cur].length-1);
  function open(i){ run++; cur = i; hover = null; el.querySelectorAll(".xs").forEach((d, k) => d.classList.toggle("now", k===i)); el.scrollTop = 0; change(i, S.length); }
  async function play(i){ open(i); const my = ++run; scene(0);
    for(let n = 1; n<S[i].length; n++){ await new Promise(r => setTimeout(r, n===1 ? 750 : 1150)); if(my!==run) return; scene(n); moveSound(S[i][n].san); } }
  /* 문단을 넘기면 그 문단이 말하는 장면을 바로 보여 준다. 저절로 두지 않는다 */
  const turn = i => { open(i); rest(); };
  const point = h => { if(h===hover) return; hover = h; if(h==null) return rest(); const {i, k} = marks[h]; run++;
    let s = S[i][S[i].length-1], R = road(i); const sh = []; for(const x of k){ if(x[0]==="@") s = S[i][+x.slice(1)]; else if(x[0]==="="){ const w = walk(P.fen, x.slice(1).split(".")); s = w[w.length-1]; R = {L:w, main:false}; } else sh.push(shape(x)); } draw(s, sh, R); };
  const of = e => { const s = e.target.closest(".hv"); return s ? +s.dataset.h : null; }; let wait = 0;
  el.onpointerover = e => { if(e.pointerType!=="mouse") return; clearTimeout(wait); const h = of(e); if(h!=null) wait = setTimeout(() => point(h), 60); else if(hover!=null) wait = setTimeout(() => point(null), 160); };
  el.onpointerleave = e => { if(e.pointerType==="mouse"){ clearTimeout(wait); if(hover!=null) point(null); } };
  el.onfocusin = e => { if(of(e)!=null && e.target.matches(":focus-visible")) point(of(e)); };
  el.onclick = e => { const h = of(e); if(h!=null && matchMedia("(hover:none)").matches) point(h===hover ? null : h); };
  return {play, rest:turn, next:() => cur<S.length-1 && turn(cur+1), prev:() => cur && turn(cur-1), again:() => play(cur), to:(s, R) => { run++; hover = null; const n = S[cur].findIndex(x => x.fen===s.fen); draw(s, n<0 ? [] : auto[cur][n], R); if(s.san) moveSound(s.san); }, stop:() => { run++; clearTimeout(wait); }, at:() => cur};
}
