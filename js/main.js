import "./layout.js?v=2701020409";
import { store } from "./common.js?v=2701020409";
import { openRules } from "./rules.js?v=2701020409";
import { openOpenings } from "./openings.js?v=2701020409";
import { openPuzzle } from "./puzzle.js?v=2701020409";

const V = {rules:openRules, strategy:openOpenings, puzzle:openPuzzle};
function route(){ let h = location.hash.slice(1); const t = h.startsWith("o-") ? "strategy" : h.startsWith("p-") ? "puzzle" : V[h] ? h : store.get("tab", "puzzle");
  store.set("tab", t); document.querySelector("#v-rules").hidden = t!=="rules"; document.querySelector("#open").hidden = t!=="strategy"; document.querySelector("#v-puzzle").hidden = t!=="puzzle";
  document.querySelectorAll(".tabs a").forEach(a => { const on = a.hash==="#"+t; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  V[t](h); scrollTo(0, 0); dispatchEvent(new Event("viewchange")); }
addEventListener("hashchange", route); route();
