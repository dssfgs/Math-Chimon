// app.js — 中文小精寶核心遊戲狀態機與控制器（ES Module）

import { audio } from './audio.js';
import {
  getPlayerSprite,
  getEnemySprite,
  getSpiritBallSprite,
  getBadgeSprite
} from './sprites.js?v=11';

const PROGRESS_STORAGE_KEY = 'chinesemon_progress_v1';
const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const LEVEL_STORAGE_KEY = 'mathchimon_level_v1';
const DEFAULT_LEVEL = 3;
const ROSTER_SIZE = 12;
const QUICK_MODE_PER_STAGE = 5;

const STAGE_VISUAL_META = {
  1: { spriteId: 'stage1', attackName: '指數爆發', isBoss: false },
  2: { spriteId: 'stage2', attackName: '幾何切割', isBoss: false },
  3: { spriteId: 'stage3', attackName: '數據洪流', isBoss: true }
};

const SECTION_NOTES = {
  'f1-01': [
    String.raw`運算次序：先括號，再乘除，後加減；同級由左至右。`,
    String.raw`H.C.F. 取共有質因數的最低冪，L.C.M. 取所有質因數的最高冪。`,
    String.raw`兩數之積 $=$ H.C.F. $\times$ L.C.M.。`
  ],
  'f1-02': [
    String.raw`數線上右邊的數較大；負數的絕對值越大，數值越小。`,
    String.raw`減去一個數等於加上它的相反數：$a - (-b) = a + b$。`,
    String.raw`乘除：同號得正，異號得負。`
  ],
  'f1-03': [
    String.raw`點子圖案：逐個圖案寫出數目，找出每次增加多少。`,
    String.raw`遞推數列（例如 $a_{n+2} = a_{n+1} + a_n$）：由已知項順推，或設未知項列方程反推。`,
    String.raw`已知相隔的兩項時，設中間一項為 $x$，按遞推式寫出其他項再解 $x$。`,
    String.raw`代入公式時，負數要加括號才計算。`
  ],
  'f1-04': [
    String.raw`解一元一次方程：去分母、去括號、移項、合併同類項，最後除以係數。`,
    String.raw`移項要變號；兩邊同乘或同除以同一個非零數，等式不變。`,
    String.raw`應用題先設未知數，按題意列方程，解後檢查答案是否合理。`
  ],
  'f1-05': [
    String.raw`百分變化 $= \dfrac{\text{新值} - \text{舊值}}{\text{舊值}} \times 100\%$。「較乙少 $20\%$」即是乙的 $80\%$。`,
    String.raw`盈利或虧蝕百分率以成本做分母：售價 $=$ 成本 $\times (1 \pm$ 百分率$)$。`,
    String.raw`售價 $=$ 標價 $\times (1 -$ 折扣率$)$；七五折即售價是標價的 $75\%$。`,
    String.raw`兩組人合計的百分數：分別求出各組的人數再相加，不可把兩個百分數直接相加。`
  ],
  'f1-12': [
    String.raw`圓形圖中各項的角度之和是 $360^\circ$，數量與角度成正比。`,
    String.raw`圓形圖只顯示比例；已知其中一項的數量，可按角度比求其他項。`,
    String.raw`散點圖顯示兩個變數的趨勢：點子向右上升，即一個增加時另一個也增加。`,
    String.raw`幹葉圖保留了每個數據，可直接讀出最大值、最小值和中位數。`
  ],
  'f1-06': [
    String.raw`反射對稱：沿對稱軸對摺後兩邊重合。旋轉對稱的折式數目：旋轉一周內與原圖重合的次數。`,
    String.raw`正 $n$ 邊形有 $n$ 條反射對稱軸，旋轉對稱的折式數目為 $n$。`,
    String.raw`塗色或加上圖案後，對稱軸的數目可能減少，要連顏色一併考慮。`
  ],
  'f1-07': [
    String.raw`三角形面積 $= \dfrac{1}{2} \times$ 底 $\times$ 高；梯形面積 $= \dfrac{1}{2} \times$（上底 $+$ 下底）$\times$ 高。`,
    String.raw`角柱體積 $=$ 底面積 $\times$ 高。`,
    String.raw`角柱總表面面積 $=$ 兩個底 $+$ 各側面 $= 2 \times$ 底面積 $+$ 底周界 $\times$ 高。`
  ],
  'f1-08': [
    String.raw`極坐標 $(r,\theta)$ 對應直角坐標 $(r\cos\theta, r\sin\theta)$；$r = \sqrt{x^2+y^2}$，$\theta$ 由象限決定。`,
    String.raw`繞原點逆時針旋轉 $90^\circ$：$(x,y) \to (-y,x)$。順時針旋轉 $90^\circ$：$(x,y) \to (y,-x)$。旋轉 $180^\circ$：$(-x,-y)$。`,
    String.raw`對 $x$ 軸反射：$(x,-y)$。對 $y$ 軸反射：$(-x,y)$。對直線 $x = a$ 反射：$(2a-x, y)$。`,
    String.raw`極坐標中旋轉只改 $\theta$；兩點的 $\theta$ 相差 $90^\circ$ 時可用畢氏定理求距離。`
  ],
  'f1-09': [
    String.raw`直線上的鄰角和是 $180^\circ$，同頂角和是 $360^\circ$，對頂角相等。`,
    String.raw`平行線：同位角相等、內錯角相等、同旁內角互補。`,
    String.raw`遇到「之」字形的折線，在轉折點加一條平行線，把角拆成兩個內錯角。`
  ],
  'f1-10': [
    String.raw`全等三角形的條件：SSS、SAS、ASA、AAS、RHS。`,
    String.raw`相似三角形的條件：AAA、三邊成比例、兩邊成比例且夾角相等。`,
    String.raw`相似三角形對應邊成比例。同高的三角形，面積比等於底邊比。`
  ],
  'f1-11': [
    String.raw`四捨五入、上捨入和下捨入：按情境選擇，例如要足夠才用上捨入。`,
    String.raw`估算時先把各數捨入至方便計算的數，再判斷答案的大小是否合理。`
  ],
  'f2-01': [
    String.raw`有效數字由左起第一個非零數字開始數；捨入只看下一位，$5$ 或以上進一。`,
    String.raw`最大絕對誤差 $=$ 準確度單位的一半。量得 $25\text{ m}$（準確至最接近的 m）即 $24.5 \le x < 25.5$。`,
    String.raw`求積或求商的範圍：最大值用各上限，最小值用各下限；除法求最大值用「上限 $\div$ 下限」。`,
    String.raw`相對誤差 $= \dfrac{\text{最大絕對誤差}}{\text{量度值}}$，百分誤差再乘 $100\%$。`
  ],
  'f2-02': [
    String.raw`多項式相乘：每一項逐一相乘，再合併同類項。`,
    String.raw`因式分解先提公因式：$ab + ac = a(b + c)$。`,
    String.raw`分組分解：分組後要出現相同的括號，才能再提公因式。`
  ],
  'f2-03': [
    String.raw`恆等式（$\equiv$）對所有 $x$ 成立：兩邊展開後比較同類項的係數。`,
    String.raw`亦可代入方便的數（例如 $0$、$1$、$-1$）直接求未知常數。`,
    String.raw`$(a \pm b)^2 = a^2 \pm 2ab + b^2$，$(a+b)(a-b) = a^2 - b^2$。`,
    String.raw`$(a+b)^2 - (a-b)^2 = 4ab$，$(a+b)^2 + (a-b)^2 = 2a^2 + 2b^2$。`
  ],
  'f2-04': [
    String.raw`主項變換：先去分母、展開，把含主項的項移到同一邊，抽出主項後再除。`,
    String.raw`分式相加減：先通分，分子相加減後再約簡。`,
    String.raw`留意 $a - b = -(b - a)$，通分時可統一符號。`,
    String.raw`分母是 $(a+b)$ 和 $(a-b)$ 時，公分母是 $a^2 - b^2$。`
  ],
  'f2-05': [
    String.raw`代入法：由一式寫出一個未知數，代入另一式。`,
    String.raw`消元法：把兩式乘成某未知數的係數相同，再相加或相減。`,
    String.raw`連等式 $A = B = C$ 可拆成 $A = C$ 和 $B = C$ 兩條方程。`,
    String.raw`應用題先設未知數、列兩條方程，解後記得回答題目所問的量。`
  ],
  'f2-06': [
    String.raw`三角形內角和 $180^\circ$；外角等於兩個內對角之和。`,
    String.raw`等腰三角形兩底角相等；反過來，兩角相等則對邊相等。`,
    String.raw`與平行線一起出現時，先用內錯角或同位角把已知角搬到同一個三角形內。`
  ],
  'f2-07': [
    String.raw`直方圖的橫軸用組界，頻數多邊形的橫軸用組中點。`,
    String.raw`累積頻數多邊形：橫軸用上組界，可讀出中位數、四分位數和百分位數。`,
    String.raw`組中點 $= \dfrac{\text{下組限} + \text{上組限}}{2}$。`
  ],
  'f2-08': [
    String.raw`由方程求 $x:y$：把 $x$ 項和 $y$ 項分到兩邊，再寫成比。`,
    String.raw`連比要先通一公共項，例如 $a:b = 4:3$、$a:c = 2:5$ 化成 $a:b:c = 4:3:10$。`,
    String.raw`平均速率 $=$ 總路程 $\div$ 總時間，不是兩個速率的平均。留意分鐘和小時的換算。`,
    String.raw`比例尺 $1:n$ 是長度比。面積比是 $1:n^2$，先把單位化成一致再計。`,
    String.raw`混合題：總成本 $\div$ 總重量 $=$ 混合後的單位成本。`
  ],
  'f2-09': [
    String.raw`先找出兩對相等的角（AAA）或成比例的兩邊連夾角，確定哪兩個三角形相似。`,
    String.raw`按對應頂點的次序寫出相似三角形，再列對應邊的比例。`,
    String.raw`邊長像 $9, 40, 41$ 或 $25, 60, 65$ 時，先用畢氏定理的逆定理認出直角。`
  ],
  'f2-10': [
    String.raw`$n$ 邊形內角和 $(n-2)\times 180^\circ$，外角和 $360^\circ$。`,
    String.raw`正 $n$ 邊形每個外角 $\dfrac{360^\circ}{n}$，每個內角 $180^\circ - \dfrac{360^\circ}{n}$。`,
    String.raw`正 $n$ 邊形有 $n$ 條反射對稱軸，旋轉對稱的折式數目為 $n$；對角線數目 $\dfrac{n(n-3)}{2}$。`,
    String.raw`正多邊形各邊相等，圖中常藏有等腰三角形，可用底角相等求角。`
  ],
  'f2-11': [
    String.raw`畢氏定理：直角三角形中 $a^2 + b^2 = c^2$，$c$ 是斜邊。`,
    String.raw`逆定理：若 $a^2 + b^2 = c^2$，則 $c$ 所對的角是直角。`,
    String.raw`常見組合：$3,4,5$；$5,12,13$；$8,15,17$；$7,24,25$；$9,40,41$。`,
    String.raw`求多邊形面積時，先用畢氏定理求出未知邊，再分成直角三角形和長方形計算。`
  ],
  'f2-12': [
    String.raw`$\sin\theta = \dfrac{\text{對邊}}{\text{斜邊}}$，$\cos\theta = \dfrac{\text{鄰邊}}{\text{斜邊}}$，$\tan\theta = \dfrac{\text{對邊}}{\text{鄰邊}}$。`,
    String.raw`對邊 $=$ 斜邊 $\times \sin\theta$，鄰邊 $=$ 斜邊 $\times \cos\theta$。`,
    String.raw`已知三邊之比的直角三角形，先認出直角所在，再寫各角的三角比。`
  ],
  'f2-13': [
    String.raw`弧長 $= 2\pi r \times \dfrac{\theta}{360^\circ}$，扇形面積 $= \pi r^2 \times \dfrac{\theta}{360^\circ} = \dfrac{1}{2} \times$ 弧長 $\times r$。`,
    String.raw`扇形周界 $=$ 弧長 $+ 2r$。弓形面積 $=$ 扇形面積 $-$ 三角形面積。`,
    String.raw`圓柱體積 $\pi r^2 h$，曲面面積 $2\pi r h$，總表面面積 $2\pi r h + 2\pi r^2$。`
  ],
  'f3-01': [
    String.raw`先提公因式，再看項數：兩項試平方差，三項試完全平方或十字相乘，四項以上先分組。`,
    String.raw`$a^2 - b^2 = (a-b)(a+b)$；$a^2 \pm 2ab + b^2 = (a \pm b)^2$。`,
    String.raw`分組後要出現相同的括號，才能再提公因式。`,
    String.raw`立方和差：$a^3 \pm b^3 = (a \pm b)(a^2 \mp ab + b^2)$。`
  ],
  'f3-02': [
    String.raw`$a^m \cdot a^n = a^{m+n}$，$\dfrac{a^m}{a^n} = a^{m-n}$，$(a^m)^n = a^{mn}$，$(ab)^n = a^n b^n$。`,
    String.raw`$a^0 = 1$（$a \ne 0$），$a^{-n} = \dfrac{1}{a^n}$。`,
    String.raw`底數不同時先化成同底，例如 $9 = 3^2$、$27 = 3^3$、$8 = 2^3$。`,
    String.raw`二進制和十六進制按位值展開成 $2^n$ 或 $16^n$ 之和（$\mathrm{A}=10,\dots,\mathrm{F}=15$）。`
  ],
  'f3-03': [
    String.raw`單利息 $I = P \times r \times t$；複利息的利息會滾入本金再生息。`,
    String.raw`利息 $=$ 本利和 $-$ 本金。已知本利和求本金：$P = \dfrac{A}{(1+r)^n}$。`,
    String.raw`複利息 $A = P(1 + r)^n$：$r$ 是每一期的利率，$n$ 是期數。每月一結即 $r = \dfrac{\text{年利率}}{12}$。`,
    String.raw`連續變化要相乘：先升 $20\%$ 再降 $20\%$ 是 $1.2 \times 0.8 = 0.96$，不是不變。`
  ],
  'f3-04': [
    String.raw`不等式兩邊同加或同減一個數，不等號方向不變。`,
    String.raw`兩邊同乘或同除以正數，方向不變；同乘或同除以負數，不等號要轉向。`,
    String.raw`$a > b$ 不能推出 $a^2 > b^2$（例如 $1 > -2$）。`,
    String.raw`解一元一次不等式的步驟與解方程相同，只是除以負數時轉向。`
  ],
  'f3-05': [
    String.raw`概率 $= \dfrac{\text{合乎條件的結果數目}}{\text{所有可能結果的數目}}$，數值在 $0$ 與 $1$ 之間。`,
    String.raw`同時抽出兩個：用列表或樹形圖列出所有組合，不計次序。`,
    String.raw`$P(\text{不發生}) = 1 - P(\text{發生})$。`,
    String.raw`期望值 $=$ 各結果的值 $\times$ 該結果的概率，再全部相加。`
  ],
  'f3-06': [
    String.raw`平均值 $= \dfrac{\text{總和}}{\text{數據數目}}$；已知平均值可反求總和。`,
    String.raw`中位數：先由小至大排列，取中間一個；數據數目是偶數時取中間兩個的平均。`,
    String.raw`眾數是出現次數最多的數據，可以多於一個。`,
    String.raw`合併兩組：整體平均值 $= \dfrac{n_1 \bar{x}_1 + n_2 \bar{x}_2}{n_1 + n_2}$。`
  ],
  'f3-07': [
    String.raw`外心：三邊垂直平分線的交點，與三個頂點等距。直角三角形的外心是斜邊的中點。`,
    String.raw`內心：三條角平分線的交點，與三邊等距。`,
    String.raw`垂心：三條高的交點。形心：三條中線的交點。`,
    String.raw`坐標題：垂心用「高垂直於對邊」（$m_1 m_2 = -1$）列式；內心到兩軸的距離相等。`
  ],
  'f3-08': [
    String.raw`平行四邊形：對邊平行且相等，對角相等，對角線互相平分。`,
    String.raw`菱形的對角線互相垂直並平分各內角；長方形的對角線相等；正方形兼有兩者的性質。`,
    String.raw`中點定理：連接三角形兩邊中點的線段平行於第三邊，長度是它的一半。`,
    String.raw`平行線造成相似三角形：先找對應邊的比，面積比是邊長比的平方。`,
    String.raw`同高的三角形，面積比等於底邊比。`
  ],
  'f3-09': [
    String.raw`正方體有 $9$ 個反射對稱平面和 $13$ 條旋轉對稱軸；正四面體有 $6$ 個反射對稱平面和 $7$ 條旋轉對稱軸。`,
    String.raw`歐拉公式：凸多面體的頂點數 $V$、棱數 $E$ 和面數 $F$ 滿足 $V - E + F = 2$。`,
    String.raw`直線與平面的交角，是直線與它在該平面上的投影之間的角。`,
    String.raw`兩平面的交角：在交線上取一點，兩平面內各作一條垂直於交線的直線，兩線的夾角便是。`
  ],
  'f3-10': [
    String.raw`角錐和圓錐的體積 $= \dfrac{1}{3} \times$ 底面積 $\times$ 高。圓錐曲面面積 $= \pi r \ell$，$\ell$ 是斜高。`,
    String.raw`球體體積 $\dfrac{4}{3}\pi r^3$，表面面積 $4\pi r^2$。半球體的總表面面積是 $3\pi r^2$。`,
    String.raw`相似立體：長度比 $k$，面積比 $k^2$，體積比 $k^3$。`,
    String.raw`平截頭體的體積 $=$ 大錐體 $-$ 小錐體；兩個錐體相似。`
  ],
  'f3-11': [
    String.raw`$\tan\theta = \dfrac{\sin\theta}{\cos\theta}$，$\sin^2\theta + \cos^2\theta = 1$。`,
    String.raw`餘角關係：$\sin(90^\circ - \theta) = \cos\theta$，$\cos(90^\circ - \theta) = \sin\theta$，$\tan(90^\circ - \theta) = \dfrac{1}{\tan\theta}$。`,
    String.raw`特殊角：$\sin 30^\circ = \dfrac{1}{2}$，$\sin 45^\circ = \dfrac{\sqrt{2}}{2}$，$\sin 60^\circ = \dfrac{\sqrt{3}}{2}$，$\tan 45^\circ = 1$。`,
    String.raw`$0^\circ < x < 90^\circ$ 時，$\sin x$ 隨 $x$ 增加而增加，$\cos x$ 隨 $x$ 增加而減少。`
  ],
  'f3-12': [
    String.raw`直角三角形：對邊 $=$ 斜邊 $\times \sin\theta$，鄰邊 $=$ 斜邊 $\times \cos\theta$，對邊 $=$ 鄰邊 $\times \tan\theta$。`,
    String.raw`兩個直角三角形共用一邊時，先用一個三角形寫出公共邊，再代入另一個。`,
    String.raw`羅盤方位由南北方向起量，例如 N$32^\circ$E；真方位角由正北順時針量。`,
    String.raw`與 $O$ 等距的兩點和 $O$ 組成等腰三角形，底角相等。`
  ],
  'f3-13': [
    String.raw`距離 $= \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$；中點 $\left(\dfrac{x_1+x_2}{2}, \dfrac{y_1+y_2}{2}\right)$。`,
    String.raw`斜率 $m = \dfrac{y_2 - y_1}{x_2 - x_1}$。直線 $Ax + By + C = 0$ 的斜率是 $-\dfrac{A}{B}$。`,
    String.raw`兩線平行（不相交）：斜率相等。兩線垂直：$m_1 m_2 = -1$。`,
    String.raw`$AP = PB$ 即 $P$ 在 $AB$ 的垂直平分線上，亦可直接用距離公式列式。`
  ],
  'f4-01': [
    String.raw`$i^2 = -1$，$i^3 = -i$，$i^4 = 1$，每四個一循環。`,
    String.raw`分母有 $a + bi$：上下同乘共軛複數 $a - bi$，分母變成 $a^2 + b^2$。`,
    String.raw`複數 $a + bi$ 的實部是 $a$，虛部是 $b$。複數為實數即虛部等於 $0$。`,
    String.raw`連續四個 $i$ 的冪相加等於 $0$，求長和時先分組。`
  ],
  'f4-02': [
    String.raw`斜截式 $y = mx + c$：$m$ 是斜率，$c$ 是 $y$ 截距。點斜式 $y - y_1 = m(x - x_1)$。`,
    String.raw`$Ax + By + C = 0$：斜率 $-\dfrac{A}{B}$，$x$ 截距 $-\dfrac{C}{A}$，$y$ 截距 $-\dfrac{C}{B}$。`,
    String.raw`看圖判斷係數：先看斜率正負，再看兩個截距的正負。`,
    String.raw`兩線交於 $y$ 軸上，即 $y$ 截距相同；交於 $x$ 軸上，即 $x$ 截距相同。`,
    String.raw`若 $Y$ 與 $X$ 成線性關係，先由圖求 $Y = mX + c$，再代回原來的變數。`
  ],
  'f4-03': [
    String.raw`$ax^2 + bx + c = 0$ 的解：$x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$。`,
    String.raw`判別式 $\Delta = b^2 - 4ac$：$\Delta > 0$ 兩個不等實根，$\Delta = 0$ 等根，$\Delta < 0$ 沒有實根。`,
    String.raw`兩根之和 $= -\dfrac{b}{a}$，兩根之積 $= \dfrac{c}{a}$。`,
    String.raw`$\alpha$、$\beta$ 滿足同一條二次方程時，它們就是該方程的兩個根。`,
    String.raw`含常數的方程：移項成一邊為 $0$ 再因式分解，或兩邊開方。`
  ],
  'f4-04': [
    String.raw`$f(a)$ 是把 $f(x)$ 中每個 $x$ 換成 $a$；代入代數式時要整個加括號。`,
    String.raw`$f(2m-1)$：把 $(2m-1)$ 代入後再展開化簡。`,
    String.raw`由 $f(a) = f(b)$ 或 $f(a) = 0$ 列方程，可求函數中的未知常數。`,
    String.raw`每個 $x$ 只對應一個 $y$，才是函數。`
  ],
  'f4-05': [
    String.raw`$y = a(x-h)^2 + k$：頂點 $(h,k)$，對稱軸 $x = h$。$a > 0$ 開口向上，$a < 0$ 開口向下。`,
    String.raw`$y = ax^2 + bx + c$：對稱軸 $x = -\dfrac{b}{2a}$，$y$ 截距是 $c$。`,
    String.raw`$x$ 截距是 $ax^2 + bx + c = 0$ 的根；$\Delta > 0$ 有兩個，$\Delta = 0$ 一個，$\Delta < 0$ 沒有。`,
    String.raw`對稱軸在兩個 $x$ 截距的正中間。`,
    String.raw`開口向上時頂點給出極小值，開口向下時頂點給出極大值。`
  ],
  'f4-06': [
    String.raw`餘式定理：$f(x)$ 除以 $x - a$ 的餘數是 $f(a)$；除以 $ax - b$ 的餘數是 $f\!\left(\dfrac{b}{a}\right)$。`,
    String.raw`因式定理：$f(a) = 0$ 即 $x - a$ 是 $f(x)$ 的因式（$f(x)$ 可被 $x - a$ 整除）。`,
    String.raw`先用「可被整除」求出未知常數，再代入求另一個餘數。`,
    String.raw`除以二次式時餘式最多是一次式，可設為 $ax + b$ 再代入兩個根。`
  ],
  'f4-07': [
    String.raw`$a^{\frac{m}{n}} = \sqrt[n]{a^m}$；指數律對有理指數同樣適用。`,
    String.raw`$y = a^x$：$a > 1$ 時遞增，$0 < a < 1$ 時遞減；圖像必過 $(0,1)$，全在 $x$ 軸上方。`,
    String.raw`$a > 1$ 時，底數愈大，圖像在 $x > 0$ 的一邊升得愈快。`,
    String.raw`指數方程：兩邊化成同底後比較指數。`
  ],
  'f4-08': [
    String.raw`$\log_a (xy) = \log_a x + \log_a y$，$\log_a \dfrac{x}{y} = \log_a x - \log_a y$，$\log_a x^n = n\log_a x$。`,
    String.raw`換底：$\log_a b = \dfrac{\log_c b}{\log_c a}$。`,
    String.raw`$y = \log_a x$ 必過 $(1,0)$；$a > 1$ 時遞增，$0 < a < 1$ 時遞減。它與 $y = a^x$ 關於 $y = x$ 對稱。`,
    String.raw`$y = ab^x$ 取對數得 $\log y = \log a + x\log b$；$y = kx^n$ 取對數得 $\log y = \log k + n\log x$，都是直線。`,
    String.raw`比較很大的冪時，取 $\log$ 後比較「指數 $\times \log$ 底數」。`
  ],
  'f4-09': [
    String.raw`H.C.F. 取各式共有的因式，冪次取最低；L.C.M. 取所有出現過的因式，冪次取最高。`,
    String.raw`多項式要先因式分解，才找 H.C.F. 和 L.C.M.。`,
    String.raw`已知三式的 H.C.F. 和 L.C.M. 求第三式：逐個字母比較冪次，H.C.F. 是最低冪，L.C.M. 是最高冪。`,
    String.raw`有理函數相加減：先把分母因式分解，以 L.C.M. 作公分母。`
  ],
  'f4-10': [
    String.raw`各象限的正負：第一象限全正，第二象限只有 $\sin$ 為正，第三象限只有 $\tan$，第四象限只有 $\cos$。`,
    String.raw`$\sin(180^\circ - \theta) = \sin\theta$，$\cos(180^\circ - \theta) = -\cos\theta$，$\sin(360^\circ - \theta) = -\sin\theta$。`,
    String.raw`$\cos(90^\circ + \theta) = -\sin\theta$，$\cos(270^\circ - \theta) = -\sin\theta$；$90^\circ$ 和 $270^\circ$ 會把 $\sin$ 與 $\cos$ 互換。`,
    String.raw`$y = a\sin bx$ 的最大值是 $|a|$，週期是 $\dfrac{360^\circ}{b}$；$\tan$ 的週期是 $180^\circ$。`,
    String.raw`解三角方程：先求出三角比的值，再按象限和題目的範圍數根。`
  ],
  'f4-11': [
    String.raw`圓心角是同弧所對圓周角的兩倍；同弧（或等弧）所對的圓周角相等。`,
    String.raw`直徑所對的圓周角是 $90^\circ$。`,
    String.raw`圓內接四邊形：對角互補，外角等於內對角。`,
    String.raw`由圓心至弦的垂線平分該弦；等弦對等弧、等圓心角，與圓心等距。`,
    String.raw`弧長與所對的圓周角成正比。`
  ],
  'f4-12': [
    String.raw`切線垂直於過切點的半徑。`,
    String.raw`由圓外一點引兩條切線：切線長相等，該點與圓心的連線平分兩切線的夾角。`,
    String.raw`交錯弓形的圓周角：切線與弦的夾角，等於該弦在交錯弓形所對的圓周角。`,
    String.raw`證共圓：對角互補、外角等於內對角，或同一線段在同側所張的角相等。`
  ],
  'f5-01': [
    String.raw`可化為二次方程：把重複出現的部分設為 $u$（例如 $u = \log_2 y$、$u = \cos\theta$、$u = \sin^2\theta$）。`,
    String.raw`解出 $u$ 後要代回原來的變數，並檢查是否合乎範圍（例如 $-1 \le \sin\theta \le 1$）。`,
    String.raw`聯立一條一次和一條二次方程：由一次方程代入二次方程。`,
    String.raw`數三角方程的根時，逐個 $u$ 值在指定範圍內數，留意端點是否包括在內。`
  ],
  'f5-02': [
    String.raw`「及」取兩個解的共同部分；「或」把兩個解合起來。先在數線上畫出再判斷。`,
    String.raw`$a < b < c$ 形式的連不等式，等於「$a < b$ 及 $b < c$」。`,
    String.raw`二次不等式：先求 $ax^2 + bx + c = 0$ 的根，再按開口方向取根之間或根之外。`,
    String.raw`對所有實數 $x$，$ax^2 + bx + c \ge 0$（$a > 0$）成立的條件是 $\Delta \le 0$。`
  ],
  'f5-03': [
    String.raw`$y = f(x) + k$ 向上平移 $k$ 單位；$y = f(x - h)$ 向右平移 $h$ 單位。`,
    String.raw`$y = -f(x)$ 沿 $x$ 軸反射；$y = f(-x)$ 沿 $y$ 軸反射。`,
    String.raw`$y = kf(x)$ 沿 $y$ 軸方向放大至 $k$ 倍，$x$ 截距不變；$y = f(kx)$ 沿 $x$ 軸方向縮小至 $\dfrac{1}{k}$ 倍，$y$ 截距不變。`,
    String.raw`比較兩個圖像時，先看頂點和截距有沒有移動，再看開口有沒有反轉。`
  ],
  'f5-04': [
    String.raw`正變 $y = kx$，反變 $y = \dfrac{k}{x}$，聯變例如 $z = \dfrac{kx}{\sqrt{y}}$。`,
    String.raw`部分變：$y = k_1 x^2 + \dfrac{k_2}{x}$ 之類，用兩組已知值解出 $k_1$ 和 $k_2$。`,
    String.raw`「何者必為常數」：把關係式寫成 $k = \cdots$，再對照選項。`,
    String.raw`百分變化：把新值寫成原值的倍數代入，例如增加 $44\%$ 即 $\times 1.44$，$\sqrt{1.44} = 1.2$。`
  ],
  'f5-05': [
    String.raw`排列計較次序：$P^n_r = \dfrac{n!}{(n-r)!}$。組合不計次序：$C^n_r = \dfrac{n!}{r!\,(n-r)!}$。`,
    String.raw`分步完成用乘法，分類完成用加法。`,
    String.raw`「至少一個」：全部的數目減去「一個也沒有」的數目。`,
    String.raw`「不相鄰」：先排好其他人，再把不相鄰的人插入空位。`,
    String.raw`有指定職位（例如主席）時，先選該職位，再選其餘的人。`
  ],
  'f5-06': [
    String.raw`互斥事件：$P(A \text{ 或 } B) = P(A) + P(B)$。獨立事件：$P(A \text{ 及 } B) = P(A) \times P(B)$。`,
    String.raw`不放回地抽取，每抽一次後總數和餘下的數目都要更新。`,
    String.raw`「至少一次」用 $1 - P(\text{一次也沒有})$。`,
    String.raw`用組合求概率：$\dfrac{\text{合乎條件的組合數目}}{\text{所有組合數目}}$。`,
    String.raw`輪流進行直至某人成功：概率是一個無限等比數列之和 $\dfrac{a}{1-r}$。`
  ],
  'f5-07': [
    String.raw`與一定點保持固定距離的軌跡是圓。`,
    String.raw`與兩定點等距（$AP = BP$）的軌跡是該兩點連線的垂直平分線。`,
    String.raw`與兩條平行線等距的軌跡是在它們正中間的平行線；與兩條相交直線等距的軌跡是一對角平分線。`,
    String.raw`求軌跡方程：設 $P(x,y)$，把條件寫成等式，再化簡。`
  ],
  'f5-08': [
    String.raw`標準式 $(x-h)^2 + (y-k)^2 = r^2$：圓心 $(h,k)$，半徑 $r$。`,
    String.raw`一般式 $x^2 + y^2 + Dx + Ey + F = 0$：圓心 $\left(-\dfrac{D}{2}, -\dfrac{E}{2}\right)$，半徑 $\sqrt{\dfrac{D^2}{4} + \dfrac{E^2}{4} - F}$。$x^2$、$y^2$ 的係數要先化為 $1$。`,
    String.raw`點與圓心的距離小於半徑則在圓內，大於半徑則在圓外。`,
    String.raw`直線與圓：代入後得二次方程，$\Delta > 0$ 交於兩點，$\Delta = 0$ 相切，$\Delta < 0$ 不相交。`,
    String.raw`弦的中點與圓心的連線垂直於該弦；兩交點的中點可由二次方程的兩根之和求得。`
  ],
  'f5-09': [
    String.raw`正弦公式：$\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C}$。`,
    String.raw`餘弦公式：$c^2 = a^2 + b^2 - 2ab\cos C$，$\cos C = \dfrac{a^2 + b^2 - c^2}{2ab}$。`,
    String.raw`三角形面積 $= \dfrac{1}{2}ab\sin C$；已知三邊可用希羅公式。`,
    String.raw`已知兩邊和夾角、或三邊，用餘弦公式；已知兩角一邊，用正弦公式。`
  ],
  'f5-10': [
    String.raw`直線與平面的交角：找出直線在平面上的投影，兩者的夾角便是。`,
    String.raw`兩平面的交角：在交線上取一點，在兩平面上各作一條垂直於交線的直線。`,
    String.raw`先在立體中找出含所求角的三角形，再用畢氏定理、正弦或餘弦公式。`,
    String.raw`正四面體各棱等長，可設棱長為 $2$ 再計算。`
  ],
  'f5-11': [
    String.raw`分佈域 $=$ 最大值 $-$ 最小值；四分位數間距 $= Q_3 - Q_1$。`,
    String.raw`框線圖由左至右是最小值、$Q_1$、中位數、$Q_3$ 和最大值，不能讀出平均值。`,
    String.raw`每個數據加上常數：標準差和方差不變。每個數據乘 $k$：標準差乘 $|k|$，方差乘 $k^2$。`,
    String.raw`標準分 $z = \dfrac{x - \bar{x}}{\sigma}$。已知兩人的得分和標準分，可聯立求 $\bar{x}$ 和 $\sigma$。`,
    String.raw`等差數列中任意連續若干項，只要項數相同，方差便相同。`
  ],
  'f6-01': [
    String.raw`通項 $T(n) = a + (n-1)d$。`,
    String.raw`首 $n$ 項之和 $S(n) = \dfrac{n}{2}\big[2a + (n-1)d\big] = \dfrac{n}{2}(a + \ell)$。`,
    String.raw`由 $S(n)$ 求通項：$T(1) = S(1)$，$n \ge 2$ 時 $T(n) = S(n) - S(n-1)$。`,
    String.raw`$S(n)$ 是沒有常數項的二次式時，數列是等差數列。`
  ],
  'f6-02': [
    String.raw`通項 $T(n) = ar^{n-1}$。`,
    String.raw`首 $n$ 項之和 $S(n) = \dfrac{a(r^n - 1)}{r - 1}$（$r \ne 1$）；$-1 < r < 1$ 時無限項之和 $= \dfrac{a}{1-r}$。`,
    String.raw`判斷等比數列：檢查相鄰兩項的比是否相同。`,
    String.raw`若 $p, q, r$ 成等差數列，則 $k^p, k^q, k^r$ 成等比數列；等比數列取對數後成等差數列。`
  ],
  'f6-03': [
    String.raw`畫出每條不等式的邊界線，再定出合乎所有不等式的區域（可行域）。`,
    String.raw`目標函數 $ax + by + c$ 的最大值和最小值出現在可行域的頂點。`,
    String.raw`求出每個頂點（兩條邊界線的交點）的坐標，逐一代入比較。`,
    String.raw`用原點等測試點，判斷不等式表示邊界線的哪一邊。`
  ],
  'f6-04': [
    String.raw`圓形圖只顯示各項所佔的比例；兩個圓形圖的總數不同時，不能直接比較實際數量。`,
    String.raw`比較兩組數據前，先看清楚圖表顯示的是百分數還是實際數量。`,
    String.raw`抽樣要有代表性：簡單隨機抽樣、系統抽樣和分層抽樣各有適用情況。`,
    String.raw`留意誤導的做法：縱軸不由零開始、刻度不均、樣本偏頗或以圖像大小誇大差異。`
  ]
};

