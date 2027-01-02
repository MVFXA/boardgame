/* 바둑 규칙: 작은 판에서 직접 둬 보기 */
import { rich, moveSound } from "../common.js?v=2701021004";
import { makeGo } from "./board.js?v=2701021004";
import { put, stones, group, other } from "./logic.js?v=2701021004";
const $ = s => document.querySelector(s);
/* n: 판 크기, goal: 둬 볼 자리(no면 못 두는 자리), done: 둔 다음 글, dm: 둔 다음 표시, free: 번갈아 계속 두기, then: 이어서 해 볼 것 */
const R = [
 ["두는 법", [
 {n:"돌 놓기", N:9, free:true, t:"흑이 먼저 두고, 그다음부터 한 수씩 번갈아 둬요. 칸 안이 아니라 **줄이 만나는 자리**에 놓아요. 한번 놓은 돌은 움직이지 않아요. 판에 자유롭게 둬 보세요."},
 {n:"활로", N:7, b:["D4"], m:[".D5",".D3",".C4",".E4"], t:"돌에서 줄을 따라 바로 옆에 있는 빈자리를 **활로**라고 해요. 가운데에 있는 돌은 활로가 네 개예요. 대각선 자리는 활로가 아니에요."},
 {n:"따내기", N:7, b:["D5","C4","E4"], w:["D4"], m:[".D3"], goal:["D3"], t:"활로가 모두 막힌 돌은 판에서 들어내요. 백돌의 활로는 이제 하나예요. D3에 둬 보세요.", done:"활로가 없어진 백돌을 따냈어요. 활로가 하나만 남은 상태를 **단수**라고 해요. 따낸 돌은 모아 뒀다가 마지막에 상대 집을 메우는 데 써요."},
 {n:"이어진 돌", N:7, b:["C5","D5","B4","E4","C3"], w:["C4","D4"], m:[".D3"], goal:["D3"], t:"줄을 따라 붙어 있는 같은 색 돌은 **한 몸**이에요. 활로를 같이 쓰고, 잡힐 때도 같이 잡혀요. 마지막 활로에 둬 보세요.", done:"두 점이 한꺼번에 잡혔어요. 반대로 내 돌이 단수에 걸렸을 때는 옆에 이어서 활로를 늘리면 살릴 수 있어요."}]],
 ["못 두는 자리", [
 {n:"착수 금지", N:7, b:[], w:["D5","C4","E4","D3"], goal:["D4"], no:true, t:"사방이 상대 돌로 막힌 자리에 두면 놓자마자 활로가 없어요. 이런 자리에는 둘 수 없어요. D4에 둬 보세요.", done:"돌이 놓이지 않아요. 단, 두는 순간 **상대 돌을 따낼 수 있으면** 괜찮아요. 돌을 들어낸 자리가 내 활로가 되기 때문이에요."},
 {n:"따내면 괜찮아요", N:7, b:["C5","D6","E5","B4","C3"], w:["C4","D5","E4","D3"], goal:["D4"], t:"D4는 백돌로 둘러싸여 있어요. 하지만 여기에 두면 **C4와 D5의 백돌도 활로가 없어져요.** D4에 둬 보세요.", done:"백 두 점을 먼저 들어내니 흑돌에 활로가 생겼어요."},
 {n:"패", N:7, b:["C5","B4","C3"], w:["D5","E4","D3","C4"], goal:["D4"], t:"C4의 백돌은 단수예요. 흑으로 D4에 두면 따낼 수 있어요. 둬 보세요.", done:"그런데 방금 둔 D4도 바로 단수예요. 이번에는 **백으로 C4에 둬서** 되따내 보세요.", then:{goal:["C4"], turn:"w", no:true, done:"바로는 되따낼 수 없어요. 그러면 똑같은 모양이 끝없이 되풀이되기 때문이에요. 이런 모양을 **패**라고 하고, 다른 곳에 한 번 둔 다음에야 되따낼 수 있어요."}}]],
 ["살고 죽기", [
 {n:"두 집이면 산다", N:7, b:["A2","B2","C2","D2","E2","B1","D1","E1"], w:["A3","B3","C3","D3","E3","F3","F2","F1"], m:["*A1","*C1"], goal:["A1","C1"], turn:"w", no:true, t:"돌로 둘러싼 빈자리를 **집**이라고 해요. 흑은 A1과 C1에 집이 따로 있어요. 백으로 둘 중 한 곳에 둬 보세요.", done:"둘 수 없어요. 흑을 잡으려면 두 곳을 모두 막아야 하는데, 한 번에 한 곳밖에 못 둬요. 그래서 **떨어진 집이 두 개면 잡히지 않아요.**"},
 {n:"한 집이면 죽는다", N:7, b:["A2","B2","B1"], w:["A3","B3","C2","C1"], m:["*A1"], goal:["A1"], turn:"w", t:"이번에는 흑의 집이 A1 하나예요. 바깥도 모두 막혀 있어요. 백으로 A1에 둬 보세요.", done:"마지막 활로가 막혀서 흑돌이 모두 잡혔어요. 사활 문제는 **내 돌에 집을 두 개 내거나, 상대가 두 집을 못 내게 막는** 문제예요."}]],
 ["끝내기", [
 {n:"집 세기", N:7, b:["D7","D6","D5","C5","C4","C3","C2","D2","D1"], w:["E7","E6","E5","E4","D4","D3","E3","E2","E1"], count:true, t:"둘러싼 빈자리를 한 곳에 한 집씩 세요. 이 판은 **흑 17집, 백 14집**이라 흑이 3집 이겨요. 따낸 돌은 상대 집에 메워서 그만큼 빼요. 19줄 바둑에서는 먼저 두는 흑이 유리해서, 한국 규칙으로는 백에게 **덤 6집 반**을 줘요."},
 {n:"끝나는 법", N:7, b:["D7","D6","D5","C5","C4","C3","C2","D2","D1"], w:["E7","E6","E5","E4","D4","D3","E3","E2","E1"], t:"더 둘 곳이 없으면 차례를 넘겨요. **둘 다 넘기면 끝**이고, 집이 많은 쪽이 이겨요. 많이 지고 있으면 중간에 그만둘 수도 있는데, 이렇게 끝나면 **불계승**이라고 해요."}]]];
