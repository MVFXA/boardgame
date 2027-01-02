/* 설정 칸 내용: 지금 보는 게임 것만 보여 준다 */
import { esc, stoneSound } from "./common.js?v=2701021951";
import { LOOKS, look, pick, chessPic, jgPic, stone, stoneDefs, E } from "./looks.js?v=2701021951";
const $ = s => document.querySelector(s), A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const INFO = { chess:["체스", "기물", [`퍼즐: ${A("https://database.lichess.org/#puzzles", "Lichess 퍼즐 데이터베이스")}`, `판과 기물: ${A("https://github.com/lichess-org/lila", "Lichess")}, ${A("https://github.com/lichess-org/chessground", "chessground")}`, `나무 기물과 나무 판: ${A("https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame", "A Beautiful Game")}(나이트 모양), ${A("https://ambientcg.com", "ambientCG")}(나뭇결)`]],
  go:["바둑", "돌", [`퍼즐: ${A("https://gogameguru.com/", "Go Game Guru")} (안영길 8단, David Ormerod)`, `판: ${A("https://github.com/gbtami/pychess-variants", "PyChess")}, ${A("https://github.com/jokkebk/jgoboard", "jGoBoard")}`, `조개·오석 돌: ${A("https://github.com/atarnowsky/go-assets", "Andreas Tarnowsky")}`, `소리: ${A("https://github.com/SabakiHQ/Sabaki", "Sabaki")}`]],
  janggi:["장기", "기물", [`퍼즐: ${A("https://github.com/leskhe0520/janggi", "leskhe0520/janggi")}`, `기물: ${A("https://github.com/Kadagaden/chess-pieces", "Kadagaden")}`, `판: ${A("https://github.com/gbtami/pychess-variants", "PyChess")}, ${A("https://github.com/jokkebk/jgoboard", "jGoBoard")}`, `소리: ${A("https://github.com/sojourners/public-Xiangqi", "TCHESS")}`]] };
const two = (a, b) => `<img src="${a}" alt=""><img src="${b}" alt="">`;
function face(g, k, x){ if(k==="board") return `<i style="background:${x.img ? `url(${x.img}) 0 0/${g==="chess" ? "400%" : "cover"}` : `conic-gradient(${x.dk} 25%,${x.lt} 0 50%,${x.dk} 0 75%,${x.lt} 0)`}"></i>`; if(g==="chess") return `<i>${two(chessPic("N", x.id), chessPic("n", x.id))}</i>`; if(g==="janggi") return `<i>${two(jgPic("R", x.id), jgPic("n", x.id))}</i>`; return `<i data-st="${x.id}"></i>`; }
function draw(){ const g = document.documentElement.dataset.game, [n, pn, src] = INFO[g]; $("#setT").textContent = n+" 설정";
  $("#looks").innerHTML = [["board", "판"], ["piece", pn]].map(([k, t]) => `<h3>${t}</h3><div class="pks ${k}" role="radiogroup" aria-label="${t}">${LOOKS[g][k].map(x => `<button role="radio" data-k="${k}" data-id="${x.id}">${face(g, k, x)}<span>${esc(x.n)}</span></button>`).join("")}</div>`).join("");
  $("#looks").querySelectorAll("[data-st]").forEach((i, j) => { const s = E("svg", {viewBox:"0 0 230 120"}, i); E("defs", {}, s).innerHTML = stoneDefs("th"+j); stone(s, "th"+j, "b", 58, 54, "a", i.dataset.st); stone(s, "th"+j, "w", 168, 54, "b", i.dataset.st); });
  $("#sndPick").innerHTML = (LOOKS[g].sound || []).map(x => `<button role="radio" data-k="sound" data-id="${x.id}">${esc(x.n)}</button>`).join("");
  document.querySelectorAll("#looks button, #sndPick button").forEach(b => { b.onclick = () => { pick(g, b.dataset.k, b.dataset.id); mark(g); if(b.dataset.k==="sound") stoneSound("test"); }; }); mark(g);
  $("#crd").innerHTML = [...src, A("https://github.com/MVFXA/boardgame/blob/main/CREDITS.md", "전체 목록과 허가 조건")].map(t => `<li>${t}</li>`).join(""); }
function mark(g){ document.querySelectorAll("#looks button, #sndPick button").forEach(b => { const on = look(g, b.dataset.k).id===b.dataset.id; b.classList.toggle("sel", on); b.setAttribute("aria-checked", on); }); }
addEventListener("viewchange", draw);
