/* 판 크기 조절과 설정 칸 */
import { store } from "./common.js?v=2701022332";
const $ = s => document.querySelector(s), GAP = 34, PAD = 20, SIDE = 330, STEP = 80, MIN = 320, PULL = 18;
const narrow = matchMedia("(max-width:860px)"), root = document.documentElement, top = $(".top");
const f8 = n => Math.floor(n/8)*8;

/* ---------- 판 크기 ---------- */
/* 실사 기물은 머리가 판 위로 조금 나오므로 그만큼 비운다 */
const vw = () => root.clientWidth, head = () => top.offsetHeight, tall = () => root.classList.contains("tall") && root.dataset.game==="chess" ? 1.045 : root.dataset.game==="janggi" && root.classList.contains("jgt") ? 1.075 : 1, up = () => root.classList.contains("tall") && root.dataset.game==="chess" ? Math.max(0, size*.045-12) : 0;
const most = () => Math.max(MIN, f8(Math.min(vw() - PAD*2 - GAP - SIDE, (innerHeight - head() - PAD - 12)/tall())));   /* 판 전체가 화면에 들어오는 최대 */
const fit = () => Math.max(MIN, Math.min(most(), f8((innerHeight - head() - PAD*2)/tall())));                        /* 아래 여백까지 보기 좋은 크기 */
const wide = s => Math.max(1180, s + GAP + 460 + PAD*2), leftOf = s => Math.max(0, (vw() - wide(s))/2) + PAD;
const snaps = () => { const a = [], M = most(), F = fit(); for(let s = MIN; s<=M; s += STEP) if(Math.abs(s-F)>PULL*1.5 && M-s>PULL*1.5) a.push(s); if(M-F>PULL) a.push(M); return [...a, F].sort((x, y) => x-y); };
let size = 0;
function apply(s){ size = f8(Math.max(MIN, Math.min(most(), s))); root.style.setProperty("--bs", size+"px"); root.style.setProperty("--w", wide(size)+"px"); place(); return size; }
const restore = () => apply(store.get("boardSize", null) || Math.min(720, fit()));
const keep = () => store.set("boardSize", size);

const tip = document.createElement("div"); tip.className = "sizetip"; tip.hidden = true; document.body.append(tip);
function label(h, on){ const r = h.getBoundingClientRect(); tip.hidden = false; tip.textContent = size===fit() ? "화면에 맞춤" : size===most() ? "가장 크게" : size; tip.classList.toggle("on", on); tip.style.left = r.left-6+"px"; tip.style.top = r.top-38+"px"; }
document.querySelectorAll(".bd").forEach(bd => { const h = document.createElement("div"); h.className = "grip"; h.tabIndex = 0; h.setAttribute("role", "slider"); h.setAttribute("aria-label", "판 크기"); h.title = "끌어서 판 크기 바꾸기 (두 번 누르면 화면에 맞춤)"; bd.append(h); let drag = null, hide = 0;
  const aria = () => { h.setAttribute("aria-valuemin", MIN); h.setAttribute("aria-valuemax", most()); h.setAttribute("aria-valuenow", size); };
  const done = () => { keep(); aria(); clearTimeout(hide); hide = setTimeout(() => { tip.hidden = true; }, 500); };
  h.onpointerdown = e => { if(e.button) return; e.preventDefault(); e.stopPropagation(); h.setPointerCapture(e.pointerId); h.focus({preventScroll:true}); const r = bd.getBoundingClientRect(); drag = {dx:e.clientX-r.right, dy:e.clientY-r.bottom, top:r.top}; root.classList.add("sizing"); clearTimeout(hide); label(h, true); };
  h.onpointermove = e => { if(!drag) return; const X = e.clientX-drag.dx, Y = e.clientY-drag.dy-drag.top; let lo = MIN, hi = most();
    for(let i = 0; i<14; i++){ const m = (lo+hi)/2; if(leftOf(m)+m < X) lo = m; else hi = m; }
    const want = (lo + Math.max(MIN, Math.min(most(), Y)))/2, near = snaps().reduce((a, b) => Math.abs(b-want)<Math.abs(a-want) ? b : a), on = Math.abs(near-want)<=PULL; const before = size; apply(on ? near : want); if(size!==before || on) label(h, on); };
  h.onpointerup = h.onpointercancel = () => { if(!drag) return; drag = null; root.classList.remove("sizing"); done(); };
  h.ondblclick = () => { apply(fit()); label(h, true); done(); };
  h.onkeydown = e => { const d = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key]; if(!d) return; e.preventDefault(); e.stopPropagation(); const S = snaps(), n = d>0 ? S.find(s => s>size) : S.filter(s => s<size).pop(); if(n){ apply(n); label(h, true); done(); } };
});

/* ---------- 설정 칸: 해설 자리를 잠깐 덮는다 ---------- */
const set = $("#set"), btn = $("#setBtn");
function place(){ if(set.hidden) return; const H = head(), bd = [...document.querySelectorAll(".bd")].find(b => b.offsetParent);
  if(narrow.matches){ const b = bd ? bd.getBoundingClientRect().bottom+20 : 0, t = innerHeight-b>=300 && b>H ? b : H+10; Object.assign(set.style, {left:"12px", width:vw()-24+"px", top:t+"px", height:innerHeight-t-12+"px"}); return; }
  const l = leftOf(size)+size+GAP, r = vw() - leftOf(size); Object.assign(set.style, {left:l+"px", width:r-l+"px", top:H+PAD+up()+"px", height:Math.max(300, Math.min(size, innerHeight-H-PAD*2-up()))+"px"}); }
function toggle(on){ set.hidden = !on; btn.title = on ? "설정 닫기" : "설정"; btn.setAttribute("aria-label", btn.title); btn.classList.toggle("on", on); btn.setAttribute("aria-expanded", on); root.classList.toggle("setting", on); if(on){ place(); set.scrollTop = 0; } }
btn.onclick = () => toggle(set.hidden);
document.addEventListener("keydown", e => { if(e.key==="Escape" && !set.hidden){ toggle(false); btn.focus(); } });
document.addEventListener("pointerdown", e => { if(!set.hidden && e.target.closest(".cg-wrap")) toggle(false); }, true);
addEventListener("viewchange", () => { if(root.classList.contains("tall") || root.classList.contains("jgt")) restore(); place(); }); addEventListener("resize", restore); narrow.addEventListener("change", restore);
restore();
