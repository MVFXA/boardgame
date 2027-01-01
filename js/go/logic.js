/* 바둑 규칙: 자리는 "S1"처럼 적는다(가로 글자에 I는 없다) */
export const COL = "ABCDEFGHJKLMNOPQRST";
export const at = (x, y) => COL[x]+(y+1), xy = p => [COL.indexOf(p[0]), +p.slice(1)-1];
export const near = (p, N) => { const [x, y] = xy(p); return [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a, b]) => a>=0 && a<N && b>=0 && b<N).map(([a, b]) => at(a, b)); };
export const other = c => c==="b" ? "w" : "b";
/* 이어진 돌과 활로 */
export function group(st, p, N){ const c = st[p], S = new Set([p]), Q = [p], L = new Set(); while(Q.length) for(const q of near(Q.pop(), N)){ if(!st[q]) L.add(q); else if(st[q]===c && !S.has(q)){ S.add(q); Q.push(q); } } return {stones:[...S], libs:[...L]}; }
/* 두기: 못 두는 자리면 {no:"까닭"} */
export function put(st, p, c, N, ko){ if(st[p]) return {no:"taken"}; if(p===ko) return {no:"ko"}; const s = {...st, [p]:c}, cap = [];
  for(const q of near(p, N)) if(s[q]===other(c)){ const g = group(s, q, N); if(!g.libs.length) for(const z of g.stones){ delete s[z]; cap.push(z); } }
  const g = group(s, p, N); if(!g.libs.length) return {no:"self"}; return {st:s, cap, ko: cap.length===1 && g.stones.length===1 && g.libs.length===1 ? cap[0] : null}; }
export const stones = (b, w) => { const s = {}; (b || []).forEach(p => { s[p] = "b"; }); (w || []).forEach(p => { s[p] = "w"; }); return s; };
