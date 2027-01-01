/* 퍼즐: Lichess에서 평가가 좋은 것만 골라 계속 풀기 */
import { makeBoard, destsOf, colorOf, moveSound, rich, esc, store, needsPromo, askPromo, copy, tell } from "./common.js?v=2701020728";
import { THEME, PICK, explainThemes } from "./themes.js?v=2701020728";
import { search, known } from "./engine.js?v=2701020728";
import { judge, plain, sideOf as side } from "./judge.js?v=2701020728";
import { mini } from "./mini.js?v=2701020728";
import { IC } from "./icons.js?v=2701020728";
import { explainer } from "./explain.js?v=2701020728";
const $ = s => document.querySelector(s);
const LV = ["보통 (1300~1500)","어려움 (1500~1800)","고수 (1800 위)"];
let B = null, P = null, g = null, idx = 0, ply = 0, state = "", flipped = false, token = 0, note = "", why = "", hint = 0, wrong = null, X = null, T = null, H = null, shown = null;
const uci = u => ({from:u.slice(0,2), to:u.slice(2,4), promotion:u[4] || "q"});
const wait = ms => new Promise(r => setTimeout(r, ms));
const rateOf = () => `<span class="rate">${P.rating ? `<span class="rn">난이도 </span>${P.rating}` : "난이도 정보 없음"}</span>`;

/* ---------- 퍼즐 가져오기 ---------- */
const cache = {};
async function getJSON(u){ const r = await fetch(u); if(!r.ok) throw new Error(r.status); return r.json(); }
/* 해설을 써 둔 퍼즐: 고른 난이도와 주제에 안 푼 것이 있으면 먼저 낸다 */
const explained = async () => cache.x = cache.x || await getJSON("chess/data/explain.json?v=2701020728").catch(() => []);
const copyOf = p => ({...p, lm:p.pre && [p.pre.uci.slice(0,2), p.pre.uci.slice(2,4)]});
async function fromPool(id){ const E = await explained(); if(id){ const p = E.find(x => x.id===id); if(p) return copyOf(p); }
  { const l = store.get("level", 0), t = store.get("th", ""), s = new Set(store.get("solved", {})[l] || []), A = E.filter(x => x.lv===l && !s.has(x.id) && (!t || x.themes.includes(t))), R = A.filter(x => x.rating), L = R.length ? R : A; if(L.length) return copyOf(L[Math.floor(Math.random()*L.length)]); }
  const lv = store.get("level", 0), th = store.get("th", ""), k = "pool"+lv; if(!cache[k]) cache[k] = await getJSON(`chess/data/p${lv}.json?v=2701020728`);
  const seen = store.get("solved", {}), S = new Set(seen[lv] || []); let L = cache[k].filter(x => !th || x[4].split(" ").includes(th)), N = L.filter(x => !S.has(x[0]));
  if(!L.length) return null;
  if(!N.length){ seen[lv] = (seen[lv] || []).filter(id => !L.some(x => x[0]===id)); store.set("solved", seen); N = L; }
  const x = N[Math.floor(Math.random()*N.length)], u = x[2].split(" "), c = new Chess(x[1]); c.move(uci(u[0]));
  return {id:x[0], pre:{fen:x[1], uci:u[0]}, fen:c.fen(), lm:[u[0].slice(0,2), u[0].slice(2,4)], line:u.slice(1), rating:x[3], themes:x[4].split(" "), lv, x:E.find(e => e.id===x[0])?.x}; }
function markSeen(){ const s = store.get("solved", {}); s[P.lv] = [...new Set([...(s[P.lv] || []), P.id])]; store.set("solved", s); }

/* ---------- 시작 ---------- */
async function load(id){ const my = ++token; X?.stop(); X = T = H = null; state = "load"; P = null; gauge(); panel("퍼즐을 불러오는 중…"); B.el.querySelector(".promo")?.remove();
  let p; try { p = await fromPool(id); } catch(e){ if(my!==token) return; state = "fail"; panel(); return; }
  if(my!==token) return; if(!p){ state = "none"; panel(); return; } P = p; P.steps = []; P.cap = P.pre && new Chess(P.pre.fen).move(uci(P.pre.uci))?.captured; { const c = new Chess(P.fen); P.ok = true; for(const u of P.line){ const before = c.fen(), m = c.move(uci(u)); if(!m) break; P.steps.push({...m, before, fen:c.fen()}); } }
  P.me = P.fen.split(" ")[1]; flipped = P.me==="b"; start(my); }
