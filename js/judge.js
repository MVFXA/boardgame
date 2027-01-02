/* 직접 둔 수를 엔진 결과로 풀어 말하기 */
import { NAME, VAL, josa, tell } from "./common.js?v=2701020923";
const uci = u => ({from:u.slice(0,2), to:u.slice(2,4), promotion:u[4] || "q"});
export const sideOf = c => c==="w" ? "백" : "흑";
/* 둘 차례 쪽 점수를 이길 가능성(0~100)으로 */
const val = r => r.mate!=null ? (r.mate>0 ? 1e4 : -1e4) : r.cp*100;
const win = v => 100/(1+Math.exp(-.00368208*v));
/* 엔진 수순을 따라가며 기물이 오간 것을 센다. 잡는 수가 그치면 멈춘다 */
function flow(fen, pv, me, first, prior){ const c = new Chess(fen), got = first ? [first] : [], lost = prior ? [prior] : [], san = []; let end = 0, quiet = 0, chk = false, g1 = got.length, l1 = lost.length;
  for(const u of pv.slice(0, 11)){ const m = c.move(uci(u)); if(!m) break; san.push(m.san); if(m.captured){ (m.color===me ? got : lost).push(m.captured); end = san.length; g1 = got.length; l1 = lost.length; quiet = 0; } else if(!c.in_check() && !chk && ++quiet>=(end ? 2 : 4)) break; chk = c.in_check(); }
  const G = got.slice(0, g1), L = lost.slice(0, l1); for(const t of [...G]){ const i = L.indexOf(t); if(i>=0){ L.splice(i, 1); G.splice(G.indexOf(t), 1); } }
  return {G, L, san:san.slice(0, end), net:G.reduce((a, t) => a+VAL[t], 0)-L.reduce((a, t) => a+VAL[t], 0), any:g1+l1>0}; }
