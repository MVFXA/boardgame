/* 규칙: 판에서 직접 움직여 보기 */
import { makeBoard, destsOf, colorOf, moveSound, errSound, rich, needsPromo, askPromo } from "./common.js";
const $ = s => document.querySelector(s);
/* fen: 시작, free: 계속 혼자 움직여 보기(그 칸 기물만), pre: 상대가 먼저 두는 수, goal: 둬 볼 수, done: 둔 다음 설명 */
const R = [
 ["기물", [
 {n:"폰", p:"P", fen:"4k3/8/8/8/8/3p1p2/4P3/4K3 w - - 0 1", free:"e2", t:"앞으로 한 칸씩 가요. 처음 움직일 때만 두 칸도 갈 수 있어요. 잡을 때는 앞이 아니라 **대각선 앞 칸**을 잡아요. 뒤로는 못 가요."},
 {n:"나이트", p:"N", fen:"4k3/8/2p1p3/8/3N4/1p6/2P5/4K3 w - - 0 1", free:"d4", t:"두 칸 간 다음 옆으로 한 칸, ㄱ자로 뛰어요. 유일하게 **다른 기물을 뛰어넘을 수 있어요.** 움직일 때마다 서 있는 칸의 색이 바뀌어요."},
 {n:"비숍", p:"B", fen:"4k3/1p6/6p1/8/4B3/8/8/4K3 w - - 0 1", free:"e4", t:"대각선으로 막힐 때까지 가요. 그래서 **처음 섰던 칸 색에서만** 움직여요."},
 {n:"룩", p:"R", fen:"4k3/8/8/1p1R2p1/8/8/3P4/4K3 w - - 0 1", free:"d5", t:"가로세로로 막힐 때까지 가요. 앞에 폰이 없는 **열린 줄**에 있을 때 가장 힘이 세요."},
 {n:"퀸", p:"Q", fen:"4k3/1p6/8/3Q2p1/8/8/3P4/4K3 w - - 0 1", free:"d5", t:"룩과 비숍을 합친 기물이에요. 가로, 세로, 대각선으로 막힐 때까지 가요. 가장 강해서 **일찍 꺼내면 쫓겨 다니기 쉬워요.**"},
 {n:"킹", p:"K", fen:"4k3/8/8/8/3K1r2/8/8/8 w - - 0 1", free:"*", t:"모든 방향으로 한 칸씩 가요. **상대가 잡을 수 있는 칸으로는 못 가요.** 지금은 룩이 보는 줄로 들어갈 수 없어요."}]],
 ["특별한 수", [
 {n:"캐슬링", fen:"r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1", goal:["e1g1","e1c1"], t:"킹과 룩을 **한 번에** 움직여요. 킹을 룩 쪽으로 두 칸 옮기면 룩이 반대편으로 넘어와요. 킹을 g1이나 c1로 옮겨 보세요.", done:"킹은 구석에 숨고 룩은 가운데로 나왔어요. 킹이나 그 룩이 한 번이라도 움직였거나, 사이에 기물이 있거나, 킹이 체크를 받고 있거나, 지나가거나 도착할 칸이 공격받고 있으면 할 수 없어요."},
 {n:"앙파상", fen:"4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1", pre:"d7d5", goal:["e5d6"], t:"상대 폰이 두 칸 뛰어서 내 폰 바로 옆에 섰어요. 이때는 한 칸만 간 것처럼 **대각선으로 지나가며 잡을 수 있어요.** e5 폰을 d6로 옮겨 보세요.", done:"옆에 있던 폰이 잡혔어요. 상대가 두 칸 민 **바로 다음 수에만** 할 수 있어요."},
 {n:"승진", fen:"8/4P3/8/2k5/8/8/8/4K3 w - - 0 1", goal:["e7e8"], t:"폰이 반대편 끝줄에 닿으면 퀸, 룩, 비숍, 나이트 중 하나로 바뀌어요. e8로 밀어 보세요.", done:"대부분 퀸을 골라요. 가끔 나이트로 바꿔야 바로 체크가 되는 경우도 있어요."}]],
 ["끝나는 법", [
 {n:"체크", fen:"4k3/8/8/8/8/8/3R4/4K3 w - - 0 1", goal:["d2e2"], t:"킹을 잡겠다고 노리는 걸 체크라고 해요. 룩을 e2로 옮겨 체크해 보세요.", done:"체크를 받으면 반드시 막아야 해요. 방법은 셋이에요. **킹이 피하거나, 사이를 막거나, 체크한 기물을 잡아요.**"},
 {n:"체크메이트", fen:"6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", goal:["d1d8"], t:"체크를 피할 방법이 하나도 없으면 체크메이트고, 그 순간 게임이 끝나요. 룩을 끝줄로 보내 보세요.", done:"킹 앞을 자기 폰들이 막고 있어서 도망갈 칸이 없어요. 실전에서 아주 자주 나오는 모양이라 **백랭크 메이트**라는 이름이 있어요."},
 {n:"스테일메이트", fen:"7k/8/8/6Q1/8/8/8/4K3 w - - 0 1", goal:["g5g6"], t:"체크는 아닌데 둘 수 있는 수가 하나도 없으면 비겨요. 퀸을 g6으로 옮겨 보세요.", done:"흑 킹은 체크가 아니지만 갈 칸이 없어요. 그래서 **다 이긴 판이 무승부**가 됐어요. 퀸이 많이 앞설 때 가장 조심할 실수예요."},
 {n:"무승부", fen:"8/8/3k4/8/8/2BK4/8/8 w - - 0 1", free:"*", t:"스테일메이트 말고도 비기는 경우가 있어요. **같은 모양이 세 번** 나왔을 때, **50수 동안** 잡은 기물도 움직인 폰도 없을 때, 그리고 지금처럼 **남은 기물로는 메이트를 만들 수 없을 때**예요. 둘이 합의해도 비겨요."}]]];