async function start(my){ g = new Chess(P.fen); idx = 0; ply = 0; note = why = ""; hint = 0; wrong = null; state = "play";
  if(P.pre){ state = "pre"; B.cg.set({fen:P.pre.fen, orientation:colorOf(flipped ? "b" : "w"), lastMove:undefined, check:false, movable:{color:undefined, dests:new Map()}}); panel(); await wait(550); if(my!==token) return; state = "play"; moveSound(P.pre.uci && new Chess(P.pre.fen).move(uci(P.pre.uci)).san); }
  paint(); panel(); }

/* ---------- 그리기 ---------- */
const open = () => state==="done" || state==="explain" || (state==="try" || state==="hist") && H?.from!=="play";
const free = () => state==="done" || state==="explain" || state==="try" || state==="hist";
/* 다 푼 뒤의 장면: 어느 쪽 기물이든 끌어서 직접 둬 볼 수 있다 */
function view(s, shapes = []){ shown = s; const c = new Chess(s.fen), t = colorOf(c.turn());
  B.cg.set({fen:s.fen, orientation:colorOf(flipped ? "b" : "w"), turnColor:t, lastMove:s.last, check:c.in_check(), movable:{color:t, dests:destsOf(c)}}); B.cg.setAutoShapes(shapes); gauge(); }
function paint(){ if(!P) return; if(state==="done"){ const s = P.steps[ply-1]; return view(s ? {fen:s.fen, last:[s.from, s.to], cap:s.captured} : {fen:P.fen, last:P.lm, cap:P.cap}); }
  const s = P.steps[idx-1], c = new Chess(g.fen()), can = state==="play" && c.turn()===P.me; gauge();
  B.cg.set({fen:g.fen(), orientation:colorOf(flipped ? "b" : "w"), turnColor:colorOf(c.turn()), lastMove: s ? [s.from, s.to] : P.lm, check:c.in_check(), movable:{color: can ? colorOf(P.me) : undefined, dests: can ? destsOf(c) : new Map()}});
  const sh = []; if(state==="play" && hint && P.steps[idx]){ const n = P.steps[idx]; sh.push(hint>1 ? {orig:n.from, dest:n.to, brush:"green"} : {orig:n.from, brush:"green"}); }
  if(wrong?.reply) sh.push({orig:wrong.reply.slice(0,2), dest:wrong.reply.slice(2,4), brush:"red"}); B.cg.setAutoShapes(sh); }

/* ---------- 유리도: 푸는 동안에는 답이 드러나지 않게 숨긴다 ---------- */
let gt = 0, ev = {t:"", c:""};
const pill = () => `<span class="evp ${ev.c}" id="pEv" title="지금 누가 유리한지">${ev.t}</span>`;
function meter(fen, r){ const c = new Chess(fen), w = c.turn()==="w"; let p = 50, t = "", c1 = "";
  if(c.in_checkmate()){ p = w ? 0 : 100; c1 = w ? "b" : "w"; t = `${side(c1)} 승리`; }
  else if(c.in_stalemate() || c.insufficient_material()) t = "비김";
  else if(!r) return; else if(r.mate!=null){ const win = (r.mate>0)===w; p = win ? 100 : 0; c1 = win ? "w" : "b"; t = `${side(c1)} ${Math.abs(r.mate)}수 메이트`; }
  else { const v = w ? r.cp : -r.cp, a = Math.abs(v); p = Math.max(4, Math.min(96, 100/(1+Math.exp(-.368208*v)))); c1 = a<.3 ? "" : v>0 ? "w" : "b"; t = c1 ? `${side(c1)} +${a.toFixed(1)}` : "비슷함"; }
  ev = {t, c:c1}; $("#pbar").style.setProperty("--p", p+"%"); { const e = $("#pEv"); if(e){ e.textContent = t; e.className = "evp "+c1; } } $("#pbar").setAttribute("aria-label", "유리도: "+t); }
function gauge(){ const bar = $("#pbar"), on = open(); bar.classList.toggle("on", on); bar.classList.toggle("flip", flipped); clearTimeout(gt); if(!on){ ev = {t:"", c:""}; return; }
  const fen = shown.fen, k = known(fen), c = new Chess(fen); if(k || c.game_over()) return meter(fen, k); if(state==="try") return;
  const same = () => open() && shown?.fen===fen; gt = setTimeout(async () => { try { const r = await search(fen, 1600, same, follow(fen, same)); if(r && same()) meter(fen, r); } catch(e){} }, 60); }
