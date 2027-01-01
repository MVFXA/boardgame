/* 퍼즐: 오늘의 퍼즐(Lichess, Chess.com)과 계속 풀기 */
import { makeBoard, destsOf, colorOf, moveSound, errSound, okSound, rich, esc, store, needsPromo, askPromo, copy, tell, NAME, josa, threats, animMs } from "./common.js";
import { THEME, PICK, explainThemes } from "./themes.js";
import { search } from "./engine.js";
const $ = s => document.querySelector(s), CLAUDE = "https://claude.ai/artifact/VdvHAANSmmJ4WE8XzaPGwm";
const LV = ["입문 (1000 아래)","쉬움 (1000~1300)","보통 (1300~1600)","어려움 (1600~1900)","고수 (1900~2200)","최고 (2200 위)"];
let B = null, src = null, P = null, g = null, idx = 0, ply = 0, state = "", flipped = false, token = 0, note = "", why = "", hint = 0, wrong = null, stat = {};
const uci = u => ({from:u.slice(0,2), to:u.slice(2,4), promotion:u[4] || "q"});
const wait = ms => new Promise(r => setTimeout(r, ms));
const side = c => c==="w" ? "백" : "흑";

/* ---------- 퍼즐 가져오기 ---------- */
const cache = {};
async function getJSON(u){ const r = await fetch(u); if(!r.ok) throw new Error(r.status); return r.json(); }
const fromLichess = j => { const p = j.puzzle; return {id:p.id, fen:p.fen, lm:p.lastMove && [p.lastMove.slice(0,2), p.lastMove.slice(2,4)], line:p.solution, rating:p.rating, themes:p.themes, url:`https://lichess.org/training/${p.id}`, from:"Lichess"}; };
async function daily(which){ if(cache[which]) return cache[which]; let p;
  if(which==="lichess"){ p = fromLichess(await getJSON("https://lichess.org/api/puzzle/daily")); p.url = "https://lichess.org/training/daily"; }
  else { const j = await getJSON("https://api.chess.com/pub/puzzle"), c = new Chess(j.fen), line = [];
    let txt = j.pgn.replace(/\[[^\]]*\]/g, " ").replace(/\{[^}]*\}/g, " ").replace(/;.*$/gm, " "); while(/\([^()]*\)/.test(txt)) txt = txt.replace(/\([^()]*\)/g, " ");
    for(const w of txt.replace(/\d+\.+/g, " ").replace(/\$\d+/g, " ").split(/\s+/)){ if(!w || /^(\*|1-0|0-1|1\/2-1\/2)$/.test(w)) continue; const m = c.move(w, {sloppy:true}); if(!m) break; line.push(m.from+m.to+(m.promotion || "")); } if(!line.length) throw new Error("pgn");
    p = {id:"cc"+j.publish_time, fen:j.fen, line, themes:[], title:j.title, url:j.url, from:"Chess.com"}; }
  p.daily = which; return cache[which] = p; }
async function fromPool(){ const lv = store.get("lv", 1), th = store.get("th", ""), k = "pool"+lv; if(!cache[k]) cache[k] = await getJSON(`chess/data/p${lv}.json`);
  const seen = store.get("seen", {}), S = new Set(seen[lv] || []); let L = cache[k].filter(x => !th || x[4].split(" ").includes(th)), N = L.filter(x => !S.has(x[0]));
  if(!N.length && L.length){ try { const d = ["easiest","easier","normal","harder","hardest","hardest"][lv], p = fromLichess(await getJSON(`https://lichess.org/api/puzzle/next?difficulty=${d}${th ? "&angle="+th : ""}`)); return p; } catch(e){ seen[lv] = (seen[lv] || []).filter(id => !L.some(x => x[0]===id)); store.set("seen", seen); N = L; } }
  const x = N[Math.floor(Math.random()*N.length)], u = x[2].split(" "), c = new Chess(x[1]); c.move(uci(u[0]));
  return {id:x[0], pre:{fen:x[1], uci:u[0]}, fen:c.fen(), lm:[u[0].slice(0,2), u[0].slice(2,4)], line:u.slice(1), rating:x[3], themes:x[4].split(" "), url:`https://lichess.org/training/${x[0]}`, from:"Lichess", lv}; }
