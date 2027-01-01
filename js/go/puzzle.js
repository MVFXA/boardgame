/* 바둑 퍼즐: 풀기, 정답, 한 문장씩 넘기는 해설 */
import { rich, esc, store, copy, moveSound } from "../common.js?v=2701020728";
import { IC } from "../icons.js?v=2701020728";
import { goGloss } from "../themes.js?v=2701020728";
import { makeGo, viewOf } from "./board.js?v=2701020728";
import { put, stones, other } from "./logic.js?v=2701020728";
const $ = s => document.querySelector(s), N = 19, side = c => c==="b" ? "흑" : "백";
let G = null, L = null, P = null, state = "", st = {}, node = null, n = 0, ko = null, hint = 0, note = "", X = null, hist = [];
const ib = (id, ic, t) => `<button class="ib gh" id="${id}" aria-label="${t}" title="${t}">${IC[ic]}</button>`;
const steps = `<span class="stp"><button class="ib" id="gPrev" aria-label="이전">${IC.prev}</button><span class="cnt" id="gCnt"></span><button class="ib" id="gNext" aria-label="다음">${IC.next}</button></span>`;
const next = '<button class="on" id="gGo">다음 퍼즐</button>';
/* 수순을 따라간 장면들 */
const walk = m => { const o = [{st:stones(P.b, P.w)}]; let c = "b", k = null; for(const p of m.split(" ")){ const z = o[o.length-1], r = put(z.st, p, c, N, k); if(r.no) break; o.push({st:r.st, last:p, cap:r.cap}); k = r.ko; c = other(c); } return o; };
const good = t => !!t && (t.ok || Object.values(t.k || {}).some(good));
/* 정답 해설의 수순과 같은 길이면 그 답수를, 아니면 첫 번째 답수를 둔다 */
const reply = t => { const K = Object.keys(t.k || {}), w = P.x[0].m.split(" ")[n]; return K.includes(w) ? w : K[0]; };
async function load(id){ L ??= await (await fetch("go/data/p.json?v=2701020728")).json(); const i = id ? L.findIndex(p => p.id===id) : -1, at = i>=0 ? i : ((store.get("goAt", -1)+1) % L.length); store.set("goAt", at); P = L[at]; history.replaceState(null, "", "#g-"+P.id); start(); }
function start(){ st = stones(P.b, P.w); node = {k:P.tree}; n = 0; ko = null; hint = 0; note = ""; X = null; hist = []; state = "play"; G.size(N, viewOf(st, N)); G.draw({st}); panel(); }
const first = () => Object.keys(node.k || {}).find(m => good(node.k[m]));
function panel(){ const el = $("#gp"); el.classList.add("fix"); el.innerHTML = `<div class="turn"><i class="b"></i>흑 차례예요<span class="rate">쉬움</span></div><div class="say" aria-live="polite">${note || `<b>${esc(P.goal)}</b>를 찾아보세요.`}</div><div class="foot">${state==="wrong" ? '<button class="on" id="gBack">다시 두기</button>' : `<button id="gHint"${hint ? " disabled" : ""}>힌트</button>`}<button id="gShow">정답 보기</button><button id="gGo">넘기기</button></div>`;
  G.play(state==="play" ? "b" : null, p => !st[p]); on("gBack", back); on("gHint", () => { hint = 1; note = "표시한 세 자리 중에 답이 있어요."; G.draw({st, last:hist.length ? hist[hist.length-1] : null, marks:near3()}); panel(); }); on("gShow", () => explain()); on("gGo", () => load()); }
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
function done(){ state = "done"; G.play(null); const el = $("#gp"); el.innerHTML = `<div class="turn ok">맞았어요!<span class="rate">쉬움</span>${next}</div><div class="say">${esc(P.goal)}는 <b>${hist[0]}</b>예요.</div><div class="foot">${ib("gAgain", "again", "다시 풀기")}<button id="gX">자세한 해설</button></div>`; on("gGo", () => load()); on("gX", () => explain()); on("gAgain", start); }