let notesStage = 1;
let notesFlash = '';

// 全域狀態
let gymData = null;
let selectedMode = 'quick'; // 'quick'（精選 5 題）| 'all'（本館全部題目）
let selectedLevel = loadLevel();
let progress = loadProgress();
let resetConfirmTimer = null;
let typewriterTimer = null;
let typewriterFullText = '';

const battle = {
  mode: 'quick',
  potions: 0,
  runStages: [],
  stageIndex: 0,
  questionIndexInStage: 0,
  globalQuestionIndex: 0,
  totalQuestions: 0,
  playerHp: 100,
  maxPlayerHp: 100,
  enemyHp: 100,
  stageCorrectCount: 0,
  combo: 0,
  correctCount: 0,
  answeredCount: 0,
  mistakes: [],
  locked: false
};

// DOM 節點快取
const el = {
  // 頂部工具列
  btnBackHome: document.getElementById('btn-back-home'),
  topScreenLabel: document.getElementById('top-screen-label'),
  btnMute: document.getElementById('btn-mute'),
  muteIcon: document.getElementById('mute-icon'),
  muteText: document.getElementById('mute-text'),

  // 五個畫面
  screens: {
    home: document.getElementById('screen-home'),
    battle: document.getElementById('screen-battle'),
    capture: document.getElementById('screen-capture'),
    pokedex: document.getElementById('screen-pokedex'),
    defeat: document.getElementById('screen-defeat')
  },

  // 主頁
  homePlayerSprite: document.getElementById('home-player-sprite'),
  homeEnemySprite: document.getElementById('home-enemy-sprite'),
  homeBadgeIcon: document.getElementById('home-badge-icon'),
  homeBadgeCount: document.getElementById('home-badge-count'),
  homeBestAccuracy: document.getElementById('home-best-accuracy'),
  homeBankInfo: document.getElementById('home-bank-info'),
  modeQuick: document.getElementById('mode-quick'),
  modeAll: document.getElementById('mode-all'),
  btnEnterGym: document.getElementById('btn-enter-gym'),
  btnOpenPokedex: document.getElementById('btn-open-pokedex'),
  btnResetProgress: document.getElementById('btn-reset-progress'),

  // 戰鬥畫面
  battleArena: document.getElementById('battle-arena'),
  attackFlash: document.getElementById('attack-flash'),
  enemyName: document.getElementById('enemy-name'),
  enemyLevel: document.getElementById('enemy-level'),
  enemyElement: document.getElementById('enemy-element'),
  stageIndicator: document.getElementById('stage-indicator'),
  enemyHpBar: document.getElementById('enemy-hp-bar'),
  enemySpriteBox: document.getElementById('enemy-sprite-box'),
  playerSpriteBox: document.getElementById('player-sprite-box'),
  playerHpBar: document.getElementById('player-hp-bar'),
  playerHpText: document.getElementById('player-hp-text'),
  comboBadge: document.getElementById('combo-badge'),
  questionProgress: document.getElementById('question-progress'),
  healActionRow: document.getElementById('heal-action-row'),
  btnUsePotion: document.getElementById('btn-use-potion'),
  potionCount: document.getElementById('potion-count'),
  dialogBox: document.getElementById('dialog-box'),
  questionTag: document.getElementById('question-tag'),
  typewriterHint: document.getElementById('typewriter-hint'),
  dialogText: document.getElementById('dialog-text'),
  btnReadFigure: document.getElementById('btn-read-figure'),
  questionFigureWrap: document.getElementById('question-figure-wrap'),
  questionFigure: document.getElementById('question-figure'),
  figureReader: document.getElementById('figure-reader'),
  figureReaderStage: document.getElementById('figure-reader-stage'),
  btnCloseFigure: document.getElementById('btn-close-figure'),
  btnZoomIn: document.getElementById('btn-zoom-in'),
  btnZoomOut: document.getElementById('btn-zoom-out'),
  btnZoomReset: document.getElementById('btn-zoom-reset'),
  optionsGrid: document.getElementById('options-grid'),
  optionBtns: [
    document.getElementById('opt-0'),
    document.getElementById('opt-1'),
    document.getElementById('opt-2'),
    document.getElementById('opt-3')
  ],
  correctFeedbackPanel: document.getElementById('correct-feedback-panel'),
  correctComboNote: document.getElementById('correct-combo-note'),
  correctExplanation: document.getElementById('correct-explanation'),
  btnCorrectContinue: document.getElementById('btn-correct-continue'),

  // 收服與徽章畫面
  captureTitle: document.getElementById('capture-title'),
  captureTargetSprite: document.getElementById('capture-target-sprite'),
  captureBallWrap: document.getElementById('capture-ball-wrap'),
  captureStars: document.getElementById('capture-stars'),
  captureMessage: document.getElementById('capture-message'),
  btnThrowBall: document.getElementById('btn-throw-ball'),
  badgeAwardPanel: document.getElementById('badge-award-panel'),
  awardBadgeSprite: document.getElementById('award-badge-sprite'),
  awardBadgeName: document.getElementById('award-badge-name'),
  awardAccuracySummary: document.getElementById('award-accuracy-summary'),
  btnCapturePokedex: document.getElementById('btn-capture-pokedex'),
  btnCaptureHome: document.getElementById('btn-capture-home'),

  // 圖鑑畫面
  pokedexStatusPill: document.getElementById('pokedex-status-pill'),
  pokedexUnlocked: document.getElementById('pokedex-unlocked'),
  dexStageNo: document.getElementById('dex-stage-no'),
  dexNoteTitle: document.getElementById('dex-note-title'),
  dexNoteLead: document.getElementById('dex-note-lead'),
  dexNoteList: document.getElementById('dex-note-list'),
  dexSolutionLinks: document.getElementById('dex-solution-links'),
  dexNoteFlash: document.getElementById('dex-note-flash'),
  dexErrorLead: document.getElementById('dex-error-lead'),
  dexErrorList: document.getElementById('dex-error-list'),
  btnRedoWrongs: document.getElementById('btn-redo-wrongs'),

  // 敗北畫面
  mistakeList: document.getElementById('mistake-list'),
  defeatSub: document.getElementById('defeat-sub'),
  btnRetryGym: document.getElementById('btn-retry-gym'),
  btnDefeatNotes: document.getElementById('btn-defeat-notes'),
  btnDefeatHome: document.getElementById('btn-defeat-home'),

  // 答錯解析彈窗
  modalExplanation: document.getElementById('modal-explanation'),
  modalHpLoss: document.getElementById('modal-hp-loss'),
  modalCounterText: document.getElementById('modal-counter-text'),
  modalUserAnswer: document.getElementById('modal-user-answer'),
  modalCorrectAnswer: document.getElementById('modal-correct-answer'),
  modalExplanationText: document.getElementById('modal-explanation-text'),
  btnModalContinue: document.getElementById('btn-modal-continue')
};

