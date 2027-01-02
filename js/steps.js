/* 바둑·장기가 같이 쓰는 해설: 한 문장씩 넘기기, 다른 수 보기 */
import { rich, esc, copy, moveSound } from "./common.js?v=2701022008";
import { IC } from "./icons.js?v=2701022008";
const $ = s => document.querySelector(s);
export const ib = (id, ic, t) => `<button class="ib gh" id="${id}" aria-label="${t}" title="${t}">${IC[ic]}</button>`;
/* o: id 단추 이름 앞 글자, x 해설 줄거리, lv 난이도, scenes(수순), draw(장면, 표시), gloss, name(수, 차례), peek(수) 다른 수 단추의 표시, ask(줄거리) 복사할 글, next, again */
export function explain(el, o){ const I = o.id, q$ = s => $("#"+I+s), on = (s, f) => { q$(s).onclick = f; }, main = o.x[0], alts = o.x.slice(1), S = o.x.map(x => o.scenes(x.m)); let br = 0, k = 0, saved = 0, lead = 0; el.classList.add("fix");
  const html = t => t.split(/(\[[^\]]+\]\([^)]*\))/).map(s => { const m = s.match(/^\[([^\]]+)\]\(([^)]*)\)$/); return m ? `<span class="hv" tabindex="0" data-m="${m[2]}">${o.gloss(rich(m[1]))}</span>` : o.gloss(rich(s)); }).join("");
  el.innerHTML = `<div class="turn">해설<span class="rate">${o.lv}</span><button class="on" id="${I}Go">다음 퍼즐</button></div><div class="xt" id="${I}t">${o.x.map(x => `<div class="xs"><p>${x.s.map(([, t], j) => `<span class="sg">${html(t)}</span>${j<x.s.length-1 ? '<span class="sp"> </span>' : ""}`).join("")}</p></div>`).join("")}</div>${alts.length ? `<div class="opt"><div>${alts.map((x, i) => `<button data-i="${i+1}">${esc(x.q)}</button>`).join("")}</div><div><button id="${I}Ret" class="bk">${IC.prev}정답으로 돌아가기</button></div></div>` : ""}<div class="ml lit"><div class="mvs"></div></div><div class="foot"><span class="stp"><button class="ib" id="${I}Prev" aria-label="이전">${IC.prev}</button><span class="cnt" id="${I}Cnt"></span><button class="ib" id="${I}Next" aria-label="다음">${IC.next}</button></span>${ib(I+"Again", "again", "다시 풀기")}${ib(I+"Copy", "copy", "질문할 내용 복사")}</div>`;
  const X$ = [...el.querySelectorAll(".xs")], mv = el.querySelector(".mvs"), opt = el.querySelector(".opt"), pre = i => { const a = main.m.split(" "), b = o.x[i].m.split(" "); let q = 0; while(a[q]===b[q]) q++; return q; };
  const list = () => br ? [[pre(br), null, ""], ...o.x[br].s] : main.s, lane = i => (i ? '<em>다르게 둘 때</em> ' : "")+o.x[i].m.split(" ").map((p, j) => `<span data-n="${j+1}">${o.name(p, j, S[i])}</span>`).join(" ");
  { let h = 0; o.x.forEach((_, i) => { mv.innerHTML = lane(i); h = Math.max(h, mv.offsetHeight); }); mv.style.minHeight = h+"px"; }
  const view = d => o.draw(S[br][list()[k][0]], d ? d.split(",") : []);
  const draw = snd => { const Q = list(), [p,, d] = Q[k], s = S[br][p], j = br ? k-1 : k; if(snd && s.last && Q[k-1]?.[0]!==p) (o.sound || moveSound)(s.x ? "x" : ""); view(d);
    X$.forEach((e, i) => e.classList.toggle("now", i===br)); el.querySelectorAll(".sg").forEach(e => e.classList.remove("on", "bo")); const b = X$[br].querySelectorAll(".sg")[Math.max(0, j)]; b.classList.add("bo"); if(j>=0) b.classList.add("on"); { const t = q$("t"); if(t.scrollHeight>t.clientHeight) b.scrollIntoView({block:"nearest"}); }
    mv.querySelectorAll("[data-n]").forEach(e => e.classList.toggle("cur", +e.dataset.n===p)); opt?.classList.toggle("in", !!br); q$("Cnt").textContent = `${k+1} / ${Q.length}`; q$("Prev").disabled = !k; q$("Next").disabled = k===Q.length-1; };
  const enter = i => { br = i; mv.innerHTML = lane(i); mv.querySelectorAll("[data-n]").forEach(e => { e.onclick = () => { clearTimeout(lead); const q = list().findIndex(z => z[0]===+e.dataset.n && z[1]!==null); if(q>=0){ k = q; draw(true); } }; }); };
  const go = d => { clearTimeout(lead); const t = k+d; if(t<0 || t>=list().length) return; k = t; draw(d>0); }, stop = () => clearTimeout(lead); enter(0); draw();
  on("Prev", () => go(-1)); on("Next", () => go(1)); on("Go", () => { stop(); o.next(); }); on("Again", () => { stop(); o.again(); });
  if(opt) on("Ret", () => { stop(); enter(0); k = saved; draw(); });
  el.querySelectorAll(".opt [data-i]").forEach(b => { const i = +b.dataset.i, p = o.x[i].m.split(" ")[pre(i)]; b.onclick = () => { const same = list()[k][0]===pre(i); saved = k; enter(i); k = 0; draw(); if(same) go(1); else lead = setTimeout(() => go(1), 700); };
    b.onpointerenter = e => { if(e.pointerType==="mouse" && !br && main.s[k][0]===pre(i)) view(o.peek(p)); }; b.onpointerleave = e => { if(e.pointerType==="mouse" && !br) view(list()[k][2]); }; });
  /* 글 속 자리에 마우스를 올리면 지금 판에 표시만 얹는다 */
  const xt = q$("t"); let aim = null; xt.onpointermove = e => { if(e.pointerType!=="mouse") return; const h = e.target.closest(".hv"); if(h===aim) return; aim = h; view(h ? h.dataset.m : list()[k][2]); }; xt.onpointerleave = () => { if(aim){ aim = null; view(list()[k][2]); } };
  xt.onclick = e => { if(!matchMedia("(hover:none)").matches) return; const h = e.target.closest(".hv"); aim = h && h!==aim ? h : null; view(aim ? aim.dataset.m : list()[k][2]); };
  on("Copy", e => copy(e.currentTarget, `${o.ask}\n정답 수순: ${main.m}\n지금 보는 수순: ${o.x[br].m}\n보고 있는 해설: ${o.x[br].s.map(z => z[1]).join(" ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")}\n\n질문: `));
  return {go, stop, can:d => k+d>=0 && k+d<list().length}; }
/* 해설을 보는 동안 휠과 방향키로 넘긴다. now()는 해설 중일 때만 explain의 결과를 준다 */
export function wheelKeys(sec, panel, board, now){ let sum = 0, last = 0;
  const wheel = e => { const X = now(); if(!X || e.ctrlKey || !e.deltaY) return; for(let b = e.target; b && b!==$(panel) && b!==$(board); b = b.parentElement) if(b.scrollHeight>b.clientHeight+1 && /auto|scroll/.test(getComputedStyle(b).overflowY)) return; const d = e.deltaY>0 ? 1 : -1; if(!X.can(d)) return; e.preventDefault(); const t = performance.now(); if(t-last>300 || sum*e.deltaY<0) sum = 0; sum += e.deltaMode ? e.deltaY*40 : e.deltaY; if(Math.abs(sum)<40 || t-last<90) return; sum = 0; last = t; X.go(d); };
  for(const q of [panel, board]) $(q).addEventListener("wheel", wheel, {passive:false});
  document.addEventListener("keydown", e => { const X = now(); if($(sec).hidden || !X || /INPUT|SELECT/.test(e.target.tagName)) return; if(e.key==="ArrowRight") X.go(1); if(e.key==="ArrowLeft") X.go(-1); }); }
