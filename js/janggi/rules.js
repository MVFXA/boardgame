/* 장기 규칙: 기물을 직접 움직여 보기 */
import { rich, stoneSound } from "../common.js?v=2701030122";
import { jgPic } from "../looks.js?v=2701030122";
import { makeJanggi } from "./board.js?v=2701030122";
import { parse, legal, reach, move, split, king, checkers } from "./logic.js?v=2701030122";
const $ = s => document.querySelector(s), NEW = "rnba1abnr/4k4/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/4K4/RNBA1ABNR";
/* f: 배치, solo: 초 기물만 마음대로 움직여 보기, duel: 번갈아 두기, goal: 둬 볼 수(all이면 어떤 수든), done: 둔 다음 글 */
const R = [
 ["처음 배치", [
 {n:"시작하기", f:NEW, duel:true, t:"초록색이 **초**, 빨간색이 **한**이에요. 초가 먼저 두고, 그다음부터 한 수씩 번갈아 둬요. 기물은 칸 안이 아니라 **줄이 만나는 자리**에 놓아요. 상대 기물이 있는 자리로 가면 그 기물을 잡아요. 번갈아 움직여 보세요."},
 {n:"상차림", f:NEW, m:["b1","c1","g1","h1"], t:"**마와 상의 자리**는 시작하기 전에 서로 바꿀 수 있어요. 왼쪽과 오른쪽에서 따로 정하니까 모두 네 가지예요. 나머지 기물의 자리는 늘 같아요."}]],
 ["기물 움직임", [
 {n:"궁", p:"K", f:"9/9/9/9/9/9/9/9/4K4/9", solo:true, sel:"e2", t:"대각선이 그려진 3×3 자리를 **궁성**이라고 해요. 궁은 궁성 안에서 선을 따라 한 칸씩 움직여요. 대각선으로는 **선이 그려진 곳에서만** 갈 수 있어요."},
 {n:"사", p:"A", f:"9/9/9/9/9/9/9/3A1A3/4K4/9", solo:true, sel:"d3", t:"사도 궁과 똑같이 **궁성 안에서 한 칸씩** 움직여요. 궁 옆에서 상대의 공격을 막는 역할을 해요."},
 {n:"차", p:"R", f:"9/9/4p4/9/9/2P1R4/9/9/9/3R5", solo:true, sel:"e5", t:"차는 가로와 세로로 **원하는 만큼** 움직여요. 중간에 기물이 있으면 넘어갈 수 없어요. 궁성 안에서는 대각선 선을 따라서도 움직여요. d1의 차를 눌러 보세요."},
 {n:"포", p:"C", f:"9/9/4p4/9/9/4P4/9/2N1C1C2/9/9", solo:true, sel:"e3", t:"포는 가로와 세로로 움직이는데, 반드시 **다른 기물 하나를 넘어야** 해요. 이때 넘는 기물을 **포다리**라고 해요. 포는 포를 넘을 수 없고, 상대 포를 잡을 수도 없어요. 그래서 g3 쪽으로는 가지 못해요."},
 {n:"마", p:"N", f:"9/9/9/9/4P4/4N4/9/9/9/9", solo:true, sel:"e5", m:["xe6"], t:"마는 **곧게 한 칸, 이어서 대각선으로 한 칸** 가요. 먼저 지나는 자리를 **멱**이라고 하고, 여기에 기물이 있으면 그쪽으로는 갈 수 없어요. 지금은 e6이 막혀서 위쪽 두 자리로 못 가요."},
 {n:"상", p:"B", f:"9/9/9/5p3/9/4B4/9/9/9/9", solo:true, sel:"e5", m:["xf7"], t:"상은 **곧게 한 칸, 이어서 대각선으로 두 칸** 가요. 지나는 두 자리 가운데 한 곳이라도 막히면 못 가요. 지금은 f7의 병 때문에 g8로 갈 수 없어요."},
 {n:"졸과 병", p:"P", f:"9/9/3P5/9/9/9/2P6/9/9/9", solo:true, sel:"c4", t:"초는 **졸**, 한은 **병**이라고 불러요. 앞이나 옆으로 한 칸씩 가고, **뒤로는 못 가요.** 상대 궁성에 들어가면 대각선 선을 따라 앞으로도 갈 수 있어요. d8의 졸을 눌러 보세요."}]],
 ["이기는 법", [
 {n:"장군과 멍군", f:"9/9/R3r4/9/9/9/9/3A5/4K4/9", goal:"all", t:"궁이 다음에 잡히도록 공격하는 것을 **장군**이라고 해요. 장군을 받으면 바로 막아야 하고, 이것을 **멍군**이라고 해요. 지금 e8의 차가 장군을 부르고 있어요. 초를 움직여서 막아 보세요.", done:"막는 방법은 세 가지예요. **궁이 피하거나, 사이를 가로막거나, 공격하는 기물을 잡으면** 돼요. 여기서는 세 가지가 모두 가능해요."},
 {n:"외통", f:"4k4/R8/1R7/9/9/9/9/9/3K5/9", goal:["b8b10"], t:"장군을 막을 방법이 하나도 없으면 **외통**이고, 외통을 부른 쪽이 이겨요. b8의 차를 b10으로 옮겨 보세요.", done:"b10의 차가 10번 줄을, a9의 차가 9번 줄을 막아서 궁이 갈 곳이 없어요."},
 {n:"한 수 쉼", f:"3k5/9/9/9/9/9/9/9/4K4/9", goal:["e2e2"], t:"장군을 받은 상태가 아니면 **두지 않고 차례를 넘길 수 있어요.** 움직일수록 손해인 상황에서 써요. 궁을 누른 다음 한 번 더 눌러 보세요.", done:"초가 한 수 쉬고 한의 차례가 됐어요."},
 {n:"빅장", f:"4k4/9/9/9/9/9/9/9/4K4/9", m:["e10","e2"], t:"두 궁이 **사이에 아무것도 없이 마주 보는** 상태를 빅장이라고 해요. 다음 차례인 사람이 풀지 않으면 비긴 것으로 해요. 비김이 없는 대회에서는 남은 기물의 점수로 승패를 가려요."},
 {n:"점수", f:NEW, t:"기물마다 점수가 있어요. **차 13, 포 7, 마 5, 상 3, 사 3, 졸과 병 2**점이에요. 먼저 두는 초가 유리해서 한은 **덤 1.5점**을 더 받아요. 어느 쪽도 외통을 만들지 못하면 남은 기물의 점수를 더해서 비교해요."}]]];