// ==================== 文字安全格式化（支援【關鍵字】高亮） ====================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatPlain(chunk) {
  return escapeHtml(chunk)
    .replace(/\n/g, '<br>')
    .replace(/【([^】]+)】/g, '<span class="hl-key">$1</span>');
}

function formatRichText(str) {
  if (!str) return '';
  const raw = String(str);
  const parts = [];
  const re = /\$\$([\s\S]+?)\$\$|\$((?:\\.|[^$])+)\$/g;
  let last = 0;
  let match;
  while ((match = re.exec(raw))) {
    parts.push(formatPlain(raw.slice(last, match.index)));
    const tex = (match[1] != null ? match[1] : match[2])
      .replace(/>/g, '>')
      .replace(/</g, '<')
      .replace(/&/g, '&');
    const display = match[1] != null;
    if (typeof katex !== 'undefined') {
      try {
        parts.push(katex.renderToString(tex, { displayMode: display, throwOnError: false }));
      } catch (e) {
        parts.push(escapeHtml(match[0]));
      }
    } else {
      parts.push(escapeHtml(match[0]));
    }
    last = match.index + match[0].length;
  }
  parts.push(formatPlain(raw.slice(last)));
  return parts.join('');
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ==================== 題庫標準化（兼容新舊 JSON 格式） ====================
function normalizeGymData(raw) {
  const gymId = raw.gymId || raw.id || 'quanxue';
  const elementType = raw.elementType || raw.element || '儒家系';
  const badgeName = raw.badgeName || raw.badge?.name || '數學徽章';
  const badgeId = raw.badge?.id || `badge-${gymId}`;

  const allQuestions = Array.isArray(raw.questions) ? raw.questions : [];
  const stages = (raw.stages || []).map((st) => {
    const stageNum = st.stage;
    const formLabel = st.formLabel || '';
    const chapter = st.chapter || `第 ${stageNum} 道館`;
    const gymLabel = formLabel ? `${formLabel} ${chapter}` : chapter;
    const visual = STAGE_VISUAL_META[stageNum] || STAGE_VISUAL_META[3];
    const stageQs = Array.isArray(st.questions)
      ? st.questions
      : allQuestions.filter((q) => q.stage === stageNum);

    const normalizedQs = stageQs.map((q) => {
      const optsArray = Array.isArray(q.options)
        ? q.options
        : OPTION_LABELS.map((key) => q.options?.[key] ?? '');
      const letter = String(q.answer || '').trim().toUpperCase();
      const answerIndex =
        typeof q.answerIndex === 'number'
          ? q.answerIndex
          : OPTION_LABELS.includes(letter)
            ? OPTION_LABELS.indexOf(letter)
            : null;

      return {
        id: q.id,
        stage: stageNum,
        section: q.section || st.category || '',
        tag: q.tag || `${gymLabel}・${q.section || st.category || ''}`,
        question: q.question,
        figure: q.figure || '',
        options: optsArray,
        answerIndex,
        explanation: q.explanation || ''
      };
    });

    return {
      stage: stageNum,
      id: st.id || `gym-${stageNum}`,
      form: st.form || 'all',
      formLabel,
      chapter,
      label: gymLabel,
      description: st.description || '',
      isBoss: Boolean(st.isBoss ?? visual.isBoss),
      enemy: {
        name: st.enemy?.name || st.enemyName || `第 ${stageNum} 關算靈`,
        level: st.enemy?.level || st.level || stageNum,
        element: (st.sections && st.sections[0]) || st.enemy?.element || elementType,
        spriteId: st.spriteId || st.enemy?.spriteId || `gym${stageNum}`,
        attackName: st.enemy?.attackName || visual.attackName
      },
      topic: st.topic || (st.sections && st.sections[0]) || st.description || `第 ${stageNum} 道館`,
      questions: normalizedQs
    };
  });

  const totalQuestions = stages.reduce((sum, s) => sum + s.questions.length, 0);

  const forms = Array.isArray(raw.forms) && raw.forms.length
    ? raw.forms
    : [{ key: 'all', label: '全部課題', note: '' }];
  const levels = Array.isArray(raw.levels) && raw.levels.length
    ? raw.levels
    : [{ id: DEFAULT_LEVEL, name: '全部', label: '全部課題', forms: forms.map((f) => f.key) }];

  return {
    id: gymId,
    forms,
    levels,
    totalGyms: raw.totalGyms || stages.length,
    title: raw.title || '《數學核心》（節錄）',
    author: raw.author || '荀子',
    source: raw.source || 'HKDSE Mathematics',
    element: elementType,
    badge: {
      id: badgeId,
      name: badgeName
    },
    spiritName: raw.spiritFamily?.name || '算靈',
    totalQuestions,
    stages,
    pokedex: raw.pokedex || {}
  };
}

// 依模式組裝本場對戰題目（快速精選戰自動排除獨立出現的「承上題」以免語境斷裂）
function buildBattleStages(mode, stageNum) {
  const st = gymData.stages.find((item) => item.stage === Number(stageNum));
  if (!st) return [];
  let picked;
  if (mode === 'all') {
    picked = [...st.questions];
  } else {
    const standalone = st.questions.filter((q) => !String(q.question).startsWith('承上題'));
    const pool = standalone.length ? standalone : st.questions;
    picked = shuffleArray(pool).slice(0, Math.min(QUICK_MODE_PER_STAGE, pool.length));
  }
  return [{ ...st, questions: picked }];
}

// ==================== 本地存檔工具 ====================
function defaultProgress() {
  return {
    badges: [],
    bestAccuracy: null,
    unlockedDex: [],
    wrongs: []
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      bestAccuracy: typeof parsed.bestAccuracy === 'number' ? parsed.bestAccuracy : null,
      unlockedDex: Array.isArray(parsed.unlockedDex) ? parsed.unlockedDex : [],
      wrongs: Array.isArray(parsed.wrongs) ? parsed.wrongs.map(Number).filter(Number.isFinite) : []
    };
  } catch {
    return defaultProgress();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

// ==================== 級別（Level）與課題範圍 ====================
function loadLevel() {
  try {
    const n = Number(localStorage.getItem(LEVEL_STORAGE_KEY));
    return Number.isInteger(n) && n > 0 ? n : DEFAULT_LEVEL;
  } catch {
    return DEFAULT_LEVEL;
  }
}

function saveLevel() {
  try {
    localStorage.setItem(LEVEL_STORAGE_KEY, String(selectedLevel));
  } catch {
    // ignore storage errors
  }
}

function currentLevel() {
  if (!gymData) return null;
  return gymData.levels.find((lv) => lv.id === selectedLevel) || gymData.levels[gymData.levels.length - 1];
}

// 目前級別可見的道館，按年級、章次排列。
function levelStages() {
  const level = currentLevel();
  if (!level) return [];
  return gymData.stages.filter((st) => level.forms.includes(st.form));
}

function badgeIdOf(st) {
  return `ch-${st.id}`;
}

function hasBadge(st) {
  return progress.badges.includes(badgeIdOf(st));
}

// ==================== 畫面切換與頂部列 ====================
const SCREEN_LABELS = {
  home: '道館主頁',
  battle: '《數學核心》道館對戰',
  capture: '收服算靈',
  pokedex: '課題筆記',
  defeat: '挑戰結果'
};

function showScreen(name) {
  stopTypewriter();
  closeFigureReader();
  Object.entries(el.screens).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });
  el.topScreenLabel.textContent = SCREEN_LABELS[name] || '中文小精寶';
  el.btnBackHome.classList.toggle('hidden', name === 'home');

  if (name === 'home') {
    renderHome();
  } else if (name === 'pokedex') {
    renderPokedex();
  }
}

