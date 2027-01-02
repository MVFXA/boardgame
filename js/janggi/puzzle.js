/* 장기 퍼즐: 외통 문제 풀기, 정답, 해설 */
import { esc, store, stoneSound } from "../common.js?v=2701030059";
import { jgGloss } from "../themes.js?v=2701030059";
import { explain, wheelKeys, ib } from "../steps.js?v=2701030059";
import { makeJanggi } from "./board.js?v=2701030059";
import { parse, legal, move, nameOf, split } from "./logic.js?v=2701030059";
const $ = s => document.querySelector(s); let G = null, L = null, P = null, X = null, state = "", g = {}, node = null, n = 0, last = null, hint = false, note = "";
const next = '<button class="on" id="jGo">다음 퍼즐</button>', on = (id, f) => { const b = $("#"+id); if(b) b.onclick = f; };
/* 받침에 맞는 토씨. 자리 이름은 끝 숫자를 읽는 소리로 고른다 */
const ro = s => s+(/[36]$|10$/.test(s) ? "으로" : "로"), eul = w => w+((w.charCodeAt(w.length-1)-0xac00)%28 ? "을" : "를");
const walk = m => { const o = [{g:parse(P.fen)}]; for(const p of m.split(" ")){ const a = o[o.length-1].g, [s, t] = split(p); o.push({g:move(a, p), last:p, x:s!==t && !!a[t]}); } return o; };
const step = m => { const [a, b] = split(m), x = a!==b && !!g[b]; stoneSound(); g = move(g, m); last = m; G.draw({g, last}); };
async function load(id){ L ??= await (await fetch("janggi/data/p.json?v=2701030059")).json(); const i = id ? L.findIndex(p => p.id===id) : -1, at = i>=0 ? i : ((store.get("jgAt", -1)+1) % L.length); store.set("jgAt", at); P = L[at]; history.replaceState(null, "", "#j-"+P.id); start(); }
function start(){ g = parse(P.fen); node = P.tree; n = 0; last = null; hint = false; note = ""; X = null; state = "play"; G.draw({g}); panel(); }
const count = ["", "한", "두", "세"];
function panel(){ const el = $("#jp"); el.classList.add("fix"); el.innerHTML = `<div class="turn"><i class="cho"></i>초 차례예요<span class="rate">${P.lv}</span></div><div class="say" aria-live="polite">${note || `<b>${count[P.n]} 수</b> 만에 외통을 만들어 보세요.`}</div><div class="foot">${state==="wrong" ? '<button class="on" id="jBack">다시 두기</button>' : `<button id="jHint"${hint ? " disabled" : ""}>힌트</button>`}<button id="jShow">정답 보기</button><button id="jGo">넘기기</button></div>`;
  G.play(state==="play" ? "w" : null, s => legal(g, true, s).map(m => split(m)[1]));
  on("jBack", () => { ({g, last} = saved); state = "play"; note = ""; G.draw({g, last}); panel(); }); on("jHint", () => { hint = true; note = "표시한 기물을 움직여 보세요."; G.draw({g, last, marks:[split(Object.keys(node.k)[0])[0]]}); panel(); }); on("jShow", showX); on("jGo", () => load()); }
let saved = null;
function played(m){ if(state!=="play") return; saved = {g, last}; hint = false; const t = node.k[m], my = P; step(m);
  if(t){ n++; if(t.ok) return done(); state = "wait"; note = ""; panel(); return setTimeout(() => { if(P!==my || state!=="wait") return; const r = t.r, [a, b] = split(r), p = g[a], x = a!==b && g[b]; step(r); n++; node = t; state = "play"; note = a===b ? "한이 한 수 쉬었어요. 이어서 둬 보세요." : `한이 ${x ? `${nameOf(p)}${nameOf(p)==="궁" || nameOf(p)==="병" || nameOf(p)==="상" ? "으로" : "로"} ${eul(nameOf(x))} 잡았어요` : `${eul(nameOf(p))} ${ro(b)} 옮겼어요`}. 이어서 둬 보세요.`; panel(); }, 600); }
  const r = node.w[m]; state = "wrong"; note = "이 수에는 한이 버틸 방법이 있어요."; panel(); setTimeout(() => { if(P!==my || state!=="wrong") return; const [a, b] = split(r), p = g[a], x = a!==b && g[b]; step(r);
    note = a===b ? "한이 한 수 쉬어도 바로 외통이 되지 않아요. 다시 찾아보세요." : x ? `한이 ${nameOf(p)}${/궁|병|상/.test(nameOf(p)) ? "으로" : "로"} <b>${b}의 ${eul(nameOf(x))}</b> 잡아요. 다시 찾아보세요.` : `한이 <b>${eul(nameOf(p))} ${ro(b)}</b> 옮기면 외통이 되지 않아요. 다시 찾아보세요.`; panel(); }, 600); }
function done(){ state = "done"; G.play(null); const el = $("#jp"); el.innerHTML = `<div class="turn ok">맞았어요!<span class="rate">${P.lv}</span>${next}</div><div class="say">궁이 피할 곳이 없어서 <b>외통</b>이에요.</div><div class="foot">${ib("jAgain", "again", "다시 풀기")}<button id="jX">자세한 해설</button></div>`; on("jGo", () => load()); on("jX", showX); on("jAgain", start); }
const all = c => { const z = parse(P.fen); return Object.keys(z).filter(s => (z[s]===z[s].toUpperCase())===c).map(s => nameOf(z[s])+" "+s).join(", "); };
function showX(){ state = "explain"; G.play(null); X = explain($("#jp"), {id:"j", sound:stoneSound, x:P.x, lv:P.lv, scenes:walk, draw:(z, marks) => G.draw({...z, marks}), gloss:jgGloss, next:() => load(), again:start, peek:m => split(m).join("-"),
  name:(m, j, S) => { const [a, b] = split(m); return `${j%2 ? "한" : "초"} ${a===b ? "쉼" : nameOf(S[j].g[a])+" "+b}`; }, ask:`[장기 외통 문제]\n초 차례, ${P.n}수 외통 (가로 a~i, 세로 1~10, 초가 아래쪽)\n초: ${all(true)}\n한: ${all(false)}`}); }
export function openJgPuzzle(h = ""){ const id = h.startsWith("j-") ? h.slice(2) : null; if(!G){ G = makeJanggi($("#jbd"), played); wheelKeys("#v-jpuzzle", "#jp", "#jbd", () => state==="explain" && X); }
  if(id && P?.id===id) return; if(id || !P) load(id); else history.replaceState(null, "", "#j-"+P.id); }