/* ---------- 해설 ---------- */
const html = t => t.split(/(\[[^\]]+\]\([^)]*\))/).map(s => { const m = s.match(/^\[([^\]]+)\]\(([^)]*)\)$/); return m ? `<span class="hv" tabindex="0" data-m="${m[2]}">${goGloss(rich(m[1]))}</span>` : goGloss(rich(s)); }).join("");
function explain(){ state = "explain"; G.play(null); const el = $("#gp"), S = P.x.map(x => walk(x.m)); let br = 0, k = 0, saved = 0, lead = 0; el.classList.add("fix");
  const main = P.x[0], alts = P.x.slice(1);
  el.innerHTML = `<div class="turn">해설<span class="rate">쉬움</span>${next}</div><div class="xt" id="gt">${P.x.map(x => `<div class="xs"><p>${x.s.map(([, t], j) => `<span class="sg">${html(t)}</span>${j<x.s.length-1 ? '<span class="sp"> </span>' : ""}`).join("")}</p></div>`).join("")}</div>${alts.length ? `<div class="opt"><div>${alts.map((x, i) => `<button data-i="${i+1}">${esc(x.q)}</button>`).join("")}</div><div><button id="gRet" class="bk">${IC.prev}정답으로 돌아가기</button></div></div>` : ""}<div class="ml lit"><div class="mvs"></div></div><div class="foot">${steps}${ib("gAgain", "again", "다시 풀기")}${ib("gCopy", "copy", "질문할 내용 복사")}</div>`;
  const X$ = [...el.querySelectorAll(".xs")], mv = el.querySelector(".mvs"), opt = el.querySelector(".opt"), pre = i => { const a = main.m.split(" "), b = P.x[i].m.split(" "); let q = 0; while(a[q]===b[q]) q++; return q; };
  const list = () => br ? [[pre(br), null, ""], ...P.x[br].s] : main.s, lane = i => (i ? '<em>다르게 둘 때</em> ' : "")+P.x[i].m.split(" ").map((p, j) => `<span data-n="${j+1}">${side(j%2 ? "w" : "b")} ${p}</span>`).join(" ");
  { let h = 0; P.x.forEach((_, i) => { mv.innerHTML = lane(i); h = Math.max(h, mv.offsetHeight); }); mv.style.minHeight = h+"px"; }
  const marks = d => d ? d.split(",") : [], view = d => { const s = S[br][list()[k][0]]; G.draw({st:s.st, last:s.last, marks:marks(d)}); };
  const draw = snd => { const Q = list(), [p,, d] = Q[k], s = S[br][p], j = br ? k-1 : k; if(snd && s.last && Q[k-1]?.[0]!==p) moveSound(s.cap?.length ? "x" : ""); view(d);
    X$.forEach((e, i) => e.classList.toggle("now", i===br)); el.querySelectorAll(".sg").forEach(e => e.classList.remove("on", "bo")); const b = X$[br].querySelectorAll(".sg")[Math.max(0, j)]; b.classList.add("bo"); if(j>=0) b.classList.add("on"); { const t = $("#gt"); if(t.scrollHeight>t.clientHeight) b.scrollIntoView({block:"nearest"}); }
    mv.querySelectorAll("[data-n]").forEach(e => e.classList.toggle("cur", +e.dataset.n===p)); opt?.classList.toggle("in", !!br); $("#gCnt").textContent = `${k+1} / ${Q.length}`; $("#gPrev").disabled = !k; $("#gNext").disabled = k===Q.length-1; };
  const enter = i => { br = i; mv.innerHTML = lane(i); mv.querySelectorAll("[data-n]").forEach(e => { e.onclick = () => { clearTimeout(lead); const q = list().findIndex(z => z[0]===+e.dataset.n && z[1]!==null); if(q>=0){ k = q; draw(true); } }; }); };
  const go = d => { clearTimeout(lead); const t = k+d; if(t<0 || t>=list().length) return; k = t; draw(d>0); };
  X = {go, can:d => k+d>=0 && k+d<list().length, stop:() => clearTimeout(lead)}; enter(0); draw();
  on("gPrev", () => go(-1)); on("gNext", () => go(1)); on("gGo", () => { X.stop(); load(); }); on("gAgain", () => { X.stop(); start(); });
  on("gRet", () => { clearTimeout(lead); enter(0); k = saved; draw(); });
  el.querySelectorAll(".opt [data-i]").forEach(b => { const i = +b.dataset.i, p = P.x[i].m.split(" ")[pre(i)]; b.onclick = () => { const same = list()[k][0]===pre(i); saved = k; enter(i); k = 0; draw(); if(same) go(1); else lead = setTimeout(() => go(1), 700); };
    b.onpointerenter = e => { if(e.pointerType==="mouse" && !br && main.s[k][0]===pre(i)) view(p); }; b.onpointerleave = e => { if(e.pointerType==="mouse" && !br) view(list()[k][2]); }; });
  /* 글 속 자리에 마우스를 올리면 지금 판에 표시만 얹는다 */
  const xt = $("#gt"); let aim = null; xt.onpointermove = e => { if(e.pointerType!=="mouse") return; const h = e.target.closest(".hv"); if(h===aim) return; aim = h; view(h ? h.dataset.m : list()[k][2]); }; xt.onpointerleave = () => { if(aim){ aim = null; view(list()[k][2]); } };
  xt.onclick = e => { if(!matchMedia("(hover:none)").matches) return; const h = e.target.closest(".hv"); aim = h && h!==aim ? h : null; view(aim ? aim.dataset.m : list()[k][2]); };
  on("gCopy", e => copy(e.currentTarget, `[바둑 사활 문제]\n${P.goal}, 흑 차례\n흑돌: ${P.b.join(" ")}\n백돌: ${P.w.join(" ")}\n정답 수순: ${main.m}\n지금 보는 수순: ${P.x[br].m}\n보고 있는 해설: ${P.x[br].s.map(z => z[1]).join(" ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")}\n\n질문: `)); }
export function openGoPuzzle(h = ""){ const id = h.startsWith("g-") ? h.slice(2) : null; if(!G){ G = makeGo($("#gbd"), played);
    let sum = 0, last = 0; const wheel = e => { if(!X || state!=="explain" || e.ctrlKey || !e.deltaY) return; for(let b = e.target; b && b.id!=="gp" && b.id!=="gbd"; b = b.parentElement) if(b.scrollHeight>b.clientHeight+1 && /auto|scroll/.test(getComputedStyle(b).overflowY)) return; const d = e.deltaY>0 ? 1 : -1; if(!X.can(d)) return; e.preventDefault(); const now = performance.now(); if(now-last>300 || sum*e.deltaY<0) sum = 0; sum += e.deltaMode ? e.deltaY*40 : e.deltaY; if(Math.abs(sum)<40 || now-last<90) return; sum = 0; last = now; X.go(d); };
    for(const q of ["#gbd", "#gp"]) $(q).addEventListener("wheel", wheel, {passive:false});
    document.addEventListener("keydown", e => { if($("#v-gpuzzle").hidden || state!=="explain" || /INPUT|SELECT/.test(e.target.tagName)) return; if(e.key==="ArrowRight") X.go(1); if(e.key==="ArrowLeft") X.go(-1); }); }
  if(id && P?.id===id) return; if(id || !P) load(id); else history.replaceState(null, "", "#g-"+P.id); }