const ALL = R.flatMap(r => r[1]); let G = null, cur = null, step = null, st = {}, turn = "b", ko = null;
/* 집 세기: 빈자리 덩어리가 한쪽 돌에만 닿으면 그쪽 집 */
function area(s, N){ const seen = {}, out = [], near = p => group({...s, [p]:"x"}, p, N); for(let x = 0; x<N; x++) for(let y = 1; y<=N; y++){ const p = "ABCDEFGHJ"[x]+y; if(s[p] || seen[p]) continue; const Q = [p], A = [], C = new Set(); seen[p] = 1; while(Q.length){ const q = Q.pop(); A.push(q); const [cx, cy] = ["ABCDEFGHJ".indexOf(q[0]), +q.slice(1)]; for(const [a, b] of [[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]]){ if(a<0 || a>=N || b<1 || b>N) continue; const r = "ABCDEFGHJ"[a]+b; if(s[r]) C.add(s[r]); else if(!seen[r]){ seen[r] = 1; Q.push(r); } } } if(C.size===1) A.forEach(q => out.push([...C][0]+q)); } return out; }
function show(x){ cur = x; step = x; st = stones(x.b, x.w); turn = x.turn || "b"; ko = null; $("#gname").textContent = x.n; $("#gsay").innerHTML = rich(x.t); document.querySelectorAll("#glist button").forEach((b, i) => b.classList.toggle("on", ALL[i]===x)); G.size(x.N); G.draw({st, marks:x.count ? area(st, x.N) : x.m}); arm(); }
function arm(){ const can = step && (step.free || step.goal); G.play(can ? turn : null, p => step.free ? !st[p] : step.goal.includes(p)); }
function play(p){ if(!step) return; if(!step.free && !step.goal.includes(p)) return; const r = put(st, p, turn, cur.N, ko);
  if(r.no){ if(step.no){ $("#gsay").innerHTML = rich(step.done); G.draw({st, marks:["x"+p, ...(cur.m || []).filter(m => m.slice(1)!==p)]}); step = null; arm(); } return; }
  st = r.st; ko = r.ko; moveSound(r.cap.length ? "x" : ""); G.draw({st, last:p}); if(step.free){ turn = other(turn); return arm(); }
  $("#gsay").innerHTML = rich(step.done); step = step.then || null; if(step) turn = step.turn || turn; arm(); }
export function openGoRules(){ if(!G){ G = makeGo($("#grbd"), play); $("#glist").innerHTML = R.map(([h, L]) => `<h3>${h}</h3>`+L.map(x => `<button>${x.n}</button>`).join("")).join(""); document.querySelectorAll("#glist button").forEach((b, i) => { b.onclick = () => show(ALL[i]); }); $("#gagain").onclick = () => show(cur); } show(cur || ALL[0]); }
