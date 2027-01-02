/* 퍼즐 주제: 이름과 짧은 풀이 */
export const THEME = {
mateIn1:["1수 메이트","한 수 만에 메이트할 수 있는 자리예요."],
mateIn2:["2수 메이트","두 수 안에 메이트가 나요. 상대가 어떻게 받아도 막을 수 없어요."],
mateIn3:["3수 메이트","세 수 안에 메이트가 나요. 체크를 이어 가며 상대 선택지를 줄이면 잘 보여요."],
mateIn4:["4수 메이트","네 수 안에 메이트가 나요."],mateIn5:["5수 이상 메이트","다섯 수 넘게 이어지는 긴 메이트예요."],
fork:["포크","기물 하나가 둘 이상을 한꺼번에 노려요. 상대는 하나밖에 못 지켜요."],
pin:["핀","앞 기물이 비키면 뒤의 더 중요한 기물이 잡혀서, 앞 기물이 묶여 있어요."],
skewer:["스큐어","핀과 반대예요. 앞에 있는 중요한 기물이 비킬 수밖에 없고, 그러면 뒤의 기물을 잡아요."],
discoveredAttack:["디스커버드 어택","앞 기물이 비키면서 뒤에 있던 기물의 공격이 열려요."],
discoveredCheck:["디스커버드 체크","비켜 주면서 뒤 기물이 체크해요. 비킨 기물은 그동안 마음껏 움직일 수 있어요."],
doubleCheck:["더블 체크","두 기물이 동시에 체크해요. 막거나 잡을 수 없어서 킹이 피해야만 해요."],
sacrifice:["희생","기물을 내주고 더 큰 것을 얻어요."],
deflection:["디플렉션","지키던 기물을 다른 곳으로 끌어내서, 맡고 있던 자리를 비우게 해요."],
attraction:["어트랙션","상대 기물을 나쁜 자리로 끌어들여요. 킹을 끌어내는 경우가 많아요."],
hangingPiece:["공짜 기물","지켜 주는 기물이 없는 것을 그냥 잡아요."],
trappedPiece:["갇힌 기물","도망갈 안전한 칸이 없는 기물을 노려요."],
backRankMate:["백랭크 메이트","자기 폰들에 막혀 끝줄을 벗어나지 못하는 킹을 룩이나 퀸으로 잡아요."],
smotheredMate:["스머더드 메이트","자기 기물에 둘러싸여 꼼짝 못 하는 킹을 나이트로 메이트해요."],
promotion:["승진","폰을 끝줄까지 보내 더 센 기물로 바꿔요."],
underPromotion:["언더프로모션","퀸 대신 다른 기물로 승진하는 게 더 좋은 드문 경우예요."],
advancedPawn:["전진한 폰","끝줄 가까이 간 폰이 위협이 돼요."],
exposedKing:["드러난 킹","주변에 지켜 줄 기물이 적은 킹을 공격해요."],
defensiveMove:["수비하는 수","지금 가진 것을 지키는 정확한 수가 필요해요."],
quietMove:["조용한 수","체크도 잡는 수도 아닌데, 막을 수 없는 위협을 만들어요."],
zugzwang:["추크츠방","상대는 어떤 수를 둬도 손해예요. 차라리 안 두는 게 나은데 그럴 수 없어요."],
intermezzo:["사이 수","바로 되잡지 않고, 상대가 꼭 받아야 할 수를 먼저 끼워 넣어요."],
clearance:["길 비우기","자기 기물을 비켜서 다른 기물이 쓸 칸이나 줄을 열어요."],
interference:["길 끊기","상대 기물 사이에 끼어들어 서로 지켜 주지 못하게 해요."],
xRayAttack:["엑스레이","앞 기물 너머까지 힘이 닿아요."],
capturingDefender:["지키는 기물 잡기","지켜 주던 기물을 먼저 없애고 나서 노리던 것을 잡아요."],
kingsideAttack:["킹 쪽 공격","킹 쪽으로 캐슬링한 상대 킹을 몰아쳐요."],
queensideAttack:["퀸 쪽 공격","퀸 쪽으로 캐슬링한 상대 킹을 몰아쳐요."],
attackingF2F7:["f2·f7 공격","킹 혼자 지키는 f2나 f7을 노려요."],
enPassant:["앙파상","지나간 폰을 잡는 규칙을 써요."],castling:["캐슬링","캐슬링이 답이 되는 드문 퍼즐이에요."],
pawnEndgame:["폰 엔드게임","킹과 폰만 남았어요. 킹 자리와 한 수 차이가 결과를 바꿔요."],
rookEndgame:["룩 엔드게임","룩과 폰만 남았어요."],bishopEndgame:["비숍 엔드게임","비숍과 폰만 남았어요."],
knightEndgame:["나이트 엔드게임","나이트와 폰만 남았어요."],queenEndgame:["퀸 엔드게임","퀸과 폰만 남았어요."],
queenRookEndgame:["퀸·룩 엔드게임","퀸과 룩만 남았어요."],
opening:["오프닝","초반에 나온 장면이에요."],middlegame:["미들게임","중반 싸움에서 나온 장면이에요."],endgame:["엔드게임","기물이 많이 줄어든 끝내기 장면이에요."]};
/* 고르기 목록 */
export const PICK = [["메이트",["mateIn1","mateIn2","mateIn3","mateIn4","backRankMate","smotheredMate"]],
 ["전술",["fork","pin","skewer","discoveredAttack","doubleCheck","sacrifice","deflection","attraction","hangingPiece","trappedPiece","capturingDefender","intermezzo","quietMove","defensiveMove","zugzwang","promotion"]],
 ["단계",["opening","middlegame","endgame","pawnEndgame","rookEndgame"]]];