function markSeen(){ if(P.daily){ const d = store.get("daily", {}); d[P.daily] = P.id; store.set("daily", d); picks(); return; }
  if(P.lv===undefined) return; const s = store.get("seen", {}); s[P.lv] = [...new Set([...(s[P.lv] || []), P.id])]; store.set("seen", s); }

/* ---------- 시작 ---------- */
async function load(which){ const my = ++token; src = which; store.set("src", which); picks(); $("#filter").hidden = which!=="pool"; state = "load"; P = null; panel("퍼즐을 불러오는 중…"); B.el.querySelector(".promo")?.remove();
  let p; try { p = which==="pool" ? await fromPool() : await daily(which); } catch(e){ if(my!==token) return; state = "fail"; panel(); return; }
  if(my!==token) return; P = p; P.steps = []; { const c = new Chess(P.fen); P.ok = true; for(const u of P.line){ const before = c.fen(), m = c.move(uci(u)); if(!m) break; P.steps.push({...m, before, fen:c.fen()}); } }
  P.me = P.fen.split(" ")[1]; flipped = P.me==="b"; start(my); }
async function start(my){ g = new Chess(P.fen); idx = 0; ply = 0; note = why = ""; hint = 0; wrong = null; state = "play";
  if(P.pre){ state = "pre"; B.cg.set({fen:P.pre.fen, orientation:colorOf(flipped ? "b" : "w"), lastMove:undefined, check:false, movable:{color:undefined, dests:new Map()}}); panel(); await wait(550); if(my!==token) return; state = "play"; moveSound(P.pre.uci && new Chess(P.pre.fen).move(uci(P.pre.uci)).san); }
  paint(); panel(); }

/* ---------- 그리기 ---------- */
function paint(){ if(!P) return; const done = state==="done", fen = done ? (ply ? P.steps[ply-1].fen : P.fen) : g.fen(), s = done ? P.steps[ply-1] : P.steps[idx-1], c = new Chess(fen), can = state==="play" && c.turn()===P.me;
  B.cg.set({fen, orientation:colorOf(flipped ? "b" : "w"), turnColor:colorOf(c.turn()), lastMove: s ? [s.from, s.to] : P.lm, check:c.in_check(), movable:{color: can ? colorOf(P.me) : undefined, dests: can ? destsOf(c) : new Map()}});
  const sh = []; if(state==="play" && hint && P.steps[idx]){ const n = P.steps[idx]; sh.push(hint>1 ? {orig:n.from, dest:n.to, brush:"green"} : {orig:n.from, brush:"green"}); }
  if(wrong?.reply) sh.push({orig:wrong.reply.slice(0,2), dest:wrong.reply.slice(2,4), brush:"red"}); B.cg.setAutoShapes(sh); }
