import "./layout.js?v=2701030059";
import "./looks.js?v=2701030059";
import "./settings.js?v=2701030059";
import { store } from "./common.js?v=2701030059";
import { openRules } from "./rules.js?v=2701030059";
import { openOpenings } from "./openings.js?v=2701030059";
import { openPuzzle } from "./puzzle.js?v=2701030059";
import { openGoRules } from "./go/rules.js?v=2701030059";
import { openGoPuzzle } from "./go/puzzle.js?v=2701030059";
import { openJgRules } from "./janggi/rules.js?v=2701030059";
import { openJgPuzzle } from "./janggi/puzzle.js?v=2701030059";

/* 게임마다 탭: [주소, 이름, 화면, 여는 함수] */
const GAMES = {
  chess:{n:"체스", def:"puzzle", tabs:[["rules","규칙","#v-rules",openRules],["strategy","전략","#open",openOpenings],["puzzle","퍼즐","#v-puzzle",openPuzzle]]},
  go:{n:"바둑", def:"go-puzzle", tabs:[["go-rules","규칙","#v-grules",openGoRules],["go-puzzle","퍼즐","#v-gpuzzle",openGoPuzzle]]},
  janggi:{n:"장기", def:"jg-puzzle", tabs:[["jg-rules","규칙","#v-jrules",openJgRules],["jg-puzzle","퍼즐","#v-jpuzzle",openJgPuzzle]]}};
const $ = s => document.querySelector(s), list = $("#gmList"), btn = $("#gmBtn"); let now = "";
const find = h => { const t = h.startsWith("o-") ? "strategy" : h.startsWith("p-") ? "puzzle" : h.startsWith("g-") ? "go-puzzle" : h.startsWith("j-") ? "jg-puzzle" : h; for(const g in GAMES){ const r = GAMES[g].tabs.find(x => x[0]===t); if(r) return [g, r]; } return null; };
function route(){ const h = location.hash.slice(1), [g, r] = find(h) || find(store.get("tab", "puzzle")) || find("puzzle"); store.set("tab", r[0]); store.set("tab-"+g, r[0]);
  if(now!==g){ now = g; $("#gmName").textContent = GAMES[g].n; document.documentElement.dataset.game = g; $("#tabs").innerHTML = GAMES[g].tabs.map(x => `<a href="#${x[0]}">${x[1]}</a>`).join(""); }
  for(const k in GAMES) for(const x of GAMES[k].tabs) $(x[2]).hidden = x!==r;
  list.querySelectorAll("a").forEach(a => { a.hash = store.get("tab-"+a.dataset.g, GAMES[a.dataset.g].def); a.classList.toggle("on", a.dataset.g===g); });
  document.querySelectorAll(".tabs a").forEach(a => { const on = a.hash==="#"+r[0]; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  menu(false); r[3](h); scrollTo(0, 0); dispatchEvent(new Event("viewchange")); }
function menu(on){ list.hidden = !on; btn.setAttribute("aria-expanded", on); }
/* 마우스는 갖다 대면 열리고 벗어나면 닫힌다. 터치와 키보드는 눌러서 연다 */
let off = 0, ptr = ""; const gm = btn.parentElement; gm.onpointerenter = e => { if(e.pointerType==="mouse"){ clearTimeout(off); menu(true); } }; gm.onpointerleave = e => { if(e.pointerType==="mouse") off = setTimeout(() => menu(false), 180); };
btn.onpointerdown = e => { ptr = e.pointerType; }; btn.onclick = e => { e.stopPropagation(); menu(ptr==="mouse" && e.detail ? true : list.hidden); }; document.addEventListener("click", e => { if(!e.target.closest(".gm")) menu(false); }); document.addEventListener("keydown", e => { if(e.key==="Escape") menu(false); });
addEventListener("hashchange", route); route();
