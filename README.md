# 數學小精寶｜DSE 數學寶可夢：十二道館

這是 [Chimon（中文小精寶｜文言文寶可夢）](https://github.com/dssfgs/Chimon) 的數學版改編。

將原本的文言文道館對戰系統改為 **DSE 數學核心概念** 的回合制對戰遊戲。

## 功能

- 復古像素風 Game Boy 風格介面
- 回合制對戰：答對扣敵方 HP，答錯扣自己 HP
- 三階段進化敵人（指數芽 → 幾何靈 → 統計龍）
- 兩種模式：精選戰（隨機）／全題庫特訓
- 算靈圖鑑（溫習筆記）
- 進度本地儲存（徽章、最高正確率）
- 支援 KaTeX 數學公式渲染

## 題目來源

題庫來自使用者提供的 `exam.tex`（包含多份 DSE Paper 2 MC 及校本試題），精選了指數、因式分解、比例、統計概率等題目。

## 如何運行

```bash
cd Math-Chimon
python3 -m http.server 8000
# 然後在瀏覽器開啟 http://localhost:8000
```

## 檔案結構

- `index.html` — 主頁面
- `app.js` — 遊戲邏輯（已改為讀取 `data/math.json`）
- `style.css` — 像素風格樣式
- `sprites.js` — 內嵌 SVG 像素角色
- `audio.js` — 音效
- `data/math.json` — 數學題庫

## 擴充方式

編輯 `data/math.json`，按照現有格式加入更多題目與道館階段即可。題幹與選項支援 `$...$` LaTeX 公式。

---

改編自 hin0112/Chimon / dssfgs/Chimon，專為香港 DSE 數學老師與學生使用。
