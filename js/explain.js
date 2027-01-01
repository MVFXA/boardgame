/* 자세한 해설: 글과 판이 같이 움직인다.
   글 속 [구절](표시): @n 그 문단 수순에서 n수 뒤, =a1b2.c3d4 따로 보여 줄 수순, e4 그 칸, e1>h4 노림, e1-h4 지킴 */
import { rich, moveSound } from "./common.js?v=2701020318";
const uci = u => ({from:u.slice(0,2), to:u.slice(2,4), promotion:u[4] || "q"});
const walk = (fen, L) => { const c = new Chess(fen), o = [{fen}]; for(const u of L){ const m = c.move(uci(u)); if(!m) break; o.push({fen:c.fen(), last:[m.from, m.to], san:m.san}); } return o; };
const shape = k => /^[a-h][1-8]$/.test(k) ? {orig:k, brush:"green"} : {orig:k.slice(0,2), dest:k.slice(3,5), brush:k[2]===">" ? "att" : "def"};
/* show(장면, 표시들): 판 그리기, change(지금 문단, 전체): 진행 표시 */
export function explainer(el, P, show, change){
  let cur = 0, run = 0, hover = null; const S = P.x.map(s => walk(P.fen, s.m)), marks = [];
  el.innerHTML = P.x.map((s, i) => `<div class="xs" data-i="${i}">${s.t.split(/(\[[^\]]+\]\([^)]*\))/).map(t => { const m = t.match(/^\[([^\]]+)\]\(([^)]*)\)$/); if(!m) return rich(t); marks.push({i, k:m[2].split(",")}); return `<span class="hv" tabindex="0" data-h="${marks.length-1}">${rich(m[1])}</span>`; }).join("")}</div>`).join("");
  const rest = () => show(S[cur][S[cur].length-1], []);
  async function play(i){ const my = ++run; cur = i; hover = null; el.querySelectorAll(".xs").forEach((d, k) => d.classList.toggle("now", k===i)); change(i, S.length);
    const d = el.children[i]; if(el.scrollHeight>el.clientHeight) el.scrollTo({top:d.offsetTop-el.offsetTop-8, behavior:"smooth"});
    show(S[i][0], []); for(let n = 1; n<S[i].length; n++){ await new Promise(r => setTimeout(r, n===1 ? 650 : 950)); if(my!==run) return; show(S[i][n], []); moveSound(S[i][n].san); } }
  const point = h => { if(h===hover) return; hover = h; if(h==null) return rest(); const {i, k} = marks[h]; run++;
    let at = S[i][S[i].length-1]; const sh = []; for(const x of k){ if(x[0]==="@") at = S[i][+x.slice(1)]; else if(x[0]==="="){ const w = walk(P.fen, x.slice(1).split(".")); at = w[w.length-1]; } else sh.push(shape(x)); } show(at, sh); };
  const of = e => { const s = e.target.closest(".hv"); return s ? +s.dataset.h : null; }; let wait = 0;
  el.onpointerover = e => { if(e.pointerType!=="mouse") return; clearTimeout(wait); const h = of(e); if(h!=null) wait = setTimeout(() => point(h), 60); else if(hover!=null) wait = setTimeout(() => point(null), 160); };
  el.onpointerleave = e => { if(e.pointerType==="mouse"){ clearTimeout(wait); if(hover!=null) point(null); } };
  el.onfocusin = e => { if(of(e)!=null && e.target.matches(":focus-visible")) point(of(e)); };
  el.onclick = e => { const h = of(e); if(h!=null){ if(matchMedia("(hover:none)").matches) point(h===hover ? null : h); return; } const d = e.target.closest(".xs"); if(d && !getSelection().toString()) play(+d.dataset.i); };
  return {play, next:() => cur<S.length-1 && play(cur+1), prev:() => cur && play(cur-1), again:() => play(cur), stop:() => { run++; clearTimeout(wait); }, last:() => cur===S.length-1};
}