function syncMuteButton() {
  if (!el.btnMute) return;
  const muted = audio.isMuted();
  el.btnMute.setAttribute('aria-pressed', String(muted));
  if (el.muteIcon) el.muteIcon.textContent = muted ? '🔇' : '🔊';
  if (el.muteText) el.muteText.textContent = muted ? '已靜音' : '音效開';
}

function syncModeButtons() {
  const isQuick = selectedMode === 'quick';
  if (el.modeQuick) {
    el.modeQuick.classList.toggle('active', isQuick);
    el.modeQuick.setAttribute('aria-checked', String(isQuick));
  }
  if (el.modeAll) {
    el.modeAll.classList.toggle('active', !isQuick);
    el.modeAll.setAttribute('aria-checked', String(!isQuick));
  }
}

// ==================== 畫面 A：主頁渲染 ====================
function syncLevelButtons() {
  const wrap = document.getElementById('level-options');
  if (!wrap || !gymData) return;
  const active = currentLevel();
  wrap.innerHTML = gymData.levels.map((lv) => {
    const on = active && lv.id === active.id;
    const count = gymData.stages.filter((st) => lv.forms.includes(st.form)).length;
    return `<button class="mode-pill level-pill${on ? ' active' : ''}" type="button" role="radio" data-level="${lv.id}" aria-checked="${on}">
      <strong>${escapeHtml(lv.name)}</strong>
      <span>${escapeHtml(lv.label)}</span>
      <em>${count} 個課題</em>
    </button>`;
  }).join('');
}

