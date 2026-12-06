# びわ湖大花火大会 2026 チケットLP

静的サイト（HTML / CSS / JS のみ、ビルド不要）。GitHub Pages でそのまま公開できます。

| ファイル | 内容 |
|---|---|
| `index.html` | LP本体 |
| `guide.html` | ホーム画面への追加方法（オフライン利用ガイド） |
| `js/seats.js` | **席種データ**（価格・販売状況・購入URL）。販売状況は `status` を `on` / `few` / `off` で切替 |
| `js/fireworks.js` | 背景の花火アニメーション（canvas） |
| `img/` | 花火画像（fireworks.js で描画して書き出したオリジナル） |
| `js/main.js` | 絞り込み・購入バー・PWA登録など |
| `sw.js` | Service Worker（オフライン対応）。**ファイル更新時は `VERSION` を上げる** |

ローカル確認: `python3 -m http.server` → http://localhost:8000
