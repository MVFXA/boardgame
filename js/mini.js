/* 글 속의 수에 마우스를 올리면 뜨는 작은 판 */
import { makeBoard } from "./common.js?v=2701022314";
const el = document.createElement("div"); el.id = "mb"; el.setAttribute("aria-hidden", "true"); el.innerHTML = '<div class="b"></div><p></p>'; document.body.append(el);
let B = null, on = null;
export const mini = {
  get on(){ return on; },
  show(a, {fen, last, side, text}){ if(!B) el.firstChild.classList.add("bd"); B ??= makeBoard(el.firstChild, {viewOnly:true, coordinates:false, drawable:{enabled:false}}); const fresh = !on; on = a; el.lastChild.textContent = text;
    const t = new Chess(fen); B.cg.set({animation:{enabled:!fresh}, fen, lastMove:last, orientation:side, turnColor:t.turn()==="w" ? "white" : "black", check:t.in_check()}); if(fresh) B.cg.redrawAll();
    const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, x = Math.max(8, Math.min(a.closest(".panel, #pp")?.getBoundingClientRect().left ?? 8, innerWidth-w-8), Math.min(innerWidth-w-8, r.left+r.width/2-w/2)), y = r.bottom+10+h<innerHeight-8 ? r.bottom+10 : r.top-h-10; el.style.left = x+"px"; el.style.top = Math.max(8, y)+"px"; el.classList.add("on"); },
  hide(){ if(!on) return; on = null; el.classList.remove("on"); }};
addEventListener("scroll", () => mini.hide(), true);
document.addEventListener("click", e => { if(on && !e.target.closest?.(".mv")) mini.hide(); });