/* 계산이 깊어지는 동안 막대가 조금씩 따라 움직이게 한다 */
const follow = (fen, same) => { let t = 0; return r => { const n = performance.now(); if(n-t<220 || !same()) return; t = n; meter(fen, r); }; };
const num = i => { const a = P.fen.split(" "), n = (+a[5] || 1), b = a[1]==="b" ? 1 : 0, k = i+b; return k%2 ? (i===0 ? `${n+(k>>1)}...` : "") : `${n+(k>>1)}.`; };
function panel(msg){ const el = $("#pp"), nav = state==="done"; if(state==="explain" || state==="try" || state==="hist") return; el.classList.toggle("fix", nav); if(state==="load"){ el.innerHTML = `<div class="say">${msg}</div>`; return; }
  if(state==="fail"){ el.innerHTML = '<div class="turn">퍼즐을 불러오지 못했어요</div><div class="say">인터넷 연결을 확인하고 다시 눌러 주세요.</div><div class="foot"><button class="on" id="aRetry">다시 불러오기</button></div>'; bind(); return; }
  if(state==="none"){ el.innerHTML = '<div class="turn">이 난이도에는 없는 주제예요</div><div class="say">난이도나 주제를 바꿔 보세요.</div>'; return; }
  el.dataset.id = P.id; 
  if(state!=="done"){ const mate = P.themes.find(t => /^mateIn/.test(t));
    el.innerHTML = `<div class="turn"><i class="${P.me==="b" ? "b" : ""}"></i>${side(P.me)} 차례예요<span class="rate"></span>${flip()}</div><div class="say" aria-live="polite">${note || "가장 좋은 수를 찾아보세요."}</div>${why ? `<div class="why">${why}</div>` : ""}<div class="foot">${P.pre ? `<button class="ib" id="pPrev" aria-label="시작 이전 보기" title="시작 이전 보기"${state==="play" ? "" : " disabled"}>${IC.prev}</button>` : ""}${wrong && !why ? '<button id="aWhy">왜 안 될까요?</button>' : ""}<button id="aHint"${hint>1 ? " disabled" : ""}>${hint ? "갈 곳도 보기" : "힌트"}</button><button id="aShow">정답 보기</button><button id="aNext">넘기기</button></div>`; }
  else { const T = explainThemes(P.themes), s = P.steps[ply-1];
    el.innerHTML = `<div class="turn ${P.shown ? "" : "ok"}">${P.shown ? "정답 수순" : "맞았어요!"}${pill()}${rateOf()}<button class="on" id="aNext">다음 퍼즐</button></div><div class="say">${s ? `<b>${side(s.color)} ${esc(s.san)}</b> ${rich(tell(s.before, {from:s.from, to:s.to, promotion:s.promotion}, P.steps[ply-2]))}` : `${side(P.me)}이 둘 차례예요. 화살표를 누르면 한 수씩 볼 수 있어요.`}</div>${T.length && !P.x ? `<div class="themes">${T.map(t => `<p><b>${THEME[t][0]}</b> ${THEME[t][1]}</p>`).join("")}</div>` : ""}<p class="tip">기물을 끌어서 직접 둬 볼 수도 있어요.</p>${lane(P.steps.map((m, i) => `<span data-p="${i+1}" class="${ply===i+1 ? "cur" : ""}">${num(i)}${esc(m.san)}</span>`).join(" "))}<div class="foot dn">${steps("pPrev", "pCnt", "pNext", "수")}${flip()}${ib("aAgain", "again", "다시 풀기")}${ib("aCopy", "copy", "질문할 내용 복사")}${P.x ? '<button id="aX">자세한 해설</button>' : ""}</div>`;
    el.querySelectorAll(".mvs span").forEach(e => { e.onclick = () => go(+e.dataset.p); }); $("#pCnt").textContent = `${ply} / ${P.steps.length}`; $("#pPrev").disabled = !ply && !P.pre; $("#pNext").disabled = ply>=P.steps.length; $("#pNext").onclick = fwd; }
  bind(); }
function bind(){ const on = (id, f) => { const b = $("#"+id); if(b) b.onclick = () => f(b); };
  on("aRetry", () => load()); on("aHint", () => { hint++; paint(); panel(); }); on("aShow", reveal); on("aNext", () => load()); on("aX", () => explain()); on("aAgain", () => { P.shown = false; start(++token); });
  on("aWhy", explainWrong); on("pPrev", back);
  on("aCopy", b => copy(b, ask())); }
