import { store } from "./common.js";
import { openRules } from "./rules.js";
import { openOpenings } from "./openings.js";
import { openPuzzle } from "./puzzle.js";

const V = {rules:openRules, strategy:openOpenings, puzzle:openPuzzle};
function route(){ let h = location.hash.slice(1); const t = h.startsWith("o-") ? "strategy" : V[h] ? h : store.get("tab", "puzzle");
  store.set("tab", t); document.querySelector("#v-rules").hidden = t!=="rules"; document.querySelector("#open").hidden = t!=="strategy"; document.querySelector("#v-puzzle").hidden = t!=="puzzle";
  document.querySelectorAll(".tabs a").forEach(a => { const on = a.hash==="#"+t; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  V[t](h); scrollTo(0, 0); }
addEventListener("hashchange", route); route();