// 主頁頂部只放 12 隻算靈，從目前級別有題目的道館中平均抽出。
function rosterStages(stages) {
  const playable = stages.filter((st) => st.questions.length);
  if (playable.length <= ROSTER_SIZE) return playable;
  const picked = [];
  for (let i = 0; i < ROSTER_SIZE; i++) {
    picked.push(playable[Math.floor((i * playable.length) / ROSTER_SIZE)]);
  }
  return picked;
}

function renderHome() {
  const stages = levelStages();
  const level = currentLevel();
  el.homePlayerSprite.innerHTML = getPlayerSprite();
  const roster = document.getElementById('home-roster');
  if (roster) {
    roster.innerHTML = rosterStages(stages).map((st) =>
      `<button class="roster-mon" type="button" data-stage="${st.stage}" aria-label="${escapeHtml(`${st.label} ${st.topic}`)}" title="${escapeHtml(`${st.label} ${st.topic}`)}">${getEnemySprite(st.enemy.spriteId, st.enemy.name)}</button>`
    ).join('');
  }
  el.homeBadgeIcon.innerHTML = getBadgeSprite();

  const owned = stages.filter((st) => hasBadge(st)).length;
  el.homeBadgeCount.textContent = `${owned} / ${stages.length}`;
  el.homeBestAccuracy.textContent =
    progress.bestAccuracy !== null ? `${progress.bestAccuracy}%` : '--%';

  if (el.homeBankInfo) {
    const total = stages.reduce((sum, st) => sum + st.questions.length, 0);
    el.homeBankInfo.textContent = `${level ? level.name : ''}：${stages.length} 個課題，共 ${total} 題`;
  }
  if (el.modeQuick) el.modeQuick.textContent = '⚡ 精選 5 題';
  if (el.modeAll) el.modeAll.textContent = '📚 本館全部題目';
  syncModeButtons();
  syncLevelButtons();
  renderGymList();

  // 還原重置按鈕文字
  clearTimeout(resetConfirmTimer);
  resetConfirmTimer = null;
  el.btnResetProgress.dataset.armed = 'false';
  el.btnResetProgress.textContent = '↺ 重置進度';
}

// ==================== 畫面 B：回合制戰鬥 ====================
function gymCardHtml(st) {
  const owned = hasBadge(st);
  const count = st.questions.length;
  const meta = count ? `${escapeHtml(st.enemy.name)}・${count} 題` : '暫未有歷屆題目';
  return `<button class="gym-card${owned ? ' owned' : ''}${count ? '' : ' is-empty'}" type="button" data-stage="${st.stage}" ${count ? '' : 'disabled'}>
      <span class="gym-sprite">${getEnemySprite(st.enemy.spriteId, st.enemy.name)}</span>
      <span class="gym-copy">
        <span class="gym-no">${escapeHtml(st.chapter)}${owned ? '・已過關' : ''}</span>
        <strong class="gym-topic">${escapeHtml(st.topic)}</strong>
        <span class="gym-meta">${meta}</span>
      </span>
    </button>`;
}