const ask = () => `[체스 퍼즐]\n시작 위치(FEN): ${P.fen}\n${side(P.me)} 차례\n정답: ${P.steps.map((m, i) => num(i)+m.san).join(" ")}${P.themes.length ? `\n주제: ${P.themes.filter(t => THEME[t]).map(t => THEME[t][0]).join(", ")}` : ""}${state==="done" && ply ? `\n지금 보는 수: ${num(ply-1) || ""}${P.steps[ply-1].san}` : ""}${state==="explain" && X ? `\n보고 있는 해설: ${P.x[X.para()].t.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|\{(\d+|x)\}/g, "")}` : ""}${state==="try" ? `\n\n내가 둬 본 위치(FEN): ${T.base.fen}\n내가 둬 본 수: ${T.L.slice(0, T.n).map(m => m.san).join(" ")}` : ""}\n\n질문: `;
const ib = (id, ic, t) => `<button class="ib gh" id="${id}" aria-label="${t}" title="${t}">${IC[ic]}</button>`;
const steps = (a, c, b, t) => `<span class="stp"><button class="ib" id="${a}" aria-label="이전 ${t}">${IC.prev}</button><span class="cnt" id="${c}"></span><button class="ib" id="${b}" aria-label="다음 ${t}">${IC.next}</button></span>`;
const flip = () => ib("pFlip", "flip", "판 돌리기");
/* 칸 아래쪽의 수순 */
const lane = html => `<div class="ml"><div class="mvs">${html}</div></div>`;
const OTHER = '<em>다르게 둘 때</em> ';
/* 자세한 해설 */
function explain(at){ ++token; state = "explain"; T = H = null; const el = $("#pp"); el.classList.add("fix");
  el.innerHTML = `<div class="turn">해설${pill()}${rateOf()}<button class="on" id="xNext">다음 퍼즐</button></div><div class="xt" id="xt"></div><div class="opt" id="xOpt"></div>${lane("")}<div class="foot">${steps("xPrev", "xCnt", "xFwd", "수")}${flip()}${ib("aAgain", "again", "다시 풀기")}${ib("xCopy", "copy", "질문할 내용 복사")}</div>`;
  const box = el.querySelector(".ml"); box.classList.add("lit"); let key = "";
  const show = (s, sh, R) => { const k = R.main+R.L.map(x => x.san).join(); if(k!==key){ key = k; box.lastChild.innerHTML = (R.main ? "" : OTHER)+R.L.slice(1).map((m, i) => `<span data-i="${i+1}">${num(i)}${esc(m.san)}</span>`).join(" "); box.lastChild.querySelectorAll("[data-i]").forEach(e => { e.onclick = () => X.to(R.L[+e.dataset.i], R); }); }
    box.lastChild.querySelectorAll("[data-i]").forEach((e, i) => e.classList.toggle("cur", i+1===R.n)); view(s, sh); };
  X = explainer($("#xt"), P, show, (i, n, br) => { $("#xOpt")?.classList.toggle("in", br!=null); $("#xCnt").textContent = `${i+1} / ${n}`; $("#xPrev").disabled = !i && (br!=null || !P.pre); $("#xFwd").disabled = i===n-1; });
  { const o = $("#xOpt"); if(X.other.length){ o.innerHTML = `<div>${X.other.map(([i, q]) => `<button data-i="${i}">${esc(q)}</button>`).join("")}</div><div><button id="xBack">${IC.prev}정답으로 돌아가기</button></div>`; o.querySelectorAll("[data-i]").forEach(b => { const i = +b.dataset.i; b.onclick = () => X.pick(i); b.onpointerenter = e => { if(e.pointerType==="mouse") X?.peek(i); }; b.onpointerleave = e => { if(e.pointerType==="mouse") X?.peek(null); }; }); $("#xBack").onclick = () => X.leave(); } else o.remove(); }
  $("#xPrev").onclick = back; $("#xFwd").onclick = () => X.next(); $("#xNext").onclick = () => load(); $("#xCopy").onclick = e => copy(e.currentTarget, ask()); $("#aAgain").onclick = () => { X.stop(); X = null; P.shown = false; start(++token); };
  { const m = box.lastChild; let h = 0; const A = X.all(); for(const L of A){ m.innerHTML = (A[0].some(x => x.fen===L[L.length-1].fen) ? "" : OTHER)+L.slice(1).map((x, i) => `<span>${num(i)}${esc(x.san)}</span>`).join(" "); h = Math.max(h, m.offsetHeight); } m.style.minHeight = h+"px"; }
  at ? X.restore(at) : X.go(0); }
