# びわ湖大花火大会 2026 チケットLP

静的サイト（HTML / CSS / JS のみ、ビルド不要）。GitHub Pages でそのまま公開できます。

| ファイル | 内容 |
|---|---|
| `index.html` | LP本体 |
| `guide.html` | ホーム画面への追加方法（オフライン利用ガイド） |
| `js/seats.js` | **席種データ**（価格・販売状況・購入URL）。販売状況は `status` を `on` / `few` / `off` で切替 |
| `js/main.js` | ファーストビューの水鏡（canvas）・席種一覧・絞り込み・購入バー・PWA登録など |
| `img/` | 写真（Wikimedia Commons の CC ライセンス作品。クレジットはフッターの Photo credits）。公式写真の使用許諾がある場合は同じファイル名で差し替え可 |
| `sw.js` | Service Worker（オフライン対応）。**ファイル更新時は `VERSION` を上げる** |

ローカル確認: `python3 -m http.server` → http://localhost:8000

## 写真について

びわ湖大花火大会の公式写真は著作権があり、許諾なしでは使えないため使用していません。代わりに Wikimedia Commons のクリエイティブ・コモンズ作品を使っています。花火の写真は別の大会のものなので「写真はイメージです」と表示しています。トリミングと色調補正を加えています。

- Fireworks Tokyo Hanabi Festival — nakashi / CC BY-SA 2.0
- DSC 6190 / DSC 6196 — PattayaPatrol / CC BY-SA 4.0
- Biwa lake sunset — Raita Futo / CC BY 2.0