// 道館按年級分組：中一至中六。
function renderGymList() {
  const list = document.getElementById('gym-list');
  if (!list || !gymData) return;
  const stages = levelStages();
  list.innerHTML = gymData.forms.map((form) => {
    const group = stages.filter((st) => st.form === form.key);
    if (!group.length) return '';
    const owned = group.filter((st) => hasBadge(st)).length;
    return `<section class="gym-group" aria-label="${escapeHtml(form.label)}">
      <header class="gym-group-head">
        <h2 class="gym-group-title">${escapeHtml(form.label)}</h2>
        ${form.note ? `<span class="gym-group-note">${escapeHtml(form.note)}</span>` : ''}
        <span class="gym-group-count pixel-num">${owned} / ${group.length}</span>
      </header>
      <div class="gym-grid">${group.map(gymCardHtml).join('')}</div>
    </section>`;
  }).join('');
}

function wrongIdSet() {
  return new Set((progress.wrongs || []).map(Number));
}

function rememberWrong(id) {
  const n = Number(id);
  if (!Number.isFinite(n)) return;
  if (!Array.isArray(progress.wrongs)) progress.wrongs = [];
  if (progress.wrongs.some((item) => Number(item) === n)) return;
  progress.wrongs.push(n);
  saveProgress();
}

function forgetWrong(id) {
  const n = Number(id);
  if (!Array.isArray(progress.wrongs)) return;
  const next = progress.wrongs.filter((item) => Number(item) !== n);
  if (next.length === progress.wrongs.length) return;
  progress.wrongs = next;
  saveProgress();
}

function stageWrongQuestions(stageNum) {
  const st = gymData && gymData.stages.find((item) => item.stage === Number(stageNum));
  if (!st) return [];
  const ids = wrongIdSet();
  return st.questions.filter((q) => ids.has(Number(q.id)));
}

function paperRef(q) {
  const match = String(q.explanation || '').match(/(20\d\d).*?第\s*(\d+)\s*題/);
  if (!match) return null;
  return { year: match[1], num: Number(match[2]) };
}

function beginBattle(stageNum, questions, mode) {
  const stage = Number(stageNum);
  const st = gymData && gymData.stages.find((item) => item.stage === stage);
  if (!st || !questions.length) return;
  audio.playClick();
  battle.gymStage = stage;
  battle.mode = mode;
  battle.potions = mode === 'all' ? 3 : 0;
  battle.runStages = [{ ...st, questions }];
  battle.stageIndex = 0;
  battle.questionIndexInStage = 0;
  battle.globalQuestionIndex = 0;
  battle.totalQuestions = questions.length;
  battle.playerHp = 100;
  battle.maxPlayerHp = 100;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;
  battle.combo = 0;
  battle.correctCount = 0;
  battle.answeredCount = 0;
  battle.mistakes = [];
  battle.locked = false;

  el.playerSpriteBox.innerHTML = getPlayerSprite();
  el.modalExplanation.classList.add('hidden');
  showScreen('battle');
  loadStageEnemy();
  renderCurrentQuestion();
}

function startGymBattle(stageNum) {
  const built = buildBattleStages(selectedMode, stageNum);
  if (!built.length) return;
  beginBattle(stageNum, built[0].questions, selectedMode);
}

function startWrongRedo(stageNum) {
  beginBattle(stageNum, stageWrongQuestions(stageNum), 'redo');
}

function getCurrentStage() {
  return battle.runStages[battle.stageIndex];
}

function getCurrentQuestion() {
  const stage = getCurrentStage();
  return stage.questions[battle.questionIndexInStage];
}

function loadStageEnemy() {
  const stage = getCurrentStage();
  const enemy = stage.enemy;
  battle.enemyHp = 100;
  battle.stageCorrectCount = 0;

  el.enemyName.textContent = enemy.name;
  el.enemyLevel.textContent = `LV.${enemy.level}`;
  el.enemyElement.textContent = enemy.element;
  el.stageIndicator.textContent = battle.mode === 'redo'
    ? `錯題訂正・${stage.label}`
    : stage.label;

  el.enemySpriteBox.innerHTML = getEnemySprite(enemy.spriteId, enemy.name);
  el.enemySpriteBox.classList.toggle('boss-size', Boolean(stage.isBoss));
  el.enemySpriteBox.classList.add('enemy-idle');

  updateHpBar(el.enemyHpBar, battle.enemyHp);
  updatePlayerStatusUI();
}

function updateHpBar(barEl, percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  barEl.style.width = `${clamped}%`;
  barEl.parentElement.setAttribute('aria-valuenow', String(clamped));
  barEl.classList.remove('hp-high', 'hp-mid', 'hp-low');
  if (clamped > 50) {
    barEl.classList.add('hp-high');
  } else if (clamped > 25) {
    barEl.classList.add('hp-mid');
  } else {
    barEl.classList.add('hp-low');
  }
}

function updatePlayerStatusUI() {
  updateHpBar(el.playerHpBar, (battle.playerHp / battle.maxPlayerHp) * 100);
  el.playerHpText.textContent = `${battle.playerHp} / ${battle.maxPlayerHp}`;
  el.comboBadge.textContent = `COMBO ${battle.combo}`;
  el.questionProgress.textContent = `題目 ${Math.min(battle.globalQuestionIndex + 1, battle.totalQuestions)} / ${battle.totalQuestions}`;

  // 全題庫特訓模式顯示「數學傷藥」補血按鈕
  const showHealBar = battle.mode === 'all';
  el.healActionRow.classList.toggle('hidden', !showHealBar);
  if (showHealBar) {
    el.potionCount.textContent = `x${battle.potions}`;
    el.btnUsePotion.disabled =
      battle.potions <= 0 || battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp;
  }
}

function healPlayer(amount) {
  const before = battle.playerHp;
  battle.playerHp = Math.min(battle.maxPlayerHp, battle.playerHp + amount);
  const gained = battle.playerHp - before;
  if (gained > 0) {
    audio.playHeal();
    triggerTempClass(el.playerSpriteBox, 'anim-player-heal', 580);
    updatePlayerStatusUI();
  }
  return gained;
}

function handleUsePotion() {
  if (battle.mode !== 'all' || battle.potions <= 0) return;
  if (battle.playerHp <= 0 || battle.playerHp >= battle.maxPlayerHp) return;
  battle.potions--;
  healPlayer(50);
}

function renderCurrentQuestion() {
  const q = getCurrentQuestion();
  battle.locked = false;

  el.questionTag.textContent = q.tag;
  el.correctFeedbackPanel.classList.add('hidden');
  el.optionsGrid.classList.remove('hidden');

  q.options.forEach((optText, idx) => {
    const btn = el.optionBtns[idx];
    btn.disabled = false;
    btn.classList.remove('is-correct', 'is-wrong');
    btn.querySelector('.move-text').innerHTML = formatRichText(optText);
  });

  updatePlayerStatusUI();
  startTypewriter(q.question);
  showQuestionFigure(q);
}

// 打字機逐字顯示效果（點擊對話框即時顯示全文與高亮）
function startTypewriter(text) {
  stopTypewriter();
  typewriterFullText = text;
  el.dialogText.textContent = '';
  if (text.includes('$') || text.includes('\\')) {
    finishTypewriter();
    return;
  }
  el.typewriterHint.textContent = '點擊對話框即時顯示全文';

  let idx = 0;
  typewriterTimer = setInterval(() => {
    idx += 2;
    el.dialogText.textContent = typewriterFullText.slice(0, idx);
    if (idx >= typewriterFullText.length) {
      finishTypewriter();
    }
  }, 24);
}

function finishTypewriter() {
  stopTypewriter();
  if (typewriterFullText) {
    el.dialogText.innerHTML = formatRichText(typewriterFullText);
  }
  el.typewriterHint.textContent = '請選擇下方招式作答';
}

function closeFigureReader() {
  if (el.figureReader) el.figureReader.classList.add('hidden');
  document.body.classList.remove('figure-open');
}

let figureScale = 1;
let figurePan = { x: 0, y: 0 };
let figureDrag = null;
let figurePinch = null;
const figurePointers = new Map();
let figureTap = null;

function applyFigureTransform() {
  const target = el.figureReaderStage && el.figureReaderStage.querySelector('.figure-zoom-target');
  if (!target) return;
  target.style.transform = `translate(${figurePan.x}px, ${figurePan.y}px) scale(${figureScale})`;
}

function fitFigure() {
  const stage = el.figureReaderStage;
  const svg = stage && stage.querySelector('svg');
  if (!svg) return;
  const box = svg.viewBox && svg.viewBox.baseVal;
  const aspect = box && box.width && box.height ? box.width / box.height : 1.5;
  const availW = Math.max(48, stage.clientWidth - 12);
  const availH = Math.max(48, stage.clientHeight - 12);
  let width = availW;
  let height = width / aspect;
  if (height > availH) {
    height = availH;
    width = height * aspect;
  }
  svg.style.width = `${width}px`;
  svg.style.height = `${height}px`;
  svg.style.maxWidth = 'none';
  figureScale = 1;
  figurePan = { x: 0, y: 0 };
  applyFigureTransform();
}

function readFigure() {
  const svg = el.questionFigure && el.questionFigure.querySelector('svg');
  if (!svg || !el.figureReaderStage) return;
  audio.playClick();
  const holder = document.createElement('div');
  holder.className = 'figure-zoom-target';
  holder.appendChild(svg.cloneNode(true));
  el.figureReaderStage.innerHTML = '';
  el.figureReaderStage.appendChild(holder);
  el.figureReader.classList.remove('hidden');
  document.body.classList.add('figure-open');
  requestAnimationFrame(fitFigure);
}

function zoomFigure(next) {
  figureScale = Math.min(4, Math.max(0.7, next));
  applyFigureTransform();
}

async function showQuestionFigure(q) {
  closeFigureReader();
  if (!el.questionFigureWrap || !el.questionFigure) return;
  el.questionFigure.innerHTML = '';
  el.questionFigureWrap.classList.add('hidden');
  if (el.btnReadFigure) el.btnReadFigure.classList.add('hidden');
  if (!q.figure) return;
  try {
    const res = await fetch(q.figure);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const svg = await res.text();
    if (!svg.includes('<svg')) throw new Error('not svg');
    el.questionFigure.innerHTML = svg;
    el.questionFigureWrap.classList.remove('hidden');
    if (el.btnReadFigure) el.btnReadFigure.classList.remove('hidden');
  } catch (err) {
    console.error('讀圖失敗：', err);
  }
}

function stopTypewriter() {
  if (typewriterTimer) {
    clearInterval(typewriterTimer);
    typewriterTimer = null;
  }
}

function triggerTempClass(node, className, durationMs = 460) {
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
  setTimeout(() => node.classList.remove(className), durationMs);
}