function toDone(n){ state = "done"; T = H = null; ply = n; paint(); panel(); }

/* ---------- 시작 이전: 퍼즐이 나온 실제 게임의 수를 리체스에서 가져와 거꾸로 넘겨 본다 ---------- */
const scenes = P => [{fen:P.pre.fen}, {fen:P.fen, last:P.lm, cap:P.cap, before:P.pre.fen, mv:new Chess(P.pre.fen).move(uci(P.pre.uci))}];
async function pull(p){ if(p.hist || p.pulling) return; p.pulling = true; p.fail = false;
  try { const r = await fetch("https://lichess.org/api/puzzle/"+p.id, {signal:AbortSignal.timeout?.(12000)}); if(!r.ok) throw 0; const j = await r.json(), c = new Chess(), L = [{fen:c.fen()}];
    for(const san of j.game.pgn.trim().split(/\s+/)){ const before = c.fen(), m = c.move(san); if(!m) throw 0; L.push({fen:c.fen(), last:[m.from, m.to], cap:m.captured, before, mv:m}); if(c.fen().split(" ").slice(0, 2).join()===p.fen.split(" ").slice(0, 2).join() && L.length>j.puzzle.initialPly-1) break; }
    if(L[L.length-1].fen.split(" ")[0]!==p.fen.split(" ")[0]) throw 0; p.hist = L; }
  catch(e){ p.fail = true; } p.pulling = false; if(P===p && state==="hist") drawHist(); }
/* k: 지금 보던 장면에서 몇 수 전인가 */
const road = () => [...(P.hist || scenes(P)), ...(H.from==="play" ? P.steps.slice(0, idx).map(s => ({fen:s.fen, last:[s.from, s.to], cap:s.captured, before:s.before, mv:s})) : [])];
function past(k){ if(!P?.pre) return; if(!H){ H = {from: state==="explain" ? "x" : state, x:X?.pos(), k:0}; X?.stop(); X = null; ++token; state = "hist"; pull(P); }
  const L = road(), up = k<H.k; if(k<=0) return leave(); if(k>=L.length){ if(P.fail) pull(P); drawHist(); return; } H.k = k; if(up) moveSound(L[L.length-1-k].mv?.san || ""); drawHist(); }
function leave(){ const h = H; H = null; ++token; if(h.from==="x") explain(h.x); else if(h.from==="done") toDone(0); else { state = "play"; paint(); panel(); } }
function drawHist(){ const L = road(), i = L.length-1-H.k, s = L[i], el = $("#pp"), full = !!P.hist; el.classList.add("fix");
  const no = k => { const a = L[k-1].fen.split(" "); return a[1]==="w" ? `${a[5]}.` : k===1 ? `${a[5]}...` : ""; };
  el.innerHTML = `<div class="turn">시작 이전${pill()}<span class="rate">${H.k}수 전</span>${flip()}</div><div class="say">${s.mv ? `<b>${side(s.mv.color)} ${esc(s.mv.san)}</b> ${rich(tell(s.before, {from:s.mv.from, to:s.mv.to, promotion:s.mv.promotion}, L[i-1]?.mv))}` : full ? "게임을 시작하는 자리예요." : "상대가 마지막 수를 두기 전이에요."}</div><div class="ml big"><span class="mll">게임 수순</span><div class="mvs hs">${full ? L.slice(1).map((m, k) => `<span data-k="${L.length-2-k}" class="${k+1===i ? "cur" : ""}">${no(k+1)}${esc(m.mv.san)}</span>`).join(" ") : `<p class="sc">${P.pulling ? "앞의 수를 불러오는 중이에요…" : "이 앞의 수는 불러오지 못했어요. ◀를 누르면 다시 해 볼게요."}</p>`}</div></div><div class="foot">${steps("hPrev", "hCnt", "hFwd", "수")}<button class="on" id="hBack">${H.from==="x" ? "해설로 돌아가기" : H.from==="done" ? "정답으로 돌아가기" : "퍼즐로 돌아가기"}</button></div>`;
  $("#hCnt").textContent = `${i} / ${L.length-1}`; if(!full) $("#hCnt").textContent = ""; $("#hPrev").disabled = !i && (full || P.pulling); $("#hPrev").onclick = back; $("#hFwd").onclick = fwd; $("#hBack").onclick = leave;
  el.querySelectorAll(".hs span").forEach(e => { e.onclick = () => past(+e.dataset.k); }); const box = el.querySelector(".hs"), cur = box.querySelector(".cur"); if(cur) box.scrollTop = cur.offsetTop-box.offsetTop-box.clientHeight/2; view(s); }
