/* 장기 규칙. 자리는 "e9"처럼 적는다. 대문자는 초, 소문자는 한 */
export const NAME = {k:"궁", r:"차", c:"포", n:"마", b:"상", a:"사", p:"병"};
export const nameOf = p => p==="P" ? "졸" : NAME[p.toLowerCase()];
export const isCho = p => p===p.toUpperCase();
const F = "abcdefghi", at = (x, y) => x<0 || x>8 || y<1 || y>10 ? null : F[x]+y, xy = s => [F.indexOf(s[0]), +s.slice(1)];
export { at, xy };
export function parse(fen){ const g = {}; fen.split(" ")[0].split("/").forEach((r, i) => { let x = 0; for(const c of r){ if(/\d/.test(c)) x += +c; else g[at(x++, 10-i)] = c; } }); return g; }
const ORT = [[1,0],[-1,0],[0,1],[0,-1]], DIA = [[1,1],[1,-1],[-1,1],[-1,-1]];
const inP = (x, y) => x>=3 && x<=5 && (y<=3 || y>=8), mid = (x, y) => x===4 && (y===2 || y===9), cor = (x, y) => inP(x, y) && x!==4 && y!==2 && y!==9;
/* 궁성 안 대각선은 귀와 한가운데를 잇는 선뿐이다 */
const dia = (x, y) => mid(x, y) ? DIA : cor(x, y) ? [[4-x, (y<=3 ? 2 : 9)-y]] : [];
/* 한 기물이 갈 수 있는 자리(궁이 위험해지는지는 따지지 않는다) */
export function reach(g, s){ const p = g[s], [x, y] = xy(s), cho = isCho(p), out = [], ok = t => t && (!g[t] || isCho(g[t])!==cho), add = t => { if(ok(t)) out.push(t); };
  switch(p.toLowerCase()){
    case "k": case "a": for(const [a, b] of [...ORT, ...dia(x, y)]) if(inP(x+a, y+b)) add(at(x+a, y+b)); break;
    case "p": { const f = cho ? 1 : -1; for(const [a, b] of [[1,0],[-1,0],[0,f]]) add(at(x+a, y+b)); for(const [a, b] of dia(x, y)) if(b===f && (cho ? y>=8 : y<=3)) add(at(x+a, y+b)); break; }
    case "r": for(const [a, b] of ORT) for(let i = 1; ; i++){ const t = at(x+a*i, y+b*i); if(!t) break; add(t); if(g[t]) break; }
      for(const [a, b] of dia(x, y)) for(let i = 1; i<3; i++){ if(!inP(x+a*i, y+b*i)) break; const t = at(x+a*i, y+b*i); add(t); if(g[t]) break; } break;
    case "c": { const pao = t => g[t] && g[t].toLowerCase()==="c"; for(const [a, b] of ORT){ let over = false; for(let i = 1; ; i++){ const t = at(x+a*i, y+b*i); if(!t || pao(t)) break; if(!over){ if(g[t]) over = true; continue; } add(t); if(g[t]) break; } }
      if(cor(x, y)){ const [[a, b]] = dia(x, y), m = at(x+a, y+b), t = at(x+a*2, y+b*2); if(g[m] && !pao(m) && !pao(t)) add(t); } break; }
    case "n": for(const [a, b] of ORT){ if(!at(x+a, y+b) || g[at(x+a, y+b)]) continue; for(const d of [1,-1]) add(at(x+a*2+(a ? 0 : d), y+b*2+(b ? 0 : d))); } break;
    case "b": for(const [a, b] of ORT){ const q = at(x+a, y+b); if(!q || g[q]) continue; for(const d of [1,-1]){ const m = at(x+a*2+(a ? 0 : d), y+b*2+(b ? 0 : d)); if(!m || g[m]) continue; add(at(x+a*3+(a ? 0 : d*2), y+b*3+(b ? 0 : d*2))); } } break; }
  return out; }
export const king = (g, cho) => Object.keys(g).find(s => g[s]===(cho ? "K" : "k"));
/* 장군을 부르고 있는 기물들 */
export const checkers = (g, cho) => { const k = king(g, cho); return k ? Object.keys(g).filter(s => isCho(g[s])!==cho && reach(g, s).includes(k)) : []; };
export const move = (g, m) => { const [a, b] = split(m), n = {...g}; if(a!==b){ n[b] = n[a]; delete n[a]; } return n; };
export const split = m => m.match(/^([a-i]\d+)([a-i]\d+)$/).slice(1);
export function legal(g, cho, from){ const out = []; for(const s of from ? [from] : Object.keys(g)){ if(!g[s] || isCho(g[s])!==cho) continue; for(const t of reach(g, s)) if(!checkers(move(g, s+t), cho).length) out.push(s+t); } if(!from && !checkers(g, cho).length) out.push(king(g, cho)+king(g, cho)); return out; }
