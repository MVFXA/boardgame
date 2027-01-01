/* Stockfish: 틀린 수를 두면 왜 안 되는지 볼 때만 불러온다 */
let P = null;
const load = () => P = P || new Promise((res, rej) => { const w = new Worker("vendor/stockfish.js"), t = setTimeout(() => rej(new Error("timeout")), 40000);
  w.onerror = e => { clearTimeout(t); P = null; rej(e); }; w.onmessage = e => { if(String(e.data).startsWith("uciok")){ clearTimeout(t); res(w); } }; w.postMessage("uci"); });
let chain = Promise.resolve();
/* 둘 차례 쪽에서 본 점수(폰 단위), mate는 수 */
export function search(fen, ms = 1200){ const job = chain.then(async () => { const w = await load(); return new Promise(res => { let r = null;
    w.onmessage = e => { const s = String(e.data); if(s.startsWith("info") && s.includes(" pv ")){ const c = s.match(/ score cp (-?\d+)/), m = s.match(/ score mate (-?\d+)/); r = {cp: c ? +c[1]/100 : null, mate: m ? +m[1] : null, pv:s.split(" pv ")[1].trim().split(/\s+/)}; } else if(s.startsWith("bestmove")) res(r); };
    w.postMessage("position fen "+fen); w.postMessage("go movetime "+ms); }); }); chain = job.catch(() => {}); return job; }