const back = () => state==="hist" ? past(H.k+1) : state==="try" ? step(T.n-1) : state==="play" ? past(1) : X ? (X.first() ? past(1) : X.prev()) : state==="done" ? (ply ? go(ply-1) : past(1)) : 0;
const fwd = () => state==="hist" ? past(H.k-1) : state==="try" ? step(T.n+1) : X ? X.next() : go(ply+1);

/* ---------- 직접 둬 보기 ---------- */
async function tried(from, to){ const my = ++token, s = shown, was = state; X?.stop(); let pr; if(needsPromo(new Chess(s.fen), from, to)){ pr = await askPromo(B.el, new Chess(s.fen).turn()); if(my!==token) return; }
  const c = new Chess(s.fen), m = c.move({from, to, promotion:pr || "q"}); if(!m) return view(s);
  if(was!=="try"){ T = {base:s, x: was==="explain" ? X.pos() : null, h: was==="hist", ply, L:[], n:0}; X = null; state = "try"; }
  put(m, s.fen, c.fen()); }
function put(m, before, fen){ const a = at(); T.L = [...T.L.slice(0, T.n), {san:m.san, mv:m, before, fen, prior:a.cap && {to:a.last[1], t:a.cap}}]; moveSound(m.san); step(T.L.length); }
const at = () => T.n ? {fen:T.L[T.n-1].fen, last:[T.L[T.n-1].mv.from, T.L[T.n-1].mv.to], cap:T.L[T.n-1].mv.captured} : T.base;
function step(n){ if(state!=="try" || n<0 || n>T.L.length) return; T.n = n; const W = T.L[n-1]; drawTry(); view(at(), W?.say?.reply ? [red(W.say.reply)] : []); if(W && !W.say) think(W); }
const red = u => ({orig:u.slice(0,2), dest:u.slice(2,4), brush:"red"});
async function think(W){ if(W.busy) return; W.busy = true; const live = () => state==="try" && T.L[T.n-1]===W; let b, r; try { const over = new Chess(W.fen).game_over(); b = await search(W.before, 700); const on = follow(W.fen, () => open() && shown?.fen===W.fen); r = over ? null : await search(W.fen, 1200, null, on); W.say = judge(W, b, r); } catch(e){ W.say = {t:["엔진을 불러오지 못했어요."]}; }
  W.busy = false; if(live()){ drawTry(); view(at(), W.say.reply ? [red(W.say.reply)] : []); } }
function drawTry(){ mini.hide(); const el = $("#pp"), W = T.L[T.n-1], R = W?.say?.reply, back = T.h ? "보던 장면으로" : T.x!=null ? "해설로 돌아가기" : "정답으로 돌아가기"; el.classList.add("fix");
  el.innerHTML = `<div class="turn">직접 둬 보기${pill()}<span class="rate"></span><button class="on" id="tBack">${back}</button></div><div class="tx" aria-live="polite">${!W ? "<p>여기서부터 둬 봤어요. 다른 수를 둬 보거나 화살표로 넘겨 보세요.</p>" : W.say ? W.say.t.map(t => `<p>${moves(t)}</p>`).join("")+(W.say.score ? `<p class="sc">${W.say.score}</p>` : "") : '<p class="sc">엔진이 살펴보는 중이에요…</p>'}</div>${lane("<em>직접 둔 수</em> "+T.L.map((m, i) => `<span data-n="${i+1}" class="${T.n===i+1 ? "cur" : ""}">${side(m.mv.color)} ${esc(m.san)}</span>`).join(" "))}<div class="foot">${steps("tPrev", "tCnt", "tFwd", "수")}${R ? '<button id="tRep">상대 수 두기</button>' : ""}${flip()}${ib("tCopy", "copy", "질문할 내용 복사")}</div>`; if(W?.say?.line) link(el.querySelector(".tx"), W);
  $("#tCnt").textContent = `${T.n} / ${T.L.length}`; $("#tPrev").disabled = !T.n; $("#tFwd").disabled = T.n===T.L.length; $("#tPrev").onclick = () => step(T.n-1); $("#tFwd").onclick = () => step(T.n+1); $("#tCopy").onclick = e => copy(e.currentTarget, ask());
  el.querySelectorAll(".mvs span").forEach(e => { e.onclick = () => step(+e.dataset.n); });
  if(R) $("#tRep").onclick = () => { const c = new Chess(W.fen), m = c.move(uci(R)); if(m) put(m, W.fen, c.fen()); };
  $("#tBack").onclick = () => { ++token; if(T.h){ T = null; state = "hist"; drawHist(); } else if(T.x!=null) explain(T.x); else toDone(T.ply); }; }