const ALL = R.flatMap(r => r[1]); let G = null, cur = null, g = {}, turn = "w", open = false, last = null;
function arm(){ const c = turn==="w"; G.play(open ? turn : null, s => cur.solo ? reach(g, s) : legal(g, c, s).concat(s===king(g, c) && !checkers(g, c).length ? [s+s] : []).map(m => split(m)[1]).filter(t => cur.goal!=="all" || t!==s)); if(cur.sel && !last) G.pick(cur.sel); }
function show(x){ cur = x; g = parse(x.f); turn = "w"; last = null; open = !!(x.solo || x.duel || x.goal); $("#jname").textContent = x.n; $("#jsay").innerHTML = rich(x.t).replace("초록색이", '<span class="cg">초록색</span><span class="cb">파란색</span>이'); document.querySelectorAll("#jlist button").forEach((b, i) => b.classList.toggle("on", ALL[i]===x)); G.draw({g, marks:x.m}); arm(); }
function play(m){ const [a, b] = split(m); if(Array.isArray(cur.goal) && !cur.goal.includes(m)){ G.draw({g, last, marks:cur.m}); return arm(); }
  stoneSound(); g = move(g, m); last = m; G.draw({g, last}); if(cur.goal){ open = false; $("#jsay").innerHTML = rich(cur.done); }
  if(cur.duel){ turn = turn==="w" ? "b" : "w"; if(!legal(g, turn==="w").length){ open = false; $("#jsay").innerHTML = rich(`**외통**이에요. ${turn==="w" ? "한" : "초"}이 이겼어요.`.replace("초이", "초가")); } } arm(); }
export function openJgRules(){ if(!G){ G = makeJanggi($("#jrbd"), play, true); $("#jlist").innerHTML = R.map(([h, L]) => `<h3>${h}</h3>`+L.map(x => x.p ? `<button class="pcb"><img src="${jgPic(x.p)}" data-p="${x.p}" alt="">${x.n}</button>` : `<button>${x.n}</button>`).join("")).join(""); document.querySelectorAll("#jlist button").forEach((b, i) => { b.onclick = () => show(ALL[i]); }); $("#jagain").onclick = () => show(cur); addEventListener("look", e => { if(e.detail==="janggi") document.querySelectorAll("#jlist img").forEach(i => { i.src = jgPic(i.dataset.p); }); }); } show(cur || ALL[0]); }
