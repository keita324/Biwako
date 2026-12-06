/*
 * 席種データ
 * status: "on"（販売中） / "few"（残りわずか） / "off"（受付終了・完売）
 * who:    solo / pair / group / camera / access（絞り込み用）
 * perks:  true = 飲み放題・特典・和菓子などつき
 * 価格はダイナミックプライシング適用前の基準価格（税込）
 */
window.BIWAKO_SEATS = [
  {
    area: "なぎさ公園エリア内自由（西側）",
    name: "ファストパス入場券",
    price: 6000, unit: "1名",
    status: "off", statusText: "電子チケット（受付終了）",
    seller: "ファミマ発券", url: "https://www.funity.jp/tickets/biwakoh/showlist", external: true,
    lead: "場所取りの心配なし。混雑を避けて、入場したい方向け。",
    who: ["solo", "pair", "group"],
    more: { label: "エリア詳細・注意事項を見る", url: "https://ssw.web.docomo.ne.jp/ticket/biwako-fireworks/nagisa/" }
  },
  {
    area: "なぎさ公園エリア内自由（西側）",
    name: "一般エリア入場券",
    price: 5000, unit: "1名", badge: "おすすめ!",
    status: "off", statusText: "電子チケット（受付終了）",
    seller: "ファミマ発券", url: "https://www.funity.jp/tickets/biwakoh/showlist", external: true,
    lead: "家族・グループでワイワイ花火を楽しめます。",
    who: ["solo", "pair", "group"],
    more: { label: "エリア詳細・注意事項を見る", url: "https://ssw.web.docomo.ne.jp/ticket/biwako-fireworks/nagisa/" }
  },
  {
    area: "なぎさ公園エリア内自由（西側）",
    name: "車椅子＆同伴者エリア入場券",
    price: 13200, unit: "車椅子利用者1名＋同伴者1名",
    status: "off", statusText: "電子チケット（受付終了）",
    seller: "ファミマ発券", url: "https://www.funity.jp/tickets/biwakoh/showlist", external: true,
    lead: "専用入場口あり。介助者の方と一緒に、安心して観覧いただけます。",
    notes: ["※車椅子利用者1名＋同伴者1名までご来場可能。"],
    who: ["access", "pair"],
    more: { label: "エリア詳細・注意事項を見る", url: "https://ssw.web.docomo.ne.jp/ticket/biwako-fireworks/nagisa/" }
  },
  {
    area: "なぎさ公園エリア内自由（東側）",
    name: "入場券",
    price: 5000, unit: "1名",
    status: "on",
    seller: "KKday", url: "https://www.kkday.com/product/580095?cid=19263&ud1=officialsite", external: true,
    lead: "",
    notes: [
      "・早めに入場できるファストパス付きプランも販売。",
      "・観覧エリア内は自由席です。当日配布するレジャーシート内でご観覧ください。",
      "・他のお客様の視界を妨げる可能性があるため、椅子やレジャーシート等のお持ち込み並びに場所取りはご遠慮ください。",
      "・KKdayでの販売となります。"
    ],
    who: ["solo", "pair", "group"]
  },
  {
    area: "柳ヶ崎ヨットハーバー", isNew: true,
    name: "普通　枡席",
    price: 40000, unit: "最大6名",
    status: "on",
    seller: "KKday", url: "https://www.kkday.com/product/580096?cid=19263&ud1=officialsite&ud2=standardboxseat", external: true,
    lead: "レジャーシート上で最大6名様まで花火をお楽しみいただけます。",
    notes: [
      "・2026年度新設の新エリアとなります。",
      "・他のお客様の視界を妨げる可能性があるため、椅子のお持ち込みはご遠慮ください。",
      "※KKdayでの販売となります。",
      "※前方4列目までのお席をお楽しみいただけるプレミアム枡席プラン(48,000円)も用意しております。",
      "※枡席は二つのエリアを用意しておりますので画像とは異なる場所になる可能性がございます。",
      "※リセール対象外です。"
    ],
    who: ["group"]
  },
  {
    area: "柳ヶ崎ヨットハーバー", isNew: true,
    name: "イス見切席",
    price: 5000, unit: "1名",
    status: "on",
    seller: "KKday", url: "https://www.kkday.com/product/580096?cid=19263&ud1=officialsite&ud2=chairseat", external: true,
    lead: "椅子に座って花火をお楽しみいただけます。",
    notes: [
      "・2026年度新設の新エリアとなります。",
      "・右方向にマンションがあり一部花火が見えにくい場合があります。予めご了承ください。",
      "※KKdayでの販売となります。",
      "※イス席は駐車場屋上と地上で複数のエリアを用意しておりますので画像とは異なる場所になる可能性がございます。",
      "※リセール対象外です。"
    ],
    who: ["solo", "pair"]
  },
  {
    area: "柳ヶ崎ヨットハーバー", isNew: true,
    name: "テーブル 見切席",
    price: 30000, unit: "最大6名",
    status: "on",
    seller: "KKday", url: "https://www.kkday.com/product/580096?cid=19263&ud1=officialsite&ud2=chairseat", external: true,
    lead: "",
    notes: [
      "・びわ湖大花火大会の新エリア、駐車場の屋上の最前列から花火を観覧することができます。",
      "・右方向にマンションがあり一部花火が見えにくい場合があります。予めご了承ください。",
      "・最大6名様までご利用することが可能です。",
      "※KKdayでの販売となります。",
      "※リセール対象外です。"
    ],
    who: ["group"]
  },
  {
    name: "５名床几席",
    price: 70000, unit: "5名1組",
    status: "few", statusText: "残り1席！",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "小高いゆったりとした芝生スペースに風情のある寛ぎの床几席を設置飲み放題付きシートとなっております。表記の価格は、5名1組の価格となっております。",
    tags: ["飲み放題"], perks: true,
    who: ["group"]
  },
  {
    name: "プレミアＳ席",
    price: 12500, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "琵琶湖岸エリアの最前列をプレミアS席として販売！(エリア限定)",
    tags: ["湖岸最前列"],
    who: ["solo", "pair"]
  },
  {
    name: "プレミアＡ席",
    price: 10500, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "琵琶湖岸エリアの2列目をプレミアA席として販売！(エリア限定)",
    tags: ["湖岸2列目"],
    who: ["solo", "pair"]
  },
  {
    name: "カップル席",
    price: 28000, unit: "ペア1組",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "マリーナ付近湖岸エリアの前3列をペア席として販売！",
    notes: ["※表記の価格は、ペア1組の価格となっております。"],
    who: ["pair"]
  },
  {
    name: "マヂかシート",
    price: 112000, unit: "ペア1組",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "打上位置より最短！びわ湖にせり出した桟橋から\"間近\"で大パノラマの花火を体験ください。",
    notes: ["・ペア席でゆったりご観賞。", "・リクライニングシートでゆったり", "・専用トイレ付", "※表記の価格は、ペア1組の価格となっております。"],
    tags: ["打上位置より最短", "専用トイレ"], perks: true,
    who: ["pair"]
  },
  {
    name: "ラグジュアリーシート",
    price: 115000, unit: "ペア1組",
    status: "on",
    seller: "チケプラ", url: "https://tixplus.jp/feature/biwakohanabi_2026_luxury/", external: true,
    lead: "打上位置が目の前に！「マヂか！シート」後方に近接する好立地エリアで、ラグジュアリーにビールを堪能しながら、大パノラマの花火を体感いただけるペアチケットです。",
    notes: ["・ペア席（2名様分）の料金となります。", "・ビールのご提供がございます。（数量限定・規定量に達し次第終了）", "■販売期間 2026年6月13日(土)10:00～8月6日(木)11:59"],
    tags: ["ビール付"], perks: true,
    who: ["pair"]
  },
  {
    name: "エグゼクティブシート",
    price: 29000, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "リクライニングチェアでゆったり観覧！\nエリア専用トイレ設置・飲み放題付きシートとなっております。",
    tags: ["飲み放題", "専用トイレ"], perks: true,
    who: ["solo", "pair"]
  },
  {
    name: "シガリズムラブラブシート",
    price: 52000, unit: "ペア1組",
    status: "on",
    seller: "滋賀・びわ湖観光情報", url: "https://www.biwako-visitors.jp/shigarhythm-activity/detail/?id=1206310", external: true,
    lead: "一番人気エリアの大津港ターミナルにてペアでゆったりと鑑賞\n飲料（アルコール含む）飲み放題付",
    notes: ["※一般発売より販売", "【リセール対象外】", "※表記の価格は、ペア1組の価格となっております。", "※滋賀・びわ湖観光情報サイト内での販売となります"],
    tags: ["飲み放題"], perks: true,
    who: ["pair"]
  },
  {
    name: "2Fテラス眺望席",
    price: 16000, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "①眺望が良い２階テラス(施設名：アーカス)からスケール大きく花火をご覧いただけるプランです。",
    notes: ["②和菓子は、叶匠寿庵「和菓子」と「お茶」を添え提供いたします。会場でお召し上がりいただけるようセットいたします。お持ち帰りでお土産としてもご利用可能です。(常温保存可能)", "③このエリアの運営はJTBが行います。"],
    tags: ["和菓子・お茶付"], perks: true,
    who: ["solo", "pair"]
  },
  {
    name: "台船正面席",
    price: 13000, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "①台船正面から、花火を大迫力でお楽しみいただけるプランです。",
    notes: ["②和菓子は、叶匠寿庵「和菓子」と「お茶」を添え提供いたします。会場でお召し上がりいただけるようセットいたします。お持ち帰りでお土産としてもご利用可能です。(常温保存可能)", "③エリア専用トイレ設置がございます。", "④このエリアの運営はJTBが行います。"],
    tags: ["和菓子・お茶付", "専用トイレ"], perks: true,
    who: ["solo"]
  },
  {
    name: "台船正面ペア席",
    price: 26000, unit: "ペア1組",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "①台船正面から、花火を大迫力でお楽しみいただけるプランです。",
    notes: ["②和菓子は、叶匠寿庵「和菓子」と「お茶」を添え提供いたします。会場でお召し上がりいただけるようセットいたします。お持ち帰りでお土産としてもご利用可能です。(常温保存可能)", "③エリア専用トイレ設置がございます。", "④このエリアの運営はJTBが行います。", "⑤ペア席の場合、２名並び確約でご案内いたします。"],
    tags: ["和菓子・お茶付", "専用トイレ"], perks: true,
    who: ["pair"]
  },
  {
    name: "ポムポムプリンオリジナル特典つきイス席",
    price: 9100, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "びわ湖大花火大会限定のポムポムプリン特典付きイス席。\n花火を間近で楽しめるG・Hエリアを確約！さらに限定のオリジナル特典もご用意！",
    notes: ["①必ずもらえる「ポムポムプリンフォンタブ」※限定絵柄使用", "②数量限定コラボ食品「彦根でみつけた ポムポムプリンのイイプリン」割引券", "※特典②の割引券・商品は数量限定。割引券配布後も引換時に在庫がない場合もあります。ご了承ください。", "※特典内容は予告なく変更される場合があります。", "※変更によるキャンセル・返金はできません。"],
    tags: ["限定特典"], perks: true,
    who: ["solo", "pair"],
    more: { label: "購入者特典に関して", url: "#purin" }
  },
  {
    name: "湖岸エリア椅子席",
    price: 8500, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "ゆったり椅子に座ってご観覧\n※イス席の中で、より湖畔に近いエリアとなっております。",
    who: ["solo", "pair"]
  },
  {
    name: "イス席",
    price: 7500, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "ゆったり椅子に座ってご観覧。",
    who: ["solo", "pair"]
  },
  {
    name: "６名用桟敷席",
    price: 48000, unit: "枡毎（6名）",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "グループでのご観覧に最適！",
    notes: ["※クッションや座布団をご持参いただくと快適にご観覧いただけます。", "※表記の価格は、枡毎の価格となっております。"],
    who: ["group"]
  },
  {
    name: "２名用桟敷席",
    price: 26000, unit: "枡毎（2名）",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "グループでのご観覧に最適！",
    notes: ["※クッションや座布団をご持参いただくと快適にご観覧いただけます。", "※表記の価格は、枡毎の価格となっております。"],
    who: ["pair"]
  },
  {
    name: "カメラ指定席",
    price: 18000, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "ゆったりしたスペースで、カメラで撮影しながらご観賞。",
    notes: ["※幅・奥行共に約1ｍ。", "※1席1名用指定席となり、複数人での利用不可です。パイプ椅子を1席準備します。", "※隣同士譲り合って、撮影をしてください。", "※カメラやその他機器の盗難や破損等について、実行委員会では責任を負えませんので、管理には十分注意をしてください。"],
    tags: ["三脚OK"],
    who: ["camera", "solo"]
  },
  {
    area: "なぎさ公園エリア内自由（西側）",
    name: "カメラエリア入場券",
    price: 15400, unit: "1名",
    status: "on",
    seller: "dチケット", url: "https://dticket.docomo.ne.jp/event/venue/260806BWHS13",
    lead: "三脚使用OK。花火を“作品”として残したい方向けの人気撮影エリア。",
    tags: ["三脚OK"],
    who: ["camera", "solo"],
    more: { label: "エリア詳細・注意事項を見る", url: "https://ssw.web.docomo.ne.jp/ticket/biwako-fireworks/nagisa/" }
  }
];
