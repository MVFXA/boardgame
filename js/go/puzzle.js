/* 바둑 퍼즐: 풀기, 정답, 한 문장씩 넘기는 해설 */
import { esc, store, moveSound } from "../common.js?v=2701020935";
import { explain, wheelKeys, ib } from "../steps.js?v=2701020935";
import { goGloss } from "../themes.js?v=2701020935";
import { makeGo, viewOf } from "./board.js?v=2701020935";
import { put, stones, other } from "./logic.js?v=2701020935";
const $ = s => document.querySelector(s), N = 19, side = c => c==="b" ? "흑" : "백";
let G = null, L = null, P = null, state = "", st = {}, node = null, n = 0, ko = null, hint = 0, note = "", X = null, hist = [];
const next = '<button class="on" id="gGo">다음 퍼즐</button>';
/* 수순을 따라간 장면들 */
const walk = m => { const o = [{st:stones(P.b, P.w)}]; let c = "b", k = null; for(const p of m.split(" ")){ const z = o[o.length-1], r = put(z.st, p, c, N, k); if(r.no) break; o.push({st:r.st, last:p, x:r.cap.length}); k = r.ko; c = other(c); } return o; };
const good = t => !!t && (t.ok || Object.values(t.k || {}).some(good));
/* 정답 해설의 수순과 같은 길이면 그 답수를, 아니면 첫 번째 답수를 둔다 */
const reply = t => { const K = Object.keys(t.k || {}), w = P.x[0].m.split(" ")[n]; return K.includes(w) ? w : K[0]; };
async function load(id){ L ??= await (await fetch("go/data/p.json?v=2701020935")).json(); const i = id ? L.findIndex(p => p.id===id) : -1, at = i>=0 ? i : ((store.get("goAt", -1)+1) % L.length); store.set("goAt", at); P = L[at]; history.replaceState(null, "", "#g-"+P.id); start(); }
function start(){ st = stones(P.b, P.w); node = {k:P.tree}; n = 0; ko = null; hint = 0; note = ""; X = null; hist = []; state = "play"; G.size(N, viewOf(st, N)); G.draw({st}); panel(); }
const first = () => Object.keys(node.k || {}).find(m => good(node.k[m]));
function panel(){ const el = $("#gp"); el.classList.add("fix"); el.innerHTML = `<div class="turn"><i class="b"></i>흑 차례예요<span class="rate">쉬움</span></div><div class="say" aria-live="polite">${note || `<b>${esc(P.goal)}</b>를 찾아보세요.`}</div><div class="foot">${state==="wrong" ? '<button class="on" id="gBack">다시 두기</button>' : `<button id="gHint"${hint ? " disabled" : ""}>힌트</button>`}<button id="gShow">정답 보기</button><button id="gGo">넘기기</button></div>`;
  G.play(state==="play" ? "b" : null, p => !st[p]); on("gBack", back); on("gHint", () => { hint = 1; note = "표시한 세 자리 중에 답이 있어요."; G.draw({st, last:hist.length ? hist[hist.length-1] : null, marks:near3()}); panel(); }); on("gShow", showX); on("gGo", () => load()); }
const on = (id, f) => { const b = $("#"+id); if(b) b.onclick = f; };
/* 힌트: 답과, 틀린 길로 나와 있는 자리 둘. 늘 같은 순서로 */
const near3 = () => { const a = first(), K = Object.keys(node.k).filter(m => m!==a), E = [a, ...K]; for(const z of [...new Set(P.x.flatMap(x => x.m.split(" ")))]) if(!E.includes(z) && !st[z]) E.push(z); return E.slice(0, 3).sort(); };
let saved = null;
function back(){ st = saved.st; ko = saved.ko; state = "play"; note = ""; G.draw({st, last:saved.last}); panel(); }
function played(p){ if(state!=="play") return; const r = put(st, p, "b", N, ko); if(r.no){ note = r.no==="ko" ? "패라서 바로 되따낼 수 없어요. 다른 곳에 둬 보세요." : "둘 수 없는 자리예요. 활로가 없어요."; return panel(); }
  saved = {st, ko, last:hist[hist.length-1]}; hint = 0; moveSound(r.cap.length ? "x" : ""); const t = node.k?.[p]; st = r.st; ko = r.ko; G.draw({st, last:p});
  if(good(t)){ hist.push(p); n++; node = t; note = ""; if(t.ok || !t.k) return done(); const w = reply(t), my = P; state = "wait"; panel(); return setTimeout(() => { if(P!==my || state!=="wait") return; const z = put(st, w, "w", N, ko); moveSound(z.cap.length ? "x" : ""); st = z.st; ko = z.ko; hist.push(w); n++; node = t.k[w]; G.draw({st, last:w}); state = "play"; note = `백이 ${w}에 뒀어요. 이어서 둬 보세요.`; panel(); }, 550); }
  const w = t?.k && Object.keys(t.k)[0]; state = "wrong";
  if(w){ const my = P; note = "여기에 두면 백이 바로 받아요."; panel(); return setTimeout(() => { if(P!==my || state!=="wrong") return; const z = put(st, w, "w", N, ko); if(!z.no){ moveSound(z.cap.length ? "x" : ""); G.draw({st:z.st, last:w}); } note = t.ko || t.k[w].ko ? `백이 <b>${w}</b>에 두면 패가 나요. 더 좋은 수가 있어요.` : `백이 <b>${w}</b>에 두면 뜻대로 되지 않아요. 다시 찾아보세요.`; panel(); }, 550); }
  note = "여기는 답이 아니에요. 다시 찾아보세요."; panel(); }
function done(){ state = "done"; G.play(null); const el = $("#gp"); el.innerHTML = `<div class="turn ok">맞았어요!<span class="rate">쉬움</span>${next}</div><div class="say">${esc(P.goal)}는 <b>${hist[0]}</b>예요.</div><div class="foot">${ib("gAgain", "again", "다시 풀기")}<button id="gX">자세한 해설</button></div>`; on("gGo", () => load()); on("gX", showX); on("gAgain", start); }

/* 해설 */
function showX(){ state = "explain"; G.play(null); X = explain($("#gp"), {id:"g", x:P.x, lv:"쉬움", scenes:walk, draw:(z, marks) => G.draw({st:z.st, last:z.last, marks}), gloss:goGloss, name:(p, j) => `${side(j%2 ? "w" : "b")} ${p}`, peek:p => p, next:() => load(), again:start,
  ask:`[바둑 사활 문제]\n${P.goal}, 흑 차례\n흑돌: ${P.b.join(" ")}\n백돌: ${P.w.join(" ")}`}); }
export function openGoPuzzle(h = ""){ const id = h.startsWith("g-") ? h.slice(2) : null; if(!G){ G = makeGo($("#gbd"), played);
    wheelKeys("#v-gpuzzle", "#gp", "#gbd", () => state==="explain" && X); }
  if(id && P?.id===id) return; if(id || !P) load(id); else history.replaceState(null, "", "#g-"+P.id); }
