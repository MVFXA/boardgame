/* 게임마다 고르는 판과 기물. 고른 것은 이 브라우저에 저장된다 */
import { store } from "./common.js?v=2701022314";
const WOOD = [["pale","밝은 나무","#4b3c1e","#bd9f62","#8d7340"],["kaya","비자나무","#4a3314","#b98a3c","#8a6224"],["warm","주황빛 나무","#43260a","#b9762e","#875019"],["oak","짙은 참나무","#2a1a0a","#77522a","#50351a"],["gold","노란 판","#35312a","#a87a3c","#7c5626"],["log","원목","#33271a","#a5743c","#755026"]].map(([id, n, ln, s1, s2]) => ({id, n, ln, s1, s2, img:`boards/${id}.jpg`}));
const CB = [["brown","갈색","","#f0d9b5","#b58863"],["green","초록","green.png","#ffffdd","#86a666"],["walnut","호두나무","walnut.jpg","#dfbb8a","#8f5c3b"],["mahogany","마호가니","mahogany.jpg","#d8ae7c","#7b3b29"],["maple","단풍나무","maple.jpg","#e0be92","#b46f3c"],["maple2","붉은 단풍나무","maple2.jpg","#dec197","#a77255"],["wood","나무","wood.jpg","#d7a15b","#9a5823"],["wood4","짙은 나무","wood4.jpg","#c09e69","#865b36"]].map(([id, n, f, lt, dk]) => ({id, n, lt, dk, img:f && "chess/boards/"+f}));
const list = L => L.map(([id, n]) => ({id, n}));
export const LOOKS = { chess:{board:CB, piece:list([["cburnett","기본"],["merida","메리다"],["cardinal","카디널"],["poly","스탤리언"],["clarke","클라크"],["ph","헤이븐"],["bw","레갈리아"]])},
  go:{board:WOOD, piece:list([["soft","기본"],["shell","조개·오석"],["glass","유리"],["flat","납작한 돌"],["real","흑요석·백진주"]]), sound:list([["soft","부드럽게"],["faint","은은하게"]])}, janggi:{board:WOOD, piece:list([["ka","한자"],["han","한글"],["wood","나무 한자"],["flat","납작한 한자"],["ivory","상아 초록"],["ivoryb","상아 파랑"]])} };
export const look = (g, k) => { const L = LOOKS[g][k], id = store.get("look", {})[g+"-"+k]; return L.find(x => x.id===id) || L[0]; };
export function pick(g, k, id){ store.set("look", {...store.get("look", {}), [g+"-"+k]:id}); if(g==="chess") chess(); dispatchEvent(new CustomEvent("look", {detail:g})); }

/* 비스듬히 내려다본 실사 기물과 돌. K는 기울여서 세로가 줄어드는 비율 */
export const TILT = .848, tilted = g => ["real", "ivory", "ivoryb"].includes(look(g, "piece").id);
/* 장기 기물 */
export const jgPic = (p, id = look("janggi", "piece").id) => id.startsWith("ivory") ? `janggi/pieces/${p===p.toUpperCase() ? id : "ivory"}/${p===p.toUpperCase() ? "c" : "h"}${p.toUpperCase()}.webp` : `janggi/pieces/${id}/${p===p.toUpperCase() ? "c" : "h"}${p.toUpperCase()}.svg`;

/* 파란 초를 고르면 글과 차례 표시도 파랑으로 */
const cho = () => document.documentElement.classList.toggle("choB", look("janggi", "piece").id==="ivoryb"); cho(); addEventListener("look", cho);

/* 체스: 판 무늬와 기물 그림을 스타일로 바꾼다 */
const BASE = window.PIECE, css = document.head.appendChild(document.createElement("style")), ROLE = {K:"king", Q:"queen", R:"rook", B:"bishop", N:"knight", P:"pawn"};
/* 실사 기물: 3D 모델을 비스듬히 내려다본 그림. 판에는 높이가 1.4칸인 그림을 쓰고, 작은 아이콘에는 정사각형(i)을 쓴다 */
const REAL = ["poly","clarke","ph","bw"]; export const isReal = id => REAL.includes(id);
export const chessPic = (p, id = look("chess", "piece").id) => id==="cburnett" ? BASE[p] : `chess/pieces/${id}/${p===p.toUpperCase() ? "w" : "b"}${p.toUpperCase()}${REAL.includes(id) ? "i.webp" : ".svg"}`;
function chess(){ const B = look("chess", "board"), P = look("chess", "piece").id, old = new Map(Object.entries(window.PIECE).map(([p, u]) => [u, p])); window.PIECE = Object.fromEntries(Object.keys(BASE).map(p => [p, chessPic(p, P)]));
  css.textContent = `:root{--lt:${B.lt};--dk:${B.dk}}`+(B.img ? `.bd cg-board{background-image:url(${B.img})}` : "")+(P==="cburnett" ? "" : Object.entries(ROLE).map(([p, r]) => [["white", p], ["black", p.toLowerCase()]].map(([c, q]) => `.cg-wrap piece.${r}.${c}{background-image:url(${chessPic(q, P).replace("i.webp", ".webp")})}`).join("")).join(""));
  const was = document.documentElement.classList.contains("tall"); document.documentElement.classList.toggle("tall", isReal(P)); document.documentElement.classList.toggle("wood", !["brown", "green"].includes(B.id)); if(was!==isReal(P)) dispatchEvent(new Event("resize"));
  /* 이미 그려진 작은 그림들 */
  for(const [q, a] of [["#v-rules img", "src"], ["#open image", "href"]]) document.querySelectorAll(q).forEach(e => { const p = old.get(e.getAttribute(a)); if(p) e.setAttribute(a, PIECE[p]); }); }