const NUM = ["", "", " 둘", " 셋", " 넷", " 다섯"];
const list = A => { const n = {}; A.forEach(t => { n[t] = (n[t] || 0)+1; }); return Object.keys(n).sort((a, b) => VAL[b]-VAL[a]).map(t => NAME[t]+(NUM[n[t]] || "")).reduce((a, b) => a ? josa(a, "과 ", "와 ")+b : b, ""); };
const trade = F => F.L.length && F.G.length ? `${josa(list(F.L),"을","를")} 내주고 ${josa(list(F.G),"을","를")} 얻어요` : F.L.length ? `${josa(list(F.L),"을","를")} 잃어요` : F.G.length ? `${josa(list(F.G),"을","를")} 얻어요` : F.any ? "서로 똑같이 바꾼 셈이에요" : "";
/* [수](r2): 둔 뒤 수순의 세 번째 수, [수](b0): 두기 전에 더 좋았던 수순의 첫 수. 화면에서 작은 판과 이어진다 */
const seq = (L, k) => L.slice(1).map((s, i) => `[${s}](${k}${i+1})`).join(" ");
export const plain = t => t.replace(/\[([^\]]+)\]\([rb]\d+\)/g, "**$1**");
const num = r => r.mate!=null ? (r.mate>0 ? "메이트" : "메이트 당함") : (r.cp>0 ? "+" : "")+r.cp.toFixed(1);
/* W: {before, fen, mv, san}, b: 두기 전 결과, r: 둔 뒤 결과. hide면 더 좋은 수를 말하지 않는다 */
export function judge(W, b, r, hide){ const c = new Chess(W.fen), me = W.mv.color, A = sideOf(me), O = sideOf(me==="w" ? "b" : "w"), out = [];
  if(c.in_checkmate()) return {t:[`**${W.san}**, 체크메이트예요. 이 수로 끝나요.`]};
  if(c.in_stalemate() || c.insufficient_material()) return {t:[c.in_stalemate() ? `${O}이 둘 수 있는 수가 하나도 없어서 비겨 버려요.` : "남은 기물로는 아무도 메이트할 수 없어서 비겨요."]};
  if(!r?.pv?.[0]) return {t:["설명을 만들지 못했어요."]};
  const prior = W.prior && W.prior.to===W.mv.to ? W.prior.t : null;   /* 방금 잡힌 것을 되잡는 수면 그것까지 셈한다 */
  const mine = -val(r), best = b ? val(b) : mine, loss = Math.max(0, win(best)-win(mine)), top = b?.pv[0]===W.mv.from+W.mv.to+(W.mv.promotion || ""), slow = b?.mate>0 && r.mate<0 && -r.mate>=b.mate;
  if(!hide) out.push(top ? `**${W.san}**, 엔진도 첫손에 꼽는 수예요.` : slow ? `이기는 수예요. 다만 메이트까지는 더 빠른 길이 있어요.` : loss<3 ? (win(mine)<15 ? `이미 기울어진 자리라, 이 정도면 잘 버티는 수예요.` : `괜찮은 수예요. 가장 좋은 수와 거의 차이가 없어요.`) : loss<8 ? "둘 만하지만 조금 아쉬운 수예요." : loss<20 ? "손해를 보는 수예요." : Math.abs(mine)<=150 ? "크게 이길 기회를 놓치는 수예요." : "크게 손해 보는 수예요.");
  const m = c.move(uci(r.pv[0])), F = flow(W.fen, r.pv, me, W.mv.captured, prior), say = trade(F), even = F.any && !F.G.length && !F.L.length, who = even ? "" : A+"은 ";
  /* 센 결과가 엔진 평가와 어긋나면(얻었다는데 나빠지거나, 잃었다는데 좋으면) 말하지 않는다 */
  const odd = F.net>0 && (loss>=12 || mine<-100) || F.net<0 && loss<5 && mine>-50 || even && loss>=20 && mine<-200;
  let t = `${O}은 [${m.san}](r0)${/[36][+#]?$/.test(m.san) ? "으로" : "로"} 받는 게 가장 좋아요. ${tell(W.fen, {from:m.from, to:m.to, promotion:m.promotion}, W.mv)} `;
  if(r.mate>0) t += r.mate===1 ? `${A}은 이 한 수로 메이트를 당해요.` : `이렇게 되면 ${A}은 ${r.mate}수 안에 메이트를 당해요.`;
  else if(r.mate<0) t += `그래도 ${A}이 ${-r.mate}수 안에 메이트할 수 있어요.`;
  else if(odd) t += F.san.length>1 ? `이어서 ${seq(F.san, "r")}까지 흘러가면 ${A} 쪽이 ${mine<-50 ? "불리해져요" : mine>50 ? "유리해요" : "얻은 게 별로 없어요"}.` : "";
  else if(F.san.length>1) t += `이어서 ${seq(F.san, "r")}까지 두고 나면 ${say ? who+say : "기물이 오간 건 없어요"}.`;
  else if(say && F.any) t += F.san.length ? `${even ? "" : "그래서 "}${who}${say}.` : (even ? `${say}.` : `${who}방금 ${say.replace("얻어요", "얻었어요")}.`);
  out.push(t.trim());
  if(hide) out.push(b?.mate>0 ? `사실 ${b.mate===1 ? "한 수 만에" : b.mate+"수 안에"} 메이트할 수 있는 자리예요.` : loss>=3 ? "이보다 더 크게 이득 보는 수가 있어요." : "");
  else if(!top && b?.pv[0] && (loss>=3 || slow)){ const d = new Chess(W.before), n = d.move(uci(b.pv[0])); if(n){ const H = flow(W.before, b.pv, me, null, b.pv[0].slice(2,4)===W.prior?.to ? W.prior.t : null), h = trade(H);
    out.push(`여기서는 [${n.san}](b0) 쪽이 더 좋았어요. ${tell(W.before, {from:n.from, to:n.to, promotion:n.promotion})} ${b.mate>0 ? `${b.mate===1 ? "" : `그러면 ${b.mate}수 안에 메이트예요.`}` : H.san.length>1 && H.net>0 ? `${seq(H.san, "b")}까지 이어지면 ${h}.` : ""}`.trim()); } }
  return {t:out.filter(Boolean), reply:r.pv[0], line:{r:r.pv, b:b?.pv}, score:b ? `${A} 쪽 점수 ${num(b)} → ${num({cp:-r.cp, mate:r.mate!=null ? -r.mate : null})}` : ""}; }