function handleOptionSelect(selectedIndex) {
  if (battle.locked) return;
  battle.locked = true;
  finishTypewriter();

  const stage = getCurrentStage();
  const q = getCurrentQuestion();
  const isCorrect = q.answerIndex != null && selectedIndex === q.answerIndex;
  battle.answeredCount++;

  el.optionBtns.forEach((btn) => {
    btn.disabled = true;
  });

  if (q.answerIndex == null) {
    el.correctComboNote.textContent = '此題未附官方答案，不計分、不扣血。';
    el.correctExplanation.innerHTML = formatRichText(q.explanation || '');
    el.optionsGrid.classList.add('hidden');
    el.correctFeedbackPanel.classList.remove('hidden');
    battle.answeredCount--;
    return;
  }

  if (isCorrect) {
    battle.correctCount++;
    battle.stageCorrectCount++;
    battle.combo++;
    forgetWrong(q.id);
    el.optionBtns[selectedIndex].classList.add('is-correct');

    const totalStageQs = stage.questions.length;
    const remaining = Math.max(0, totalStageQs - battle.stageCorrectCount);
    battle.enemyHp = Math.round((remaining / totalStageQs) * 100);

    audio.playAttack();
    audio.playHit();
    triggerTempClass(el.playerSpriteBox, 'anim-player-attack', 340);
    triggerTempClass(el.attackFlash, 'active', 380);
    triggerTempClass(el.enemySpriteBox, 'anim-enemy-hit', 460);

    updateHpBar(el.enemyHpBar, battle.enemyHp);
    updatePlayerStatusUI();

    // 全題庫特訓模式：每連續答對 3 題自動回血 +25 HP
    let comboHealGained = 0;
    if (battle.mode === 'all' && battle.combo > 0 && battle.combo % 3 === 0) {
      comboHealGained = healPlayer(25);
    }

    if (comboHealGained > 0) {
      el.correctComboNote.textContent = `COMBO x${battle.combo}・💚回血 +${comboHealGained} HP!`;
    } else {
      el.correctComboNote.textContent = battle.combo >= 2 ? `COMBO x${battle.combo}!` : '命中弱點！';
    }
    el.correctExplanation.innerHTML = formatRichText(q.explanation || '');
    el.optionsGrid.classList.add('hidden');
    el.correctFeedbackPanel.classList.remove('hidden');
  } else {
    battle.combo = 0;
    const redo = battle.mode === 'redo';
    if (!redo) battle.playerHp = Math.max(0, battle.playerHp - 25);
    el.optionBtns[selectedIndex].classList.add('is-wrong');
    el.optionBtns[q.answerIndex].classList.add('is-correct');

    battle.mistakes.push({
      tag: q.tag,
      question: q.question,
      userAnswer: `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`,
      correctAnswer: `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`,
      explanation: q.explanation
    });
    rememberWrong(q.id);

    audio.playWrong();
    if (!redo && battle.playerHp > 0 && battle.playerHp <= 25) {
      audio.playLowHpAlert();
    }
    triggerTempClass(el.battleArena, 'anim-screen-shake', 420);
    updatePlayerStatusUI();

    el.modalCounterText.textContent = redo
      ? '這題還未訂正，會留在錯題本。看完解析再做下一題。'
      : `${stage.enemy.name}使出「${stage.enemy.attackName}」反擊！訓練家失去 25 HP。`;
    if (el.modalHpLoss) el.modalHpLoss.textContent = redo ? '仍在錯題本' : '-25 HP';
    el.modalUserAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[selectedIndex]}. ${q.options[selectedIndex]}`
    );
    el.modalCorrectAnswer.innerHTML = formatRichText(
      `${OPTION_LABELS[q.answerIndex]}. ${q.options[q.answerIndex]}`
    );
    el.modalExplanationText.innerHTML = formatRichText(q.explanation || '');
    el.modalExplanation.classList.remove('hidden');
  }
}

function advanceBattle() {
  audio.playClick();

  if (battle.playerHp <= 0) {
    enterDefeatScreen();
    return;
  }

  const stage = getCurrentStage();
  battle.questionIndexInStage++;
  battle.globalQuestionIndex++;

  if (battle.questionIndexInStage < stage.questions.length) {
    renderCurrentQuestion();
    return;
  }

  battle.stageIndex++;
  battle.questionIndexInStage = 0;

  if (battle.stageIndex < battle.runStages.length) {
    audio.playStageClear();
    if (battle.mode === 'all' && battle.playerHp < battle.maxPlayerHp) {
      healPlayer(25);
    }
    loadStageEnemy();
    renderCurrentQuestion();
  } else if (battle.mode === 'redo') {
    finishRedo();
  } else {
    enterCaptureScreen();
  }
}

function finishRedo() {
  const left = stageWrongQuestions(battle.gymStage).length;
  notesStage = battle.gymStage || notesStage;
  notesFlash = left
    ? `這一輪訂正完。本館還有 ${left} 題未做對，可以再重做。`
    : '本館錯題已全部訂正。';
  showScreen('pokedex');
}

// ==================== 畫面 C：收服算靈與頒發徽章 ====================
function enterCaptureScreen() {
  audio.playStageClear();
  const accuracy = Math.round((battle.correctCount / battle.totalQuestions) * 100);
  if (progress.bestAccuracy === null || accuracy > progress.bestAccuracy) {
    progress.bestAccuracy = accuracy;
    saveProgress();
  }

  const stage = battle.runStages[0];
  el.captureTitle.textContent = `擊敗${stage.label}「${stage.enemy.name}」！`;
  el.captureTargetSprite.innerHTML = getEnemySprite(stage.enemy.spriteId, stage.enemy.name);
  el.captureTargetSprite.classList.remove('absorbed');
  el.captureBallWrap.innerHTML = getSpiritBallSprite();
  el.captureBallWrap.className = 'capture-ball-wrap hidden';
  el.captureStars.classList.add('hidden');
  el.captureMessage.textContent =
    `「${stage.enemy.name}」已被削弱。投擲算靈球，領取「${stage.topic}」徽章。`;

  el.btnThrowBall.disabled = false;
  el.btnThrowBall.classList.remove('hidden');
  el.badgeAwardPanel.classList.add('hidden');

  el.awardBadgeSprite.innerHTML = getBadgeSprite();
  el.awardBadgeName.textContent = `${stage.topic}徽章`;
  el.awardAccuracySummary.textContent = `本次答對 ${battle.correctCount} / ${battle.totalQuestions} 題（答對率 ${accuracy}%）`;

  showScreen('capture');
}

function handleThrowSpiritBall() {
  el.btnThrowBall.disabled = true;
  el.btnThrowBall.classList.add('hidden');
  el.captureMessage.textContent = '投擲算靈球！搖晃中……';

  el.captureTargetSprite.classList.add('absorbed');
  el.captureBallWrap.classList.remove('hidden');
  el.captureBallWrap.classList.add('shaking');

  audio.playBallShake(0.05);
  audio.playBallShake(0.6);
  audio.playBallShake(1.15);

  setTimeout(() => {
    el.captureBallWrap.classList.remove('shaking');
    el.captureBallWrap.classList.add('caught');
    el.captureStars.classList.remove('hidden');
    const stage = battle.runStages[0];
    el.captureMessage.textContent = `太好了！成功收服「${stage.enemy.name}」，解鎖「${stage.topic}」徽章！`;

    const badgeId = badgeIdOf(stage);
    if (!progress.badges.includes(badgeId)) {
      progress.badges.push(badgeId);
    }
    if (!progress.unlockedDex.includes(gymData.id)) {
      progress.unlockedDex.push(gymData.id);
    }
    saveProgress();

    audio.playVictoryFanfare();
    el.badgeAwardPanel.classList.remove('hidden');
  }, 1700);
}

// ==================== 畫面 D：課題筆記 ====================
function renderDexRoster() {
  const lineup = document.getElementById('dex-lineup');
  if (!gymData || !lineup) return;
  const stages = levelStages();
  lineup.innerHTML = gymData.forms.map((form) => {
    const group = stages.filter((st) => st.form === form.key);
    if (!group.length) return '';
    const cards = group.map((st) => {
      const owned = hasBadge(st);
      const selected = st.stage === notesStage;
      const wrongCount = stageWrongQuestions(st.stage).length;
      return `<button class="dex-mon${owned ? '' : ' is-locked'}${selected ? ' is-selected' : ''}" type="button" data-stage="${st.stage}" aria-pressed="${selected}">
      ${getEnemySprite(st.enemy.spriteId, st.enemy.name)}
      <span>${escapeHtml(st.chapter)}</span>
      <strong>${escapeHtml(st.topic)}</strong>
      ${wrongCount ? `<em class="dex-wrong-count">${wrongCount} 錯</em>` : ''}
    </button>`;
    }).join('');
    return `<h4 class="dex-group-title">${escapeHtml(form.label)}</h4><div class="dex-roster">${cards}</div>`;
  }).join('');
}

function renderSectionNotes(st) {
  const notes = SECTION_NOTES[st.id] || [];
  if (el.dexStageNo) el.dexStageNo.textContent = st.label;
  el.dexNoteTitle.textContent = `◆ ${st.label}　${st.topic}`;
  el.dexNoteLead.textContent = `${st.enemy.name}・${st.description || ''}`;
  el.dexNoteList.innerHTML = notes.map((item) => `<li>${formatRichText(item)}</li>`).join('');

  const groups = new Map();
  st.questions.forEach((q) => {
    const ref = paperRef(q);
    if (!ref) return;
    if (!groups.has(ref.year)) groups.set(ref.year, []);
    groups.get(ref.year).push(ref.num);
  });
  const cards = [...groups.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, nums]) => {
      const unique = [...new Set(nums)].sort((a, b) => a - b);
      const href = `https://mathseasy.hk/articles/hkdse-${year}-p2-ans/`;
      const label = unique.map((n) => n).join('、');
      return `<a class="dex-sol" href="${href}" target="_blank" rel="noopener noreferrer">
        <strong>${year} 試卷二題解</strong>
        <span>本館：第 ${escapeHtml(label)} 題</span>
      </a>`;
    });
  el.dexSolutionLinks.innerHTML = cards.join('') || '<p class="dex-paragraph">這館暫時沒有可對上年份的題目。</p>';

  const wrongs = stageWrongQuestions(st.stage);
  el.dexErrorLead.textContent = wrongs.length
    ? `本館有 ${wrongs.length} 題曾經答錯。做對之後會自動從錯題本剔除。`
    : '這館還沒有錯題。挑戰時答錯的題會留在這裡，可以整館重做。';
  el.dexErrorList.innerHTML = wrongs.map((q) => {
    const ref = paperRef(q);
    const label = ref ? `${ref.year} 年第 ${ref.num} 題` : `題目 ${q.id}`;
    return `<li>${escapeHtml(label)}</li>`;
  }).join('');
  el.btnRedoWrongs.disabled = wrongs.length === 0;
  el.btnRedoWrongs.textContent = wrongs.length ? `重做本館錯題（${wrongs.length}）` : '本館未有錯題';

  if (notesFlash) {
    el.dexNoteFlash.textContent = notesFlash;
    el.dexNoteFlash.classList.remove('hidden');
  } else {
    el.dexNoteFlash.textContent = '';
    el.dexNoteFlash.classList.add('hidden');
  }
}

