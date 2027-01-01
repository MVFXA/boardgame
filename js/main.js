import { store } from "./common.js?v=2701020158";
import { openRules } from "./rules.js?v=2701020158";
import { openOpenings } from "./openings.js?v=2701020158";
import { openPuzzle } from "./puzzle.js?v=2701020158";

const V = {rules:openRules, strategy:openOpenings, puzzle:openPuzzle};
function route(){ let h = location.hash.slice(1); const t = h.startsWith("o-") ? "strategy" : V[h] ? h : store.get("tab", "puzzle");
  store.set("tab", t); document.querySelector("#v-rules").hidden = t!=="rules"; document.querySelector("#open").hidden = t!=="strategy"; document.querySelector("#v-puzzle").hidden = t!=="puzzle";
  document.querySelectorAll(".tabs a").forEach(a => { const on = a.hash==="#"+t; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  V[t](h); scrollTo(0, 0); }
addEventListener("hashchange", route); route();

/* 설정 창 */
{ const d = document.querySelector("#set"); document.querySelector("#setBtn").onclick = () => d.showModal(); document.querySelector("#setX").onclick = () => d.close();
  d.onclick = e => { if(e.target===d) d.close(); }; }
