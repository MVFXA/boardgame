/* Stockfish: 유리도와 둔 수 설명에 쓴다. 처음 필요할 때 불러온다 */
let P = null, cur = null;
const load = () => P = P || new Promise((res, rej) => { const w = new Worker("vendor/stockfish.js"), t = setTimeout(() => rej(new Error("timeout")), 40000);
  w.onerror = e => { clearTimeout(t); P = null; rej(e); }; w.onmessage = e => { if(String(e.data).startsWith("uciok")){ clearTimeout(t); res(w); } }; w.postMessage("uci"); });
let chain = Promise.resolve(); const memo = new Map();
export const known = fen => memo.get(fen);
/* 둘 차례 쪽에서 본 점수(폰 단위), mate는 수.
   ok를 주면 미뤄도 되는 일: 시작할 때 ok()가 거짓이면 건너뛰고, 다른 일이 오면 중간에 멈춘다.
   tick은 계산이 깊어질 때마다 그때까지의 결과를 받는다 */
export function search(fen, ms = 1200, ok, tick){ const had = memo.get(fen); if(had && had.ms>=ms) return Promise.resolve(had); if(cur?.ok) cur.w.postMessage("stop");
  const job = chain.then(async () => { const again = memo.get(fen); if(again && again.ms>=ms) return again; if(ok && !ok()) return null; const w = await load(); if(ok && !ok()) return null;
    return new Promise(res => { let r = null; const me = cur = {w, ok, t:performance.now()};
      w.onmessage = e => { const s = String(e.data); if(s.startsWith("info") && s.includes(" pv ")){ const c = s.match(/ score cp (-?\d+)/), m = s.match(/ score mate (-?\d+)/); r = {cp: c ? +c[1]/100 : null, mate: m ? +m[1] : null, pv:s.split(" pv ")[1].trim().split(/\s+/)}; if(tick && (+s.match(/ depth (\d+)/)?.[1]>=7 || m)) tick(r); }
        else if(s.startsWith("bestmove")){ if(cur===me) cur = null; if(r){ r.ms = r.mate!=null || performance.now()-me.t>=ms*.8 ? ms : 0; if(r.ms){ if(memo.size>600) memo.clear(); memo.set(fen, r); } } res(r); } };
      w.postMessage("position fen "+fen); w.postMessage("go movetime "+ms); }); }); chain = job.catch(() => {}); return job; }