/* 설명 속의 수: 올리면 작은 판에 그 수까지 둔 장면이 뜨고, 누르면 큰 판에 거기까지 둔다 */
const moves = t => rich(t).replace(/\[([^\]]+)\]\(([rb])(\d+)\)/g, '<span class="hv mv" tabindex="0" role="button" data-l="$2" data-i="$3">$1</span>');
function link(tx, W){ const play = a => { const k = a.dataset.l, c = new Chess(k==="r" ? W.fen : W.before), L = []; let p = k==="r" ? {to:W.mv.to, t:W.mv.captured} : W.prior; for(const u of W.say.line[k].slice(0, +a.dataset.i+1)){ const before = c.fen(), m = c.move(uci(u)); if(!m) break; L.push({san:m.san, mv:m, before, fen:c.fen(), prior:p?.t ? p : null}); p = {to:m.to, t:m.captured}; } return L; };
  const show = a => { const L = play(a), z = L[L.length-1]; if(z) mini.show(a, {fen:z.fen, last:[z.mv.from, z.mv.to], side:colorOf(flipped ? "b" : "w"), text:`${a.dataset.l==="b" ? W.san+" 대신 " : ""}${side(z.mv.color)} ${z.san} 둔 장면`}); }; let t = 0;
  tx.onpointermove = e => { if(e.pointerType!=="mouse") return; const a = e.target.closest(".mv"); if(a===mini.on && a) return clearTimeout(t); clearTimeout(t); if(a) show(a); else t = setTimeout(() => mini.hide(), 140); };
  tx.onpointerleave = e => { if(e.pointerType==="mouse"){ clearTimeout(t); mini.hide(); } };
  tx.onfocusin = e => { if(e.target.matches(".mv:focus-visible")) show(e.target); }; tx.onfocusout = () => mini.hide(); tx.onkeydown = e => { if(e.key==="Enter" && e.target.matches(".mv")) e.target.click(); };
  tx.onclick = e => { const a = e.target.closest(".mv"); if(!a) return; if(matchMedia("(hover:none)").matches && mini.on!==a) return show(a); const L = play(a); if(!L.length) return; clearTimeout(t); mini.hide(); T.L = [...T.L.slice(0, a.dataset.l==="r" ? T.n : T.n-1), ...L]; moveSound(L[L.length-1].san); step(T.L.length); }; }
function go(n){ n = Math.max(0, Math.min(P.steps.length, n)); if(state!=="done" || n===ply) return; const f = n===ply+1; ply = n; if(f) moveSound(P.steps[n-1].san); paint(); panel(); }

/* ---------- 두기 ---------- */
async function moved(from, to){ if(free()) return tried(from, to); const my = token, want = P.steps[idx]; if(state!=="play") return paint(); let pr; if(needsPromo(g, from, to)){ pr = await askPromo(B.el, P.me); if(my!==token) return; }
  const c = new Chess(g.fen()), m = c.move({from, to, promotion:pr || "q"}); if(!m) return paint(); moveSound(m.san);
  const same = from===want.from && to===want.to && (!want.promotion || want.promotion===pr), mate = c.in_checkmate();
  hint = 0; why = ""; wrong = null;
  if(same || mate){ if(!same){ P.steps = [...P.steps.slice(0, idx), {...m, before:g.fen(), fen:c.fen()}]; } g = c; idx++; if(idx>=P.steps.length) return finish(false);
    state = "reply"; note = `<span class="ok"><b class="ok">${esc(m.san)}</b> 맞아요.</span> 상대가 받는 중이에요.`; paint(); panel(); await wait(500); if(my!==token) return;
    const r = P.steps[idx]; g.move({from:r.from, to:r.to, promotion:r.promotion}); idx++; moveSound(r.san); if(idx>=P.steps.length) return finish(false); state = "play"; note = `<span class="ok">맞아요.</span> 상대는 <b>${esc(r.san)}</b>로 받았어요. 다음 수도 찾아보세요.`; paint(); panel(); return; }
  state = "wrong"; { const q = P.steps[idx-1], cap = q ? q.captured : P.cap, to = q ? q.to : P.lm?.[1]; wrong = {san:m.san, fen:c.fen(), mv:m, before:g.fen(), prior:cap && {to, t:cap}}; } B.cg.set({highlight:{custom:new Map([[to, "bad"]])}, movable:{color:undefined}}); await wait(650); if(my!==token) return;
  B.cg.set({highlight:{custom:new Map()}}); state = "play"; note = `<span class="no"><b class="no">${esc(m.san)}</b>보다 좋은 수가 있어요.</span> 다시 찾아보세요.`; paint(); panel(); }
