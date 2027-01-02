/* 자세한 해설: 글과 판이 같이 움직인다.
   글 속 [구절](표시): @n 그 문단 수순에서 n수 뒤, =a1b2.c3d4 따로 보여 줄 수순, e4 그 칸, e1>h4 노림, e1-h4 지킴
   문단: t 글, m 판에서 둘 수순, d 다 두고 나서 남길 표시(없으면 글 속 표시에서 고른다), q 정답과 다른 길이면 그 길을 고르는 단추의 글
   s 가 있으면 문장 단위로 넘긴다: [몇 수 둔 판, 문장, 그때 판에 남길 표시] */
import { rich, moveSound } from "./common.js?v=2701022332";
import { gloss } from "./themes.js?v=2701022332";
const uci = u => ({from:u.slice(0,2), to:u.slice(2,4), promotion:u[4] || "q"});
const walk = (fen, L, last, cap) => { const c = new Chess(fen), o = [{fen, last, cap}]; for(const u of L){ const m = c.move(uci(u)); if(!m) break; o.push({fen:c.fen(), last:[m.from, m.to], san:m.san, cap:m.captured}); } return o; };
/* 글 속 {n}: 여기부터 n수째를 말한다, {x}: 판에 두지 않는 곁가지 */
/* 문장 단위로 나누고, 문장마다 그 안에 든 표시를 적는다. 표시가 없는 문장은 비워 둔다 */
const parts = t => t.split(/(?<=[.?!]\)?\s)/).map(q => [[...q.matchAll(/\{(\d+|x)\}/g)].map(m => m[1]).join(), q.replace(/\{(\d+|x)\}/g, "")]);
const isMove = k => k[0]==="@" || k[0]==="=";
const shape = k => /^[a-h][1-8]$/.test(k) ? {orig:k, brush:"green"} : {orig:k.slice(0,2), dest:k.slice(3,5), brush:k[2]===">" ? "att" : "def"};
/* show(장면, 표시들): 판 그리기, change(지금 문단, 전체): 진행 표시 */
export function explainer(el, P, show, change){
  for(const s of P.x) if(s.s) s.t = s.s.map(x => x[1]).join(" ");
  let cur = 0, run = 0, hover = null, at = null; /* 정답 수순을 따라가는 문단이면 수순 전체를 보여 주고, 다른 길이면 그 길을 보여 준다 */
  const sol = s => !s.q, long = P.x.reduce((a, s) => sol(s) && s.m.length>a.length ? s.m : a, P.line), full = walk(P.fen, long, P.lm, P.cap), S = P.x.map(s => walk(P.fen, s.m, P.lm, P.cap)), marks = [];
  const road = i => sol(P.x[i]) ? {L:full, main:true, at:span[i]} : {L:S[i], main:false, at:span[i]};   /* at: 이 글이 설명하는 수의 처음과 끝 */
  const draw = (s, sh, R = road(cur), n = R.L.findIndex(x => x.fen===s.fen)) => { at = s; show(s, sh, {...R, n}); };
  el.innerHTML = P.x.map((s, i) => `<div class="xs" data-i="${i}">${(s.s ? [s.s.map(([, t], j) => ["", j<s.s.length-1 ? t+" " : t])] : s.t.split("\n\n").map(parts)).map(A => `<p>${A.map(([g, t0]) => { const t = t0.trimEnd(), sp = t0.slice(t.length); return `<span class="sg" data-n="${g}">${t.split(/(\[[^\]]+\]\([^)]*\))/).map(t => { const m = t.match(/^\[([^\]]+)\]\(([^)]*)\)$/); if(!m) return gloss(rich(t), s.t.includes("핀")); marks.push({i, k:m[2].split(",")}); return `<span class="hv" tabindex="0" data-h="${marks.length-1}">${gloss(rich(m[1]), s.t.includes("핀"))}</span>`; }).join("")}</span>${sp && `<span class="sp">${sp}</span>`}`; }).join("")}</p>`).join("")}</div>`).join("");
  /* n수 뒤 장면에 저절로 보여 줄 표시: 그 장면을 말하는 첫 구절 것만 */
  const auto = S.map((L, i) => L.map((_, n) => { if(P.x[i].d && n===L.length-1) return P.x[i].d.split(",").map(shape);
    const m = marks.find(x => x.i===i && !x.k.some(k => k[0]==="=") && +(x.k.find(k => k[0]==="@") || "@"+(L.length-1)).slice(1)===n && x.k.some(k => !isMove(k))); return m ? m.k.filter(k => !isMove(k)).map(shape) : []; }));
  /* 걸음: 한 번 누를 때 한 수. 문단은 앞 문단이 멈춘 자리에서 이어진다. 다른 길은 단추로 골랐을 때만 들어가고(br), 갈라지는 자리에서 시작한다 */
  const Q = [], W = [], span = []; let got = 0, k = 0, br = null, saved = 0, lead = 0; const list = () => br==null ? Q : W[br]; S.forEach((L, i) => { const end = L.length-1, T = P.x[i].s?.map(([n], j) => ({i, n, j})); let a; if(sol(P.x[i])){ a = Math.min(got, end); got = Math.max(got, end); } else { a = 0; while(P.x[i].m[a]===P.line[a] && a<P.line.length) a++; } span[i] = [a+1, end]; if(T && sol(P.x[i])){ Q.push(...T); return; } if(T){ W[i] = [{i, n:a}, ...T]; return; } if(!sol(P.x[i])){ W[i] = []; for(let n = a; n<=end; n++) W[i].push({i, n}); return; } const z = Q[Q.length-1]; if(z && a<end && S[z.i][z.n].fen===L[a].fen) a++;   /* 판이 그대로면 글만 넘기지 말고 첫 수까지 같이 간다 */
    for(let n = a; n<=end; n++) Q.push({i, n}); });
  const rest = () => { const {n, j} = list()[k], d = j!=null && P.x[cur].s[j][2]; draw(S[cur][n], j==null ? auto[cur][n] : d ? d.split(",").map(shape) : []); };
  /* 방금 둔 수를 말하는 문장을 고른다. 표시 없는 문장은 앞 문장의 마지막 수에 딸리고, 한 문장이 여러 수를 말하면 마지막 수는 딸린 문장 쪽이 맡아서 걸음마다 자리가 바뀐다 */
  const said = (G, n) => { const own = new Map(), tail = new Set(); let last = "", top = ""; for(const g of G){ const N = g.dataset.n ? g.dataset.n.split(",") : []; if(N.length) last = N[N.length-1]; else if(last) tail.add(g); own.set(g, N.length ? N : [last]); }
    for(const N of own.values()) for(const x of N) if(x && x!=="x" && +x<=n && (top==="" || +x>+top)) top = x; const hit = G.filter(g => own.get(g).includes(top)), t = hit.filter(g => tail.has(g)), shared = top!=="" && hit.some(g => !tail.has(g) && own.get(g).some(x => x!=="x" && +x<+top)); return {top, L:shared && t.length ? t : hit}; };
  const light = () => { const G = [...el.children[cur].querySelectorAll(".sg")], {n, j} = list()[k], {top, L} = P.x[cur].s ? {top:j ?? "", L:j==null ? [] : [G[j]]} : said(G, n>=span[cur][0] ? n : -1), on = top!=="" || br==null; el.querySelectorAll(".on,.bo").forEach(g => g.classList.remove("on", "bo"));
    /* 아직 둔 수가 없는 첫 장면은 첫 문장을 하이라이트한다 */
    const B = L.length ? L : G.filter(g => g.dataset.n===G[0].dataset.n); for(const g of B){ g.classList.add("bo"); if(on){ g.classList.add("on"); const p = g.previousElementSibling; if(p?.matches(".sp") && B.includes(p.previousElementSibling)) p.classList.add("on"); } } if(on && el.scrollHeight>el.clientHeight) B[0].scrollIntoView({block:"nearest"}); };
  function go(q, snd){ const Q = list(); if(q<0 || q>=Q.length) return; clearTimeout(lead); const nw = Q[q].i!==cur || !el.querySelector(".xs.now"), fwd = q===k+1; run++; clearTimeout(wait); k = q; cur = Q[q].i; hover = null; if(nw){ el.querySelectorAll(".xs").forEach((d, n) => d.classList.toggle("now", n===cur)); el.scrollTop = 0; } change(k, Q.length, br); const s = S[cur][Q[k].n]; if(fwd && snd && s.san && s.fen!==at?.fen) moveSound(s.san); rest(); light(); }
  const point = h => { if(h===hover) return; hover = h; if(h==null) return rest(); const {i, k:K} = marks[h]; run++;
    /* 판은 그대로 두고 화살표와 칸 표시만 얹는다. 아직 안 둔 수는 그 수의 화살표로 보여 준다 */
    const n = list()[k].n, L = S[cur], sh = K.filter(x => !isMove(x)).map(shape), mv = K.find(isMove); let go = [];
    if(mv?.[0]==="@"){ const t = +mv.slice(1); go = t>n ? P.x[i].m.slice(n, t) : sh.length || !t ? [] : [P.x[i].m[t-1]]; } else if(mv){ const w = mv.slice(1).split("."); let a = 0; while(a<n && w[a]===P.x[cur].m[a]) a++; go = w.slice(a); }
    if(go.length>3) go = go.slice(-1); for(const u of go) if(!sh.some(x => x.orig===u.slice(0,2) && x.dest===u.slice(2,4))) sh.push({orig:u.slice(0,2), dest:u.slice(2,4), brush:"green"});
    draw(L[n], sh); };
  /* 단추에 마우스를 올리면 그 수를 화살표로 미리 보여 준다(판이 갈라지는 자리일 때만) */
  const peek = i => { if(br!=null) return; if(i==null) return rest(); const {n} = W[i][0], u = P.x[i].m[n]; if(S[i][n].fen===at?.fen) draw(at, [{orig:u.slice(0,2), dest:u.slice(2,4), brush:"green"}]); };
  const of = e => { const s = e.target.closest(".hv"); return s ? +s.dataset.h : null; }; let wait = 0, aim = null;
  /* 마우스를 실제로 움직였을 때만 반응한다. 가만히 있는 마우스 밑에 글이 나타난 것은 올린 게 아니다 */
  el.onpointermove = e => { if(e.pointerType!=="mouse" || (!e.movementX && !e.movementY)) return; const h = of(e); if(h===aim) return; aim = h; clearTimeout(wait); if(h!=null) wait = setTimeout(() => point(h), 60); else if(hover!=null) wait = setTimeout(() => point(null), 160); };
  el.onpointerleave = e => { if(e.pointerType==="mouse"){ aim = null; clearTimeout(wait); if(hover!=null) point(null); } };
  el.onfocusin = e => { if(of(e)!=null && e.target.matches(":focus-visible")) point(of(e)); };
  el.onclick = e => { const h = of(e); if(h!=null && matchMedia("(hover:none)").matches) point(h===hover ? null : h); };
  /* 아래 수순 칸이 가장 길 때의 줄 수를 미리 알 수 있게 나올 수 있는 수순을 모두 준다 */
  const all = () => [full, ...S];
  /* 다른 길 고르기: 갈라지는 자리로 판을 돌려놓고 그 수를 둔다 */
  const pick = i => { if(br==null) saved = k; const same = at?.fen===S[i][W[i][0].n].fen; br = i; go(0); if(same) go(1, true); else lead = setTimeout(() => go(1, true), 700); };
  const leave = () => { if(br==null) return; br = null; go(saved); };
  return {go, all, pick, peek, leave, other:P.x.flatMap((s, i) => s.q ? [[i, s.q]] : []), first:() => br==null && !k, pos:() => ({k, br, saved}), restore:p => { br = p.br; saved = p.saved; go(p.k); }, next:() => go(k+1, true), prev:() => go(k-1), at:() => k, para:() => cur, stop:() => { run++; clearTimeout(wait); clearTimeout(lead); },
    to:(s, R) => { const Q = list(); let q = Q.findIndex(x => x.i===cur && S[cur][x.n].fen===s.fen); if(q<0 && R.main && br==null){ const n = full.indexOf(s); q = Q.findIndex(x => sol(P.x[x.i]) && x.n===n && n>=span[x.i][0]); } if(q>=0) return go(q, true); hover = null; draw(s, [], R); if(s.san) moveSound(s.san); }};
}