function renderPokedex() {
  if (!gymData) return;
  const visible = levelStages();
  if (!visible.some((st) => st.stage === notesStage)) notesStage = visible[0].stage;
  const st = gymData.stages.find((item) => item.stage === notesStage);
  const owned = hasBadge(st);
  renderDexRoster();
  const picked = document.querySelector('#dex-lineup .dex-mon.is-selected');
  const lineup = document.getElementById('dex-lineup');
  if (picked && lineup) {
    // 只捲動課題清單本身，不要連整頁一起捲。
    lineup.scrollTop = Math.max(0, picked.offsetTop - lineup.offsetTop - 60);
  }

  el.pokedexStatusPill.textContent = owned ? '本館已收服' : '本館未收服';
  el.pokedexStatusPill.style.background = owned ? '#2e7d5b' : '#64748b';
  renderSectionNotes(st);
}

// ==================== 畫面 E：眼前一黑與錯題回顧 ====================
function enterDefeatScreen() {
  audio.playDefeat();

  if (battle.answeredCount > 0) {
    const accuracy = Math.round((battle.correctCount / battle.answeredCount) * 100);
    if (progress.bestAccuracy === null || accuracy > progress.bestAccuracy) {
      progress.bestAccuracy = accuracy;
      saveProgress();
    }
  }

  el.mistakeList.innerHTML = battle.mistakes
    .map(
      (m, idx) => `
      <li class="mistake-item">
        <div class="mistake-q">${idx + 1}. [${escapeHtml(m.tag)}] ${formatRichText(m.question)}</div>
        <div class="mistake-ans">正確答案：${formatRichText(m.correctAnswer)}</div>
        <div class="mistake-exp">解析：${escapeHtml(m.explanation)}</div>
      </li>
    `
    )
    .join('');

  const redo = battle.mode === 'redo';
  if (el.defeatSub) {
    el.defeatSub.textContent = redo
      ? '做對的題已從錯題本剔除。剩下的可以再訂正。'
      : '先溫習以下錯題，熟讀數學概念與運算技巧後再戰道館！';
  }
  if (el.btnRetryGym) {
    el.btnRetryGym.textContent = redo ? '↺ 再做剩下的錯題' : '↺ 重新挑戰道館';
  }

  showScreen('defeat');
}

function listen(node, type, handler) {
  if (node) node.addEventListener(type, handler);
}

// ==================== 事件綁定與初始化 ====================
function bindEvents() {
  listen(el.btnMute, 'click', () => {
    audio.toggleMute();
    syncMuteButton();
  });

  listen(el.btnBackHome, 'click', () => {
    audio.playClick();
    if (el.modalExplanation) el.modalExplanation.classList.add('hidden');
    showScreen('home');
  });

  listen(el.modeQuick, 'click', () => {
    audio.playClick();
    selectedMode = 'quick';
    syncModeButtons();
  });

  listen(el.modeAll, 'click', () => {
    audio.playClick();
    selectedMode = 'all';
    syncModeButtons();
  });

  const levelOptions = document.getElementById('level-options');
  if (levelOptions) {
    levelOptions.addEventListener('click', (event) => {
      const pill = event.target.closest('[data-level]');
      if (!pill) return;
      audio.playClick();
      selectedLevel = Number(pill.dataset.level);
      saveLevel();
      renderHome();
    });
  }

  const gymList = document.getElementById('gym-list');
  const homeRoster = document.getElementById('home-roster');
  const startFromCard = (event) => {
    const card = event.target.closest('[data-stage]');
    if (!card || card.disabled) return;
    startGymBattle(Number(card.dataset.stage));
  };
  if (gymList) gymList.addEventListener('click', startFromCard);
  if (homeRoster) homeRoster.addEventListener('click', startFromCard);
  const lineup = document.getElementById('dex-lineup');
  if (lineup) {
    lineup.addEventListener('click', (event) => {
      const card = event.target.closest('[data-stage]');
      if (!card) return;
      audio.playClick();
      notesStage = Number(card.dataset.stage);
      notesFlash = '';
      renderPokedex();
    });
  }
  listen(el.btnRedoWrongs, 'click', () => startWrongRedo(notesStage));
  listen(el.btnRetryGym, 'click', () => {
    if (battle.mode === 'redo') startWrongRedo(battle.gymStage);
    else startGymBattle(battle.gymStage);
  });

  listen(el.btnOpenPokedex, 'click', () => {
    audio.playClick();
    notesFlash = '';
    showScreen('pokedex');
  });

  listen(el.btnCapturePokedex, 'click', () => {
    audio.playClick();
    if (battle.gymStage) notesStage = battle.gymStage;
    notesFlash = '';
    showScreen('pokedex');
  });

  listen(el.btnCaptureHome, 'click', () => {
    audio.playClick();
    showScreen('home');
  });

  listen(el.btnDefeatNotes, 'click', () => {
    audio.playClick();
    if (battle.gymStage) notesStage = battle.gymStage;
    notesFlash = '';
    showScreen('pokedex');
  });

  listen(el.btnDefeatHome, 'click', () => {
    audio.playClick();
    showScreen('home');
  });

  listen(el.btnResetProgress, 'click', () => {
    audio.playClick();
    if (el.btnResetProgress.dataset.armed !== 'true') {
      el.btnResetProgress.dataset.armed = 'true';
      el.btnResetProgress.textContent = '⚠ 確定重置？再按一次清除';
      clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(() => {
        el.btnResetProgress.dataset.armed = 'false';
        el.btnResetProgress.textContent = '↺ 重置進度';
      }, 3200);
      return;
    }

    progress = defaultProgress();
    saveProgress();
    renderHome();
  });

  listen(el.dialogBox, 'click', () => {
    if (typewriterTimer) {
      finishTypewriter();
    }
  });

  el.optionBtns.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      handleOptionSelect(idx);
    });
  });

  listen(el.btnCorrectContinue, 'click', advanceBattle);

  listen(el.btnModalContinue, 'click', () => {
    el.modalExplanation.classList.add('hidden');
    advanceBattle();
  });

  listen(el.btnReadFigure, 'click', (event) => {
    event.stopPropagation();
    readFigure();
  });
  listen(el.questionFigureWrap, 'click', (event) => {
    event.stopPropagation();
    readFigure();
  });
  listen(el.btnCloseFigure, 'click', () => {
    audio.playClick();
    closeFigureReader();
  });
  listen(el.btnZoomIn, 'click', () => zoomFigure(figureScale + 0.4));
  listen(el.btnZoomOut, 'click', () => zoomFigure(figureScale - 0.4));
  listen(el.btnZoomReset, 'click', fitFigure);
  if (el.figureReaderStage) {
    const stage = el.figureReaderStage;
    stage.addEventListener('pointerdown', (event) => {
      stage.setPointerCapture(event.pointerId);
      figurePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (figurePointers.size === 1) {
        figureDrag = {
          x: event.clientX,
          y: event.clientY,
          px: figurePan.x,
          py: figurePan.y
        };
        figureTap = { x: event.clientX, y: event.clientY, t: Date.now() };
        figurePinch = null;
      } else if (figurePointers.size === 2) {
        figureDrag = null;
        figureTap = null;
        const pts = [...figurePointers.values()];
        figurePinch = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
          scale: figureScale
        };
      }
    });
    stage.addEventListener('pointermove', (event) => {
      if (!figurePointers.has(event.pointerId)) return;
      figurePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (figurePointers.size >= 2 && figurePinch) {
        const pts = [...figurePointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        zoomFigure(figurePinch.scale * (dist / figurePinch.dist));
        return;
      }
      if (!figureDrag) return;
      figurePan.x = figureDrag.px + (event.clientX - figureDrag.x);
      figurePan.y = figureDrag.py + (event.clientY - figureDrag.y);
      applyFigureTransform();
    });
    const endPointer = (event) => {
      const start = figurePointers.get(event.pointerId);
      figurePointers.delete(event.pointerId);
      if (figurePointers.size < 2) figurePinch = null;
      if (figurePointers.size === 0) {
        if (figureTap && start) {
          const moved = Math.hypot(event.clientX - figureTap.x, event.clientY - figureTap.y);
          const now = Date.now();
          if (moved < 12 && now - figureTap.t < 300) {
            if (now - figureLastTap < 320) {
              if (figureScale > 1.25) fitFigure();
              else zoomFigure(2.2);
              figureLastTap = 0;
            } else {
              figureLastTap = now;
            }
          }
        }
        figureDrag = null;
      } else if (figurePointers.size === 1) {
        const left = [...figurePointers.values()][0];
        figureDrag = { x: left.x, y: left.y, px: figurePan.x, py: figurePan.y };
      }
    };
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('wheel', (event) => {
      event.preventDefault();
      zoomFigure(figureScale + (event.deltaY < 0 ? 0.15 : -0.15));
    }, { passive: false });
  }

  listen(el.btnThrowBall, 'click', handleThrowSpiritBall);
  listen(el.btnUsePotion, 'click', handleUsePotion);
  setupInstallPrompt();
}

function setupInstallPrompt() {
  const button = document.getElementById('btn-install');
  const hint = document.getElementById('install-hint');
  if (!button) return;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;

  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    button.classList.remove('hidden');
  });

  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) button.classList.remove('hidden');

  button.addEventListener('click', async () => {
    audio.playClick();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (err) { /* 使用者取消 */ }
      deferredPrompt = null;
      button.classList.add('hidden');
      if (hint) hint.classList.add('hidden');
      return;
    }
    if (!hint) return;
    hint.textContent = '用 Safari 按「分享」，再選「加入主畫面」。';
    hint.classList.remove('hidden');
  });
}

function reloadFreshShell() {
  const url = new URL(location.href);
  if (url.searchParams.get('build') === '3') return false;
  url.searchParams.set('build', '3');
  location.replace(url.href);
  return true;
}

async function init() {
  // 重新抓 DOM。若模組太早執行，頂層抓到的會是 null，靜音鍵 setAttribute 會把整段初始化打斷。
  el.btnBackHome = document.getElementById('btn-back-home');
  el.btnMute = document.getElementById('btn-mute');
  el.muteIcon = document.getElementById('mute-icon');
  el.muteText = document.getElementById('mute-text');
  el.modeQuick = document.getElementById('mode-quick');
  el.modeAll = document.getElementById('mode-all');
  el.btnEnterGym = document.getElementById('btn-enter-gym');
  el.screens.home = document.getElementById('screen-home');
  el.screens.battle = document.getElementById('screen-battle');

  // 舊版頁面沒有靜音鍵，新 app.js 會在 setAttribute 炸掉，按鈕因此沒綁上。
  if (!el.btnMute || !el.screens.battle) {
    if (reloadFreshShell()) return;
  }

  syncMuteButton();
  bindEvents();

  try {
    const res = await fetch('./data/math.json?v=16');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    gymData = normalizeGymData(raw);
    renderHome();
  } catch (err) {
    console.error('載入題庫失敗：', err);
    el.screens.home.innerHTML = `
      <div class="pixel-box">
        <h2>題庫載入失敗</h2>
        <p>無法讀取 <code>data/math.json</code>。請透過本地伺服器開啟本頁（例如 <code>python3 -m http.server</code>）。</p>
      </div>
    `;
  }
}

init();