const LOW = ["opening","middlegame","endgame"];
/* 풀고 나서 보여 줄 주제: 구체적인 것부터 셋까지 */
export const explainThemes = t => { const a = t.filter(x => THEME[x]), hi = a.filter(x => !LOW.includes(x) && !/Attack$/.test(x) || ["discoveredAttack","xRayAttack"].includes(x)); return (hi.length ? hi : a).slice(0, 3); };

/* 해설 글에 실제로 나오는 용어: 마우스를 올리면(폰에서는 누르면) 뜻이 뜬다 */
const WORD = [[/핀/g, "앞에 있는 기물이 비키면 뒤의 더 중요한 기물이 잡혀서, 앞 기물이 묶여 있는 상태예요. 뒤에 킹이 있으면 아예 움직일 수 없어요."],
 [/묶[가-힣]+/g, "비키면 뒤에 있는 더 중요한 기물이 잡혀서 움직이기 어려운 상태예요. 핀(pin)이라고 불러요."],
 [/디스커버드 어택/g, "앞에 있던 기물이 비키면서, 뒤에 있던 기물의 공격 길이 열리는 것이에요."],
 [/맞체크/g, "체크를 막거나 피하면서 거꾸로 상대 킹에게 체크하는 수예요."],
 [/캐슬링/g, "킹을 룩 쪽으로 두 칸 옮기고, 룩을 킹 반대편 옆에 붙이는 수예요."]];
/* 글에 핀이라는 말이 있으면 뜻은 그 말에만 붙인다 */
export const gloss = (h, pin) => WORD.reduce((h, [re], i) => i===1 && pin || i>=CH ? h : h.replace(re, w => `<span class="gw" data-w="${i}">${w}</span>`), h);
/* 바둑 용어 */
const CH = WORD.length; WORD.push([/맞보기/g, "값이 같은 자리가 두 곳 있어서, 상대가 한쪽에 두면 나는 다른 쪽에 두면 되는 상태예요."],
 [/단수/g, "활로가 하나만 남아서 바로 다음에 잡힐 수 있는 상태예요."],
 [/활로/g, "돌에서 줄을 따라 바로 옆에 있는 빈자리예요. 모두 막히면 잡혀요."],
 [/옥집/g, "집처럼 보이지만 단수가 되면 스스로 메워야 해서 집이 되지 못하는 자리예요."],
 [/패(?=가|를)/g, "서로 한 점씩 되따낼 수 있는 모양이에요. 바로는 되따낼 수 없고, 다른 곳에 한 번 둔 다음에 따낼 수 있어요."]);
/* 장기 용어 */
const JG = WORD.length; WORD.push([/외통/g, "장군을 피할 방법이 없어서 게임이 끝나는 상태예요. 체스의 체크메이트와 같아요."],
 [/양수겸장/g, "기물 두 개가 한꺼번에 장군을 부르는 것이에요."],
 [/포다리/g, "포가 움직이거나 공격할 때 뛰어넘는 기물이에요."],
 [/궁성/g, "대각선이 그려진 3×3 자리예요. 궁과 사는 이 안에서만 움직여요."],
 [/멱/g, "마와 상이 지나가는 길목이에요. 여기에 기물이 있으면 그쪽으로 갈 수 없어요."]);
const part = (a, b) => h => WORD.reduce((h, [re], i) => i<a || i>=b ? h : h.replace(re, w => `<span class="gw" data-w="${i}">${w}</span>`), h);
export const goGloss = part(CH, JG), jgGloss = part(JG, WORD.length);
const tip = document.createElement("div"); tip.id = "gw"; tip.setAttribute("role", "tooltip"); document.body.append(tip); let on = null;
const close = () => { on = null; tip.classList.remove("on"); };
const pop = e => { on = e; tip.textContent = WORD[e.dataset.w][1]; const r = e.getClientRects()[0], w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth-w-8, r.left+r.width/2-w/2))+"px"; tip.style.top = (r.top-h-8>8 ? r.top-h-8 : r.bottom+8)+"px"; tip.classList.add("on"); };
document.addEventListener("pointermove", e => { if(e.pointerType!=="mouse") return; const g = e.target.closest?.(".gw"); if(g!==on) g ? pop(g) : close(); });
document.addEventListener("click", e => { if(!matchMedia("(hover:none)").matches) return close(); const g = e.target.closest?.(".gw"); g && g!==on ? pop(g) : close(); });
addEventListener("scroll", close, true);