chess();

/* 바둑판·장기판: 나뭇결과 두께. 돌려주는 함수로 줄을 긋는다 */
const NS = "http://www.w3.org/2000/svg"; export const E = (t, a, p) => { const e = document.createElementNS(NS, t); for(const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
let uid = 0;
export function wood(svg, base, W, g, H = W){ svg.classList.toggle("tl", tilted(g)); const L = look(g, "board"), id = "wd"+(++uid); base.innerHTML = ""; for(const [k, v] of [["--ln", L.ln], ["--s1", L.s1], ["--s2", L.s2]]) svg.style.setProperty(k, v);
  E("linearGradient", {id, x1:0, y1:0, x2:1, y2:1}, base).innerHTML = '<stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1c00" stop-opacity=".15"/>';
  E("rect", {width:W, height:H, fill:L.s1}, base); E("image", {href:L.img, width:W, height:H, preserveAspectRatio:"none"}, base); E("rect", {width:W, height:H, fill:`url(#${id})`}, base);
  if(tilted(g)){ const F = W*.036, q = "fe"+uid;   /* 기울인 판의 앞면: 같은 나뭇결을 어둡게, 모서리는 둥글게 빛을 받는다 */
    E("linearGradient", {id:q, x2:0, y2:1}, base).innerHTML = '<stop offset="0" stop-color="#ffe9bd" stop-opacity=".5"/><stop offset=".07" stop-color="#5a3208" stop-opacity=".2"/><stop offset=".2" stop-color="#4a2806" stop-opacity=".4"/><stop offset=".85" stop-color="#3a1e04" stop-opacity=".52"/><stop offset="1" stop-color="#241002" stop-opacity=".78"/>';
    const f = E("svg", {x:0, y:H-1, width:W, height:F, viewBox:`0 0 ${W} ${F}`, preserveAspectRatio:"none"}, base); E("rect", {width:W, height:F, fill:L.s1}, f); E("image", {href:L.img, x:0, y:-W*.3, width:W*3, height:W*.5, preserveAspectRatio:"none"}, f); E("rect", {width:W, height:F, fill:`url(#${q})`}, f); }
  else { E("path", {d:`M0 ${H}V0H${W}`, fill:"none", stroke:"rgba(255,250,230,.6)", "stroke-width":9}, base); E("path", {d:`M0 ${H}H${W}V0`, fill:"none", stroke:"rgba(60,30,0,.28)", "stroke-width":7}, base); }
  const hl = E("g", {class:"hl"}, base), ln = E("g", {}, base); return (d, edge) => { E("path", {d, class:"ln"}, hl); E("path", {d, class:edge ? "ln e" : "ln"}, ln); }; }

/* 바둑돌 */
const SOFT = id => `<radialGradient id="${id}b" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#57575b"/><stop offset=".22" stop-color="#3a3a3e"/><stop offset=".55" stop-color="#1a1a1d"/><stop offset="1" stop-color="#08080a"/></radialGradient><radialGradient id="${id}w" cx=".4" cy=".36" r=".68"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fdfdfc"/><stop offset=".76" stop-color="#efedea"/><stop offset="1" stop-color="#bdb8b0"/></radialGradient><radialGradient id="${id}h"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
const GLASS = id => `<radialGradient id="${id}B" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#4b5258"/><stop offset=".5" stop-color="#1c2024"/><stop offset="1" stop-color="#08090a"/></radialGradient><radialGradient id="${id}W" cx=".5" cy=".85" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eef1f1"/><stop offset="1" stop-color="#bcc4c6"/></radialGradient><linearGradient id="${id}G" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
export const stoneDefs = id => SOFT(id)+GLASS(id)+`<radialGradient id="${id}s"><stop offset="0" stop-color="#231200" stop-opacity=".62"/><stop offset=".84" stop-color="#231200" stop-opacity=".52"/><stop offset="1" stop-color="#231200" stop-opacity="0"/></radialGradient>`;
export function stone(g, id, c, x, y, p = "", set = look("go", "piece").id, sh = g){ if(set==="real"){ E("image", {href:"go/stones/sh.webp", x:x-90, y:y-83, width:180, height:180}, sh); E("image", {href:`go/stones/r${c}.webp`, x:x-56, y:y-48, width:112, height:112}, g); return; }
  E("circle", {cx:x+3, cy:y+6, r:53, fill:`url(#${id}s)`}, sh);   /* 그림자는 돌보다 아래 층에 */
  if(set==="shell"){ let h = 0; for(const q of p) h = h*31+q.charCodeAt(0)|0; E("image", {href:`go/stones/${c}${Math.abs(h)%(c==="b" ? 3 : 6)}.png`, x:x-48, y:y-48, width:96, height:96}, g); }
  else if(set==="glass"){ E("circle", {cx:x, cy:y, r:47, fill:`url(#${id}${c==="b" ? "B" : "W"})`}, g); E("ellipse", {cx:x, cy:y-22, rx:30, ry:19, fill:`url(#${id}G)`, opacity:c==="b" ? .62 : 1}, g); }
  else if(set==="flat") E("circle", {cx:x, cy:y, r:46, fill:c==="b" ? "#24211f" : "#fffefa", stroke:c==="b" ? "#0f0e0d" : "#8b8377", "stroke-width":2.5}, g);
  else { E("circle", {cx:x, cy:y, r:47.5, fill:`url(#${id}${c})`, class:"s"+c}, g); if(c==="b"){ E("ellipse", {cx:x-15, cy:y-20, rx:20, ry:14, transform:`rotate(-38 ${x-15} ${y-20})`, fill:`url(#${id}h)`, opacity:.55}, g); } } }