function finish(shown){ P.shown = shown; state = "done"; ply = P.steps.length; hint = 0; wrong = null; why = note = ""; markSeen(); paint(); panel(); }
function reveal(){ ++token; B.el.querySelector(".promo")?.remove(); const from = idx; P.shown = true; state = "done"; ply = from; hint = 0; wrong = null; why = note = ""; markSeen(); if(P.x) return explain(); paint(); panel(); }

/* 틀린 수를 엔진으로 받아 보기 */
async function explainWrong(){ const my = token, W = wrong; if(!W) return; why = "엔진이 살펴보는 중이에요…"; panel(); let j; try { const b = await search(W.before, 800), r = new Chess(W.fen).game_over() ? null : await search(W.fen, 1200); j = judge(W, b, r, true); j.t = j.t.map(plain); } catch(e){ j = {t:["엔진을 불러오지 못했어요."]}; }
  if(my!==token || wrong!==W) return; W.reply = j.reply; why = j.t.map(t => `<p>${rich(t)}</p>`).join(""); paint(); panel(); }

/* ---------- 설정 창의 난이도·주제 ---------- */
$("#lv").innerHTML = LV.map((n, i) => `<option value="${i}">${n}</option>`).join(""); $("#lv").value = store.get("level", 0);
$("#th").innerHTML = '<option value="">전부 섞어서</option>' + PICK.map(([h, L]) => `<optgroup label="${h}">${L.map(t => `<option value="${t}">${THEME[t][0]}</option>`).join("")}</optgroup>`).join(""); $("#th").value = store.get("th", "");
$("#lv").onchange = e => { store.set("level", +e.target.value); if(B) load(); }; $("#th").onchange = e => { store.set("th", e.target.value); if(B) load(); };

export function openPuzzle(h = ""){ const id = h.startsWith("p-") ? h.slice(2) : null; if(B){ B.cg.redrawAll(); if(id) load(id); return; }
  { const d = document.createElement("div"); d.id = "pbar"; d.className = "bar"; d.setAttribute("role", "img"); d.innerHTML = "<i></i>"; $("#pbd").append(d); }
  $("#pbd").addEventListener("pointerdown", () => X?.stop(), true);
  B = makeBoard($("#pbd"), {movable:{free:false, showDests:true, events:{after:moved}}});
  $("#pp").addEventListener("click", e => { if(!e.target.closest("#pFlip")) return; flipped = !flipped; B.cg.set({orientation:colorOf(flipped ? "b" : "w")}); gauge(); });
  /* 판 위에서 휠을 굴리면 한 수씩. 더 갈 데가 없으면 평소처럼 화면이 움직인다 */
  { let sum = 0, last = 0; const turn = e => { if(!free() || e.ctrlKey || !e.deltaY) return; const down = e.deltaY>0, b = $("#pp").querySelector(down ? "#xFwd,#pNext,#tFwd,#hFwd" : "#xPrev,#pPrev,#tPrev,#hPrev"); if(!b || b.disabled || !down && (X ? X.first() : state==="done" && !ply)) return; e.preventDefault();
    const now = performance.now(); if(now-last>300 || sum*e.deltaY<0) sum = 0; sum += e.deltaMode ? e.deltaY*40 : e.deltaY; if(Math.abs(sum)<40 || now-last<90) return; sum = 0; last = now; down ? fwd() : back(); };
    $("#pbd").addEventListener("wheel", turn, {passive:false});
    /* 해설 칸 위에서도 똑같이. 안에 굴릴 글이 남은 칸이면 글을 먼저 굴린다 */
    $("#pp").addEventListener("wheel", e => { if(!/explain|done|try/.test(state)) return; for(let b = e.target; b && b.id!=="pp"; b = b.parentElement) if(b.scrollHeight>b.clientHeight+1 && /auto|scroll/.test(getComputedStyle(b).overflowY)) return; turn(e); }, {passive:false}); }
  document.addEventListener("keydown", e => { if($("#v-puzzle").hidden || /INPUT|SELECT/.test(e.target.tagName)) return; if(e.key==="ArrowRight") fwd(); if(e.key==="ArrowLeft") back(); });
  load(id); }