const num = i => { const a = P.fen.split(" "), n = (+a[5] || 1), b = a[1]==="b" ? 1 : 0, k = i+b; return k%2 ? (i===0 ? `${n+(k>>1)}...` : "") : `${n+(k>>1)}.`; };
function panel(msg){ const el = $("#pp"), nav = state==="done"; $("#pPrev").disabled = !nav || !ply; $("#pNext").disabled = !nav || ply>=P.steps.length; $("#pCnt").textContent = nav ? `${ply} / ${P.steps.length}` : "";
  if(state==="load"){ el.innerHTML = `<div class="say">${msg}</div>`; $("#meta").innerHTML = ""; return; }
  if(state==="fail"){ el.innerHTML = `<div class="turn">퍼즐을 불러오지 못했어요</div><div class="say">${src==="pool" ? "인터넷 연결을 확인하고 다시 눌러 주세요." : `${src==="lichess" ? "Lichess" : "Chess.com"}에서 답이 없어요. 잠시 뒤에 다시 해 보거나, 계속 풀기로 넘어가세요.`}</div><div class="row acts"><button class="on" id="aRetry">다시 불러오기</button>${src==="pool" ? "" : '<button id="aPool">계속 풀기</button>'}</div>`; $("#meta").innerHTML = src==="pool" ? "" : `<a href="${src==="lichess" ? "https://lichess.org/training/daily" : "https://www.chess.com/daily"}" target="_blank" rel="noopener">${src==="lichess" ? "Lichess" : "Chess.com"}에서 바로 풀기</a>`; bind(); return; }
  const meta = [P.daily ? `오늘의 퍼즐` : "", P.rating && state==="done" ? `난이도 ${P.rating}` : "", `<a href="${esc(P.url)}" target="_blank" rel="noopener">${P.from}에서 보기</a>`]; $("#meta").innerHTML = meta.filter(Boolean).map(x => `<span>${x}</span>`).join("");
  if(state!=="done"){ const mate = P.themes.find(t => /^mateIn/.test(t));
    el.innerHTML = `${P.title ? `<div class="meta" style="margin-bottom:6px">${esc(P.title)}</div>` : ""}<div class="turn"><i class="${P.me==="b" ? "b" : ""}"></i>${side(P.me)} 차례예요</div><div class="say" aria-live="polite">${note || "가장 좋은 수를 찾아보세요."}</div>${why ? `<div class="why">${why}</div>` : ""}<div class="row acts">${wrong && !why ? '<button id="aWhy">왜 안 될까요?</button>' : ""}<button id="aHint"${hint>1 ? " disabled" : ""}>${hint ? "갈 곳도 보기" : "힌트"}</button><button id="aShow">정답 보기</button>${P.daily ? "" : '<button id="aNext">넘기기</button>'}</div>`; }
  else { const T = explainThemes(P.themes), s = P.steps[ply-1];
    el.innerHTML = `<div class="turn ${P.shown ? "" : "ok"}">${P.shown ? "정답은 이렇게 이어져요" : "맞았어요!"}</div><div class="say">${s ? `<b>${side(s.color)} ${esc(s.san)}</b> ${rich(tell(s.before, {from:s.from, to:s.to, promotion:s.promotion}, P.steps[ply-2]))}` : `${side(P.me)}이 둘 차례예요. ▶를 누르면 한 수씩 볼 수 있어요.`}</div><div class="mvs">${P.steps.map((m, i) => `<span data-p="${i+1}" class="${ply===i+1 ? "cur" : ""}">${num(i)}${esc(m.san)}</span>`).join(" ")}</div>${T.length ? `<div class="themes">${T.map(t => `<p><b>${THEME[t][0]}</b> ${THEME[t][1]}</p>`).join("")}</div>` : ""}<div class="row acts"><button class="on" id="aNext">${P.daily ? "계속 풀기" : "다음 퍼즐"}</button><button id="aAgain">다시 풀기</button><button id="aCopy">질문할 내용 복사</button></div>`;
    el.querySelectorAll(".mvs span").forEach(e => { e.onclick = () => go(+e.dataset.p); }); }
  bind(); }
function bind(){ const on = (id, f) => { const b = $("#"+id); if(b) b.onclick = () => f(b); };
  on("aRetry", () => load(src)); on("aPool", () => load("pool")); on("aHint", () => { hint++; paint(); panel(); }); on("aShow", reveal); on("aNext", () => load("pool")); on("aAgain", () => { P.shown = false; start(++token); });
  on("aWhy", explainWrong);
  on("aCopy", b => copy(b, `[체스 퍼즐]\n시작 위치(FEN): ${P.fen}\n${side(P.me)} 차례\n정답: ${P.steps.map((m, i) => num(i)+m.san).join(" ")}${P.themes.length ? `\n주제: ${P.themes.filter(t => THEME[t]).map(t => THEME[t][0]).join(", ")}` : ""}${ply ? `\n지금 보는 수: ${num(ply-1) || ""}${P.steps[ply-1].san}` : ""}\n\n질문: `)); }