const ALL = R.flatMap(r => r[1]); let B = null, cur = null, g = null, busy = 0;
function show(x){ cur = x; const id = ++busy; g = new Chess(x.fen); $("#rname").textContent = x.n; $("#rsay").innerHTML = rich(x.t);
  document.querySelectorAll("#rlist button").forEach((b, i) => b.classList.toggle("on", ALL[i]===x));
  B.cg.set({orientation:"white", lastMove:undefined, check:false}); paint();
  if(x.pre) setTimeout(() => { if(id!==busy) return; const m = g.move({from:x.pre.slice(0,2), to:x.pre.slice(2,4)}); moveSound(m.san); paint([m.from, m.to]); }, 700); }
function paint(lm){ const c = g.turn(), can = c==="w" && !g.game_over() && !cur.over;
  B.cg.set({fen:g.fen(), turnColor:colorOf(c), lastMove:lm, check:g.in_check(), movable:{color: can ? "white" : undefined, dests: can ? destsOf(g, cur.free && cur.free!=="*" ? cur.sq || cur.free : null) : new Map()}}); }
async function moved(from, to){ const u = from+to, x = cur; let pr = "q";
  if(x.goal && !x.goal.includes(u)){ errSound(); setTimeout(() => { if(cur===x) paint(); }, 250); return; }
  if(needsPromo(g, from, to)) pr = x.free ? "q" : await askPromo(B.el, "w");
  const m = g.move({from, to, promotion:pr}); if(!m) return paint(); moveSound(m.san);
  if(x.free){ x.sq = to; const p = g.fen().split(" "); p[1] = "w"; p[3] = "-"; if(!(m.piece==="p" && m.promotion)) g.load(p.join(" ")); paint([from, to]); }
  else { x.over = true; paint([from, to]); $("#rsay").innerHTML = rich(x.done); } }
const reset = x => { x.sq = null; x.over = false; show(x); };
export function openRules(){ if(!B){ B = makeBoard($("#rbd"), {movable:{free:false, color:"white", showDests:true, events:{after:moved}}});
    $("#rlist").innerHTML = R.map(([h, L]) => `<h3>${h}</h3>` + L.map(x => `<button${x.p ? ' class="pcb"' : ""}>${x.p ? `<img src="${PIECE[x.p]}" alt="">` : ""}${x.n}</button>`).join("")).join("");
    document.querySelectorAll("#rlist button").forEach((b, i) => { b.onclick = () => reset(ALL[i]); }); $("#ragain").onclick = () => reset(cur); }
  reset(cur || ALL[0]); }