function go(n){ n = Math.max(0, Math.min(P.steps.length, n)); if(state!=="done" || n===ply) return; const f = n===ply+1; ply = n; if(f) moveSound(P.steps[n-1].san); paint(); panel(); }

/* ---------- 두기 ---------- */
async function moved(from, to){ const my = token, want = P.steps[idx]; if(state!=="play") return paint(); let pr; if(needsPromo(g, from, to)){ pr = await askPromo(B.el, P.me); if(my!==token) return; }
  const c = new Chess(g.fen()), m = c.move({from, to, promotion:pr || "q"}); if(!m) return paint(); moveSound(m.san);
  const same = from===want.from && to===want.to && (!want.promotion || want.promotion===pr), mate = c.in_checkmate();
  hint = 0; why = ""; wrong = null;
  if(same || mate){ if(!same){ P.steps = [...P.steps.slice(0, idx), {...m, before:g.fen(), fen:c.fen()}]; } g = c; idx++; if(idx>=P.steps.length) return finish(false);
    state = "reply"; note = `<span class="ok"><b class="ok">${esc(m.san)}</b> 맞아요.</span> 상대가 받는 중이에요.`; paint(); panel(); await wait(500); if(my!==token) return;
    const r = P.steps[idx]; g.move({from:r.from, to:r.to, promotion:r.promotion}); idx++; moveSound(r.san); if(idx>=P.steps.length) return finish(false); state = "play"; note = `<span class="ok">맞아요.</span> 상대는 <b>${esc(r.san)}</b>로 받았어요. 다음 수도 찾아보세요.`; paint(); panel(); return; }
  state = "wrong"; wrong = {san:m.san, fen:c.fen(), mv:m, before:g.fen()}; B.cg.set({highlight:{custom:new Map([[to, "bad"]])}, movable:{color:undefined}}); errSound(); await wait(650); if(my!==token) return;
  B.cg.set({highlight:{custom:new Map()}}); state = "play"; note = `<span class="no"><b class="no">${esc(m.san)}</b>보다 좋은 수가 있어요.</span> 다시 찾아보세요.`; paint(); panel(); }
function finish(shown){ P.shown = shown; state = "done"; ply = P.steps.length; hint = 0; wrong = null; why = note = ""; markSeen(); paint(); panel(); if(!shown) setTimeout(okSound, 120); }
async function reveal(){ const my = ++token; B.el.querySelector(".promo")?.remove(); const from = idx; P.shown = true; state = "done"; ply = from; hint = 0; wrong = null; why = note = ""; markSeen(); paint(); panel();
  for(let n = from+1; n<=P.steps.length; n++){ await wait(n===from+1 ? 350 : 950); if(my!==token || state!=="done" || ply!==n-1) return; go(n); } }

/* 틀린 수를 엔진으로 받아 보기 */
async function explainWrong(){ const my = token, W = wrong; if(!W) return; why = "엔진이 확인하는 중이에요…"; panel(); let r, b; try { r = await search(W.fen, 1200); b = await search(W.before, 800); } catch(e){ if(my===token && wrong===W){ why = "엔진을 불러오지 못했어요."; panel(); } return; }
  if(my!==token || wrong!==W) return; const c = new Chess(W.fen);
  if(!r || !r.pv[0]){ why = c.in_draw() || c.in_stalemate() ? `**${W.san}**를 두면 비겨 버려요.` : "설명을 만들지 못했어요."; why = rich(why); panel(); return; }
  const m = c.move(uci(r.pv[0])); W.reply = r.pv[0]; let t = `상대가 **${m.san}**로 받아요(빨간 화살표). `;
  if(r.mate>0) t += r.mate===1 ? "그러면 바로 메이트를 당해요." : `그러면 ${r.mate}수 안에 메이트를 당해요.`;
  else if(r.mate<0) t += `이겨 가는 건 맞지만 메이트까지 ${-r.mate}수나 걸려요. 더 빠른 길이 있어요.`;
  else { const th = threats(c.fen(), m.to), mine = -r.cp, best = b?.mate>0 ? "메이트가 있는 자리예요" : b && b.cp!=null ? `${b.cp>0 ? "+" : ""}${b.cp.toFixed(1)}` : "";
    t += m.captured ? `그러면 ${m.to}의 ${josa(NAME[m.captured],"을","를")} ${c.moves({verbose:true}).some(x => x.to===m.to) ? "내주게 돼요." : "그냥 잃어요."} ` : th.length ? `그러면 ${th[0].sq} ${josa(NAME[th[0].t],"이","가")} 위험해져요. ` : b?.mate>0 ? "" : "그러면 바로 이득을 볼 방법이 없어요. ";
    t += b?.mate>0 ? `${b.mate===1 ? "한 수 만에" : b.mate+"수 안에"} 메이트할 수 있는 자리인데, 그 기회를 놓쳐요.` : `내 쪽에서 본 점수는 정답일 때 ${best}, 이 수는 ${mine>0 ? "+" : ""}${mine.toFixed(1)}${/[2459]$/.test(mine.toFixed(1)) ? "예요" : "이에요"}(폰 하나가 1점).`; }
  why = rich(t); paint(); panel(); }

/* ---------- 위쪽 고르기 ---------- */
function picks(){ const d = store.get("daily", {}), L = [["lichess","오늘의 퍼즐","Lichess"],["chesscom","오늘의 퍼즐","Chess.com"],["pool","계속 풀기","퍼즐 24,000개"]];
  $("#pick").innerHTML = L.map(([k, a, b]) => `<button data-k="${k}" class="${src===k ? "on" : ""}">${a}<small>${b}${cache[k] && d[k]===cache[k].id ? " · 풀었어요" : ""}</small></button>`).join("") + `<a class="ext" href="${CLAUDE}" target="_blank" rel="noopener">스크린샷 해설 ↗</a>`;
  document.querySelectorAll("#pick button").forEach(b => { b.onclick = () => load(b.dataset.k); }); }
export function openPuzzle(){ if(B){ B.cg.redrawAll(); return; }
  B = makeBoard($("#pbd"), {movable:{free:false, showDests:true, events:{after:moved}}});
  $("#lv").innerHTML = LV.map((n, i) => `<option value="${i}">${n}</option>`).join(""); $("#lv").value = store.get("lv", 1);
  $("#th").innerHTML = '<option value="">전부 섞어서</option>' + PICK.map(([h, L]) => `<optgroup label="${h}">${L.map(t => `<option value="${t}">${THEME[t][0]}</option>`).join("")}</optgroup>`).join(""); $("#th").value = store.get("th", "");
  $("#lv").onchange = e => { store.set("lv", +e.target.value); load("pool"); }; $("#th").onchange = e => { store.set("th", e.target.value); load("pool"); };
  $("#pPrev").onclick = () => go(ply-1); $("#pNext").onclick = () => go(ply+1); $("#pFlip").onclick = () => { flipped = !flipped; B.cg.set({orientation:colorOf(flipped ? "b" : "w")}); };
  document.addEventListener("keydown", e => { if($("#v-puzzle").hidden || /INPUT|SELECT/.test(e.target.tagName)) return; if(e.key==="ArrowRight"){ if(state==="done" && ply>=P.steps.length) return; go(ply+1); } if(e.key==="ArrowLeft") go(ply-1); });
  load(store.get("src", "lichess")); }
