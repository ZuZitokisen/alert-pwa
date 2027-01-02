// Furin: curated access metadata; last reviewed 2027-01-02.
// Match only reviewed location aliases. Never guess from a title or a nearby venue.
// Each stop is [name, line, exit, time, optional route origin or exit]. '-' uses station center.
// Only the chosen provider is persisted. No device location, remote lookup or analytics.
(function(root){
'use strict';
const el=(tag,value='',cls='')=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;};
const venueKey=label=>String(label||'').normalize('NFKC').replace(/\s+/g,'');
const venues=[
    {"names":["有明セントラルタワーホール"],"address":"東京都江東区有明3-7-18","area":"東京都江東区","floor":"有明セントラルタワー 3・4階","url":"https://ariake-hall.jp/access/","stops":[["東京ビッグサイト駅","ゆりかもめ","","徒歩4分"],["国際展示場駅","りんかい線","","徒歩5分"]]},
    {"names":["大手町プレイス ホール＆カンファレンス"],"address":"東京都千代田区大手町2-3-1","area":"東京都千代田区","floor":"イーストタワー 1・2階","url":"https://otemachi-place-hc.jp/access/","stops":[["大手町駅","東京メトロ・都営三田線","A5出口（直結）","徒歩1分","A5出口"],["東京駅","JR各線","丸の内北口","徒歩約7分","丸の内北口"]]},
    {"names":["サンライズビル大阪 ホールA"],"address":"大阪府大阪市中央区備後町2-6-8","area":"大阪府大阪市中央区","floor":"サンライズビル大阪","url":"https://www.sunrise-bldg.jp/osaka/access/","stops":[["本町駅","御堂筋線・中央線・四つ橋線","1・3番出口","徒歩4分","3番出口"],["堺筋本町駅","堺筋線・中央線","17番出口","徒歩4分","17番出口"]]},
    {"names":["東京ドリームパーク 6階屋上 DREAM TERRACE"],"address":"東京都江東区有明3-3-8","area":"東京都江東区","floor":"東京ドリームパーク 6階","url":"https://tdp.tv-asahi.co.jp/organizer/dreamterrace/","stops":[["東京ビッグサイト駅","ゆりかもめ","","徒歩約5分"],["国際展示場駅","りんかい線","","徒歩約9分"]]},
    {"names":["エミテラス所沢"],"address":"埼玉県所沢市東住吉10-1","area":"埼玉県所沢市","floor":"","url":"https://et-ge-tokorozawa.com/emiterrace/access/","stops":[["所沢駅","西武池袋線・西武新宿線","西口","徒歩4分","西口"]]},
    {"names":["Shibuya LOVEZ（東京）","Shibuya LOVEZ"],"area":"東京都渋谷区","target":"Shibuya LOVEZ","url":"https://shibuyalovez.jp/access/","stops":[["渋谷駅","半蔵門線・副都心線","A2出口","徒歩約6分"],["代々木公園駅","千代田線","2番出口","徒歩約8分"]]},
    {"names":["AKB48劇場"],"area":"東京都千代田区","target":"AKB48劇場","url":"https://akb48official.com/theater/","stops":[["秋葉原駅","JR各線","電気街口","徒歩5分"]],"address":"東京都千代田区外神田4-3-3"},
    {"names":["紀伊國屋ホール（新宿）"],"area":"東京都新宿区","target":"紀伊國屋ホール","url":"https://store.kinokuniya.co.jp/store/shinjuku-main-store/?type=details","stops":[["新宿三丁目駅","丸ノ内線・副都心線・都営新宿線","B7出口","新宿本店まで徒歩1分"],["新宿駅","JR・小田急線・京王線","東口","徒歩5分"]]},
    {"names":["宮城県 女川町総合運動場"],"area":"宮城県女川町","target":"女川町総合運動場","url":"https://www.miyagi-kouyaren.com/access.html","stops":[["女川駅","JR石巻線","","徒歩10分"]]},
    {"names":["東京・あうるすぽっと"],"area":"東京都豊島区","target":"あうるすぽっと","url":"https://www.owlspot.jp/access/","stops":[["東池袋駅","有楽町線","6・7番出口","直結","6番出口"],["池袋駅","JRほか","東口","徒歩10分"]]},
    {"names":["オリックス劇場"],"area":"大阪市西区","target":"オリックス劇場","url":"https://www.orixtheater.jp/access/","stops":[["四ツ橋駅","四つ橋線","2号出口","徒歩約5分"],["本町駅","四つ橋線","22・23号出口","徒歩約7分","22号出口"]]},
    {"names":["愛知県芸術劇場 大ホール","愛知・愛知県芸術劇場 大ホール"],"area":"名古屋市東区","target":"愛知県芸術劇場","url":"https://chu-gate.ctvc.co.jp/hall/kengei_dai","stops":[["栄駅","東山線・名城線","4番出口","徒歩3分"],["栄町駅","名鉄瀬戸線","","徒歩3分"]]},
    {"names":["TOWER RECORDS CAFE 渋谷店 2F"],"area":"東京都渋谷区","target":"タワーレコード渋谷店","url":"https://cdfront.tower.jp/store/kanto/TRC_Shibuya","stops":[["渋谷駅","JR各線","ハチ公口","徒歩3分"]]},
    {"names":["TOWER RECORDS CAFE 梅田NU茶屋町店 6F"],"area":"大阪市北区","target":"NU茶屋町","url":"https://nu-chayamachi.com/info/access/","stops":[["大阪梅田駅","阪急","茶屋町口","徒歩1分"],["梅田駅","御堂筋線","1号出口","徒歩4分"]]},
    {"names":["ベルサール渋谷ガーデン 1F HALL","ベルサール渋谷ガーデン"],"area":"東京都渋谷区","target":"ベルサール渋谷ガーデン","url":"https://www.bellesalle.co.jp/shisetsu/tokyo/bs_shibuyagarden/","stops":[["神泉駅","京王井の頭線","南口","徒歩6分"],["渋谷駅","半蔵門線・副都心線ほか","A0出口","徒歩9分"]]},
    {"names":["ららぽーと名古屋みなとアクルス 屋外イベントスペース デカゴン"],"area":"名古屋市港区","target":"ららぽーと名古屋みなとアクルス","url":"https://mitsui-shopping-park.com/lalaport/minatoaquls/access/train.html","stops":[["港区役所駅","名港線","2番出口","徒歩2分"],["東海通駅","名港線","3番出口","徒歩3分"]]},
    {"names":["もりのみやキューズモールBASE 1F BASEパーク"],"area":"大阪市中央区","target":"もりのみやキューズモールBASE","url":"https://www.qs-mall.jp/morinomiya/access/","stops":[["森ノ宮駅","JR大阪環状線","","徒歩3分"]]},
    {"names":["幕張メッセ"],"area":"千葉市美浜区","target":"幕張メッセ","url":"https://www.m-messe.co.jp/access/","stops":[["海浜幕張駅","JR京葉線","","徒歩約5分"],["幕張豊砂駅","JR京葉線","","徒歩約20分"]]},
    {"names":["国立代々木競技場 第一体育館"],"area":"東京都渋谷区","target":"国立代々木競技場 第一体育館","url":"https://www.jpnsport.go.jp/yoyogi/faq.html","stops":[["原宿駅","JR山手線","","徒歩5分"],["明治神宮前駅","千代田線・副都心線","","徒歩5分"]]},
    {"names":["札幌文化芸術劇場hitaru","北海道・札幌文化芸術劇場hitaru"],"area":"札幌市中央区","target":"札幌文化芸術劇場hitaru","url":"https://www.sapporo-community-plaza.jp/travelers-accsess_route.html","stops":[["大通駅","地下鉄各線","30番出口","直結"]]},
    {"names":["仙台サンプラザホール","宮城・仙台サンプラザホール"],"area":"仙台市","target":"仙台サンプラザホール","url":"https://www.sendai-sunplaza.com/access/","stops":[["榴ケ岡駅","JR仙石線","2番出口","出口すぐ"],["宮城野通駅","地下鉄東西線","","徒歩12分"]]},
    {"names":["EXシアター六本木"],"area":"東京都港区","target":"EXシアター六本木","url":"https://www.ex-theater.com/access/","stops":[["六本木駅","日比谷線・大江戸線","","徒歩5分"],["乃木坂駅","千代田線","","徒歩8分"]]},
    {"names":["SGC HALL ARIAKE"],"area":"東京都江東区","target":"SGC HALL ARIAKE","url":"https://tdp.tv-asahi.co.jp/hall/index.html","stops":[["東京ビッグサイト駅","ゆりかもめ","","徒歩約5分"],["国際展示場駅","りんかい線","","徒歩約9分"]],"address":"東京都江東区有明3-3-8"},
    {"names":["SHIBUYA PLEASURE PLEASURE（東京）"],"area":"東京都渋谷区","target":"SHIBUYA PLEASURE PLEASURE","url":"https://pleasure-pleasure.jp/access/","stops":[["渋谷駅","半蔵門線・副都心線ほか","A0出口","徒歩0分"]]},
    {"names":["福岡国際会議場 メインホール","福岡国際会議場"],"area":"福岡市博多区","target":"福岡国際会議場","url":"https://www.marinemesse.or.jp/congress","stops":[["呉服町駅","地下鉄箱崎線","","徒歩12分"],["中洲川端駅","地下鉄空港線・箱崎線","","徒歩15分"]]},
    {"names":["IMM THEATER"],"area":"東京都文京区","target":"IMM THEATER","url":"https://imm.theater/access/","stops":[["水道橋駅","都営三田線","A2出口","徒歩約3分"],["後楽園駅","丸ノ内線・南北線","2番出口","徒歩約10分"]]},
    {"names":["東京ビッグサイト"],"area":"東京都江東区","target":"東京ビッグサイト","url":"https://www.bigsight.jp/organizer/access/","stops":[["東京ビッグサイト駅","ゆりかもめ","","徒歩約3分"],["国際展示場駅","りんかい線","","徒歩約7分"]]},
    {"names":["大阪城ホール"],"area":"大阪市中央区","target":"大阪城ホール","url":"https://www.osaka-johall.com/access/","stops":[["大阪城公園駅","JR大阪環状線","","徒歩5分"],["大阪ビジネスパーク駅","長堀鶴見緑地線","","徒歩5分"]]},
    {"names":["恵比寿ガーデンルーム"],"area":"東京都","target":"恵比寿ザ・ガーデンルーム","url":"https://sogotokyo.com/live_place/detail/489","stops":[["恵比寿駅","日比谷線","1番出口","徒歩7分"]]},
    {"names":["恵比寿 The Garden Hall"],"area":"東京都","target":"恵比寿ザ・ガーデンホール","url":"https://gardenplace.jp/event/detail/968","stops":[["恵比寿駅","JR山手線","東口","徒歩5分"]]},
    {"names":["神戸朝日ホール"],"area":"神戸市中央区","target":"神戸朝日ホール","url":"https://www.kobe-asahihall.jp/access/","stops":[["旧居留地・大丸前駅","地下鉄海岸線","","徒歩約5分"],["元町駅","JR・阪神","","徒歩約8分"]]},
    {"names":["東京ガーデンシアター","東京・東京ガーデンシアター"],"area":"東京都江東区","target":"東京ガーデンシアター","url":"https://www.shopping-sumitomo-rd.com/tokyo_garden_theater/access/?lang=ja","stops":[["有明駅","ゆりかもめ","2B出口","徒歩4分"],["国際展示場駅","りんかい線","A出口","徒歩7分"]]},
    {"names":["ニューピアホール"],"area":"東京都港区","target":"ニューピアホール","url":"https://t.pia.jp/pia/venue/venue.do?venueCd=NPIA","stops":[["竹芝駅","ゆりかもめ","","徒歩1分"],["浜松町駅","JR山手線","北口","徒歩7分"]]},
    {"names":["大阪・なんばHatch"],"area":"大阪市浪速区","target":"なんばHatch","url":"https://metronine.osaka/spot-details/?spot_id=15609370723785","stops":[["なんば駅","大阪メトロ","26-B出口","徒歩約4分"]]},
    {"names":["有明ガーデン 5F GiGO内","有明ガーデン 5F Dエレベーター横","有明ガーデン館内"],"area":"東京都江東区","target":"有明ガーデン","url":"https://ariake.shopping-sumitomo-rd.com/access/","stops":[["有明テニスの森駅","ゆりかもめ","2A出口","徒歩3分"],["有明駅","ゆりかもめ","2B出口","徒歩4分"]]},
    {"names":["アリーナ立川立飛"],"area":"東京都立川市","target":"アリーナ立川立飛","url":"https://www.arenatachikawatachihi.com/guide/access/","stops":[["立飛駅","多摩モノレール","","徒歩1分"]]},
    {"names":["神奈川・横浜スタジアム"],"area":"横浜市中区","target":"横浜スタジアム","url":"https://www.yokohama-stadium.co.jp/access/","stops":[["関内駅","JR根岸線","南口","徒歩2分"],["日本大通り駅","みなとみらい線","2番出口","徒歩3分"]]},
    {"names":["ラゾーナ川崎プラザ 2Fルーファ広場"],"area":"川崎市幸区","target":"ラゾーナ川崎プラザ","url":"https://mitsui-shopping-park.com/lazona-kawasaki/access/train.html","stops":[["川崎駅","JR各線","西口","直結"],["京急川崎駅","京急線","","徒歩7分"]]},
    {"names":["セブンパーク天美 1F AMAMI STADIUM"],"area":"大阪府松原市","target":"セブンパーク天美","url":"https://amami.sevenpark.jp/information/access/","stops":[["河内天美駅","近鉄南大阪線","","徒歩約15分"]]},
    {"names":["城島高原パーク ウッドパワースタジアム（大分県別府市）"],"area":"大分県","target":"城島高原パーク","url":"https://www.kijimakogen-park.jp/access/","stops":[["別府駅","亀の井バス","西口","バス約40分"],["由布院駅","亀の井バス","駅前バスセンター","バス約20分","大分県由布市 由布院駅"]]},
    {"names":["東京・LIQUIDROOM","LIQUIDROOM 会場A"],"area":"東京都渋谷区","target":"恵比寿 LIQUIDROOM","url":"https://www.liquidroom.net/access","stops":[["恵比寿駅","JR各線","西口","徒歩3分"]]},
    {"names":["仙台駅前イービーンズ"],"area":"仙台市青葉区","target":"イービーンズ","url":"https://www.e-beans.jp/access/","stops":[["仙台駅","JR各線","西口","徒歩2分"]]},
    {"names":["ヨドバシカメラマルチメディア梅田 B2イベントホール"],"area":"大阪市北区","target":"ヨドバシカメラ マルチメディア梅田","url":"https://www.yodobashi.com/ec/store/0081/","stops":[["大阪駅","JR各線","地下通路","直結","-"],["大阪梅田駅","阪急","地下通路","直結","-"]]},
    {"names":["有明GYM-EX"],"area":"東京都江東区","target":"有明GYM-EX","url":"https://www.bigsight.jp/organizer/buildings/gym-ex/access.html","stops":[["有明テニスの森駅","ゆりかもめ","","徒歩約5分"]]},
    {"names":["呉信用金庫ホール"],"area":"広島県呉市","target":"呉信用金庫ホール","url":"https://www.kure-bunka.jp/kurebunka-pics/10002260.pdf?v=085935#page=1","stops":[["呉駅","JR呉線","","徒歩約7分"]]},
    {"names":["こくみん共済 coop ホール／スペース・ゼロ（東京）"],"area":"東京都渋谷区","target":"こくみん共済 coop ホール スペース・ゼロ","url":"https://www.spacezero.co.jp/access","stops":[["新宿駅","京王新線・都営新宿線・大江戸線","6番出口","徒歩1分"]]},
    {"names":["ハロー！プロジェクト オフィシャルショップ大阪店4F"],"area":"大阪市浪速区","target":"ハロー！プロジェクト オフィシャルショップ大阪店","url":"https://www.helloshop.info/shop/20160108_59017.html","stops":[["恵美須町駅","堺筋線","1-A出口","徒歩0分"]]},
    {"names":["ボートレース浜名湖 サンホール（静岡県湖西市）"],"area":"静岡県湖西市","target":"ボートレース浜名湖","url":"https://t.pia.jp/pia/venue/venue.do?cityCd=221&prefectureCd=22&venueCd=HMKT","stops":[["新居町駅","JR東海道線","北口","徒歩5分"]]},
    {"names":["湯～とぴあ宝（愛知県名古屋市）"],"area":"名古屋市南区","target":"湯～とぴあ宝","url":"https://www.yu-t.com/access/","stops":[["笠寺駅","JR東海道線","","徒歩7分"]]},
    {"names":["NHKホール"],"area":"東京都渋谷区","target":"NHKホール","url":"https://www.nhk-fdn.or.jp/nhk_hall/access.html","stops":[["原宿駅","JR山手線","","徒歩10分"],["明治神宮前駅","千代田線・副都心線","2番出口","徒歩10分"]]},
    {"names":["横浜アリーナ"],"area":"横浜市港北区","target":"横浜アリーナ","url":"https://www.yokohama-arena.co.jp/access/index.html","stops":[["新横浜駅","ブルーライン・東急新横浜線","7・8番出口","徒歩4分","7番出口"]]},
    {"names":["Zepp Sapporo"],"area":"札幌市中央区","target":"Zepp Sapporo","url":"https://www.zepp.co.jp/hall/sapporo/","stops":[["中島公園駅","南北線","","徒歩約1分"],["山鼻9条停留場","札幌市電","","徒歩約5分"]]},
    {"names":["日本青年館ホール"],"area":"東京都新宿区","target":"日本青年館ホール","url":"https://seinenkan-hall.com/access","stops":[["外苑前駅","銀座線","2b出口","徒歩5分"],["国立競技場駅","大江戸線","A2出口","徒歩10分"]]},
    {"names":["北海道・カナモトホール"],"area":"札幌市中央区","target":"カナモトホール","url":"https://www.sapporo-shiminhall.org/access/","stops":[["大通駅","地下鉄各線","31番出口","出口正面"]]},
    {"names":["福岡・福岡サンパレス","福岡サンパレス"],"area":"福岡市博多区","target":"福岡サンパレス","url":"https://www.f-sunpalace.com/info/","stops":[["呉服町駅","地下鉄箱崎線","","徒歩約11分"],["中洲川端駅","地下鉄空港線","","徒歩約13分"]]},
    {"names":["愛知・Niterra日本特殊陶業市民会館フォレストホール"],"area":"名古屋市中区","target":"日本特殊陶業市民会館","url":"https://nagoya-shimin.hall-info.jp/kaikan/access","stops":[["金山駅","地下鉄名城線","6番出口","徒歩3分"]]},
    {"names":["宮城・東京エレクトロンホール宮城"],"area":"仙台市青葉区","target":"東京エレクトロンホール宮城","url":"https://miyagi-hall.jp/qa-2/","stops":[["勾当台公園駅","地下鉄南北線","公園2出口","徒歩約5分"]]},
    {"names":["Zepp DiverCity（TOKYO）","Zepp DiverCity (TOKYO)","Zepp DiverCity(TOKYO)"],"area":"東京都江東区","target":"Zepp DiverCity TOKYO","url":"https://www.zepp.co.jp/hall/divercity/","stops":[["台場駅","ゆりかもめ","","徒歩10分"],["東京テレポート駅","りんかい線","","徒歩10分"]]},
    {"names":["表参道GROUND"],"area":"東京都","target":"表参道GROUND","url":"https://omotesando-ground.jp/","stops":[["表参道駅","東京メトロ各線","A2出口","徒歩30秒"],["原宿駅","JR山手線","","徒歩15分"]]},
    {"names":["ららぽーと立川立飛 2Fイベント広場"],"area":"東京都立川市","target":"ららぽーと立川立飛","url":"https://mitsui-shopping-park.com/lalaport/tachikawa/access/train_bus.html","stops":[["立飛駅","多摩モノレール","","直結"]]},
    {"names":["イオンモール盛岡 1Fイーハトーブ広場"],"area":"岩手県盛岡市","target":"イオンモール盛岡","url":"https://morioka.aeonmall.jp/access","stops":[["前潟駅","JR田沢湖線","","徒歩1分"]]},
    {"names":["シティホール＆ギャラリー五反田"],"area":"東京都品川区","target":"シティホール＆ギャラリー五反田","url":"https://www.gotanda-hall.jp/access.html","stops":[["大崎広小路駅","東急池上線","","徒歩1分"],["五反田駅","JR山手線","","徒歩5分"]]},
    {"names":["新宿パークタワーホール"],"area":"東京都","target":"新宿パークタワー","url":"https://www.shinjukuparktower.com/access/index.html","stops":[["初台駅","京王新線","","徒歩約6分"],["新宿駅","JR各線","南口","徒歩約12分"]]},
    {"names":["NHK大阪ホール"],"area":"大阪市中央区","target":"NHK大阪ホール","url":"https://www.nhk-osakahall.jp/access.html","stops":[["谷町四丁目駅","谷町線","2号出口","徒歩約4分"]]},
    {"names":["岩手・ツガワ未来館アピオ 野外特設会場"],"area":"岩手県滝沢市","target":"ツガワ未来館アピオ","url":"https://www.apio-iwate.com/index.php/access/","stops":[["滝沢駅","IGRいわて銀河鉄道","","タクシー約5分"],["盛岡駅","JR各線","","タクシー約30分","岩手県盛岡市 盛岡駅"]]},
    {"names":["Zepp Haneda (TOKYO)"],"area":"東京都大田区","target":"Zepp Haneda TOKYO","url":"https://www.zepp.co.jp/hall/haneda/","stops":[["天空橋駅","京急空港線・東京モノレール","","駅に隣接"]]},
    {"names":["仙台 AER アトリウム・広場"],"area":"仙台市青葉区","target":"仙台AER","url":"https://www.sendai-aer.com/access","stops":[["仙台駅","地下鉄東西線・南北線","北7出口","徒歩3分"]]},
    {"names":["長良川国際会議場"],"area":"岐阜県岐阜市","target":"長良川国際会議場","url":"https://www.g-ncc.jp/access/transport-2/","stops":[["岐阜駅","岐阜バス","長良川国際会議場前下車","バス約20分＋徒歩1分","-"]]},
    {"names":["東京 TACHIKAWA STAGE GARDEN"],"area":"東京都立川市","target":"立川ステージガーデン","url":"https://www.t-sg.jp/access/","stops":[["立川北駅","多摩モノレール","","徒歩7分"],["立川駅","JR各線","","徒歩8分"]]},
    {"names":["ヨドバシカメラマルチメディア池袋 B1F特設ステージ"],"area":"東京都豊島区","target":"ヨドバシカメラ マルチメディア池袋","url":"https://global.yodobashi/stores/yodobashi_camera/002045/","stops":[["池袋駅","JR山手線ほか","東口","直結"]]},
    {"names":["東京・テアトルBONBON"],"area":"東京都中野区","target":"テアトルBONBON","url":"https://www.pocketsquare.jp/bonbon/information/","stops":[["中野駅","JR中央・総武線・東西線","南口","徒歩5分"]]},
    {"names":["両国国技館"],"area":"東京都墨田区","target":"両国国技館","url":"https://sumo.or.jp/Watching/guide/tokyo/access/","stops":[["両国駅","JR総武線","西口","徒歩2分"]]},
    {"names":["LINE CUBE SHIBUYA"],"area":"東京都渋谷区","target":"LINE CUBE SHIBUYA","url":"https://linecubeshibuya.com/","stops":[["渋谷駅","JR山手線ほか","","徒歩13分"],["明治神宮前駅","千代田線・副都心線","","徒歩13分"]]},
    {"names":["ブランチパーク（東京・赤坂）"],"area":"東京都","target":"ブランチパーク 赤坂","url":"https://brunchpark.jp/","stops":[["赤坂駅","千代田線","4番出口","徒歩1分"],["溜池山王駅","銀座線・南北線","10番出口","徒歩6分"]]},
    {"names":["and GALLERY ビックカメラ有楽町店"],"area":"東京都千代田区","target":"ビックカメラ有楽町店","url":"https://www.biccamera.com/bc/i/shop/shoplist/shop014.jsp","stops":[["有楽町駅","JR各線","日比谷口","徒歩1分"],["日比谷駅","地下通路","D4出口","徒歩4〜8分"]]},
    {"names":["and GALLERY なんば店"],"area":"大阪市中央区","target":"and GALLERY なんば店","url":"https://collabo.and-gallery.com/pripara","stops":[["なんば駅","御堂筋線・四つ橋線・千日前線","","徒歩1分"]]},
    {"names":["and GALLERY 名古屋店"],"area":"名古屋市中区","target":"and GALLERY 名古屋店","url":"https://collabo.and-gallery.com/pripara","stops":[["上前津駅","名城線・名港線・鶴舞線","","徒歩5分"]]},
    {"names":["コーチャンフォー新川通り店（札幌）"],"area":"札幌市北区","target":"コーチャンフォー新川通り店","url":"https://www.coachandfour-shinkawa.jp/access/","stops":[["北24条駅","中央バス 北72新川線","天狗橋下車","バス約15分＋徒歩約3分","-"]]},
    {"names":["ハーモニーホール座間"],"area":"神奈川県座間市","target":"ハーモニーホール座間","url":"https://harmony.zamashi.jp/access/index.html","stops":[["相武台前駅","小田急線","","徒歩15分"]]},
    {"names":["埼玉・大宮ソニックシティ 大ホール"],"area":"埼玉県さいたま市","target":"大宮ソニックシティ","url":"https://www.sonic-city.or.jp/organizer/support.html","stops":[["大宮駅","JR各線ほか","西口","徒歩3分"]]},
    {"names":["千葉・市川市文化会館 大ホール"],"area":"千葉県市川市","target":"市川市文化会館","url":"https://www.tekona.net/bunkakaikan/access/","stops":[["本八幡駅","JR総武線","南口","徒歩10分"],["京成八幡駅","京成本線","","徒歩15分"]]},
    {"names":["山口・下関市民会館 大ホール"],"area":"山口県下関市","target":"下関市民会館","url":"https://scpf.jp/top/info/access/","stops":[["下関駅","JR山陽本線","","徒歩7分"]]},
    {"names":["新潟・新潟県民会館"],"area":"新潟市中央区","target":"新潟県民会館","url":"https://www.niigata-kenminkaikan.jp/access/","stops":[["白山駅","JR越後線","","徒歩約15分"]]},
    {"names":["ツインメッセ静岡 北館大展示場"],"area":"静岡市駿河区","target":"ツインメッセ静岡","url":"https://t-messe.or.jp/access/","stops":[["春日町駅","静岡鉄道","","徒歩約12分"]]},
    {"names":["Aichi Sky Expo"],"area":"愛知県常滑市","target":"Aichi Sky Expo","url":"https://tour.l-tike.com/contents/media/article20250303.html","stops":[["中部国際空港駅","名鉄空港線","","徒歩約5分"]]},
    {"names":["よみうりランド オーロラスペース"],"area":"東京都稲城市","target":"よみうりランド","url":"https://www.yomiuriland.com/page/institution/","stops":[["京王よみうりランド駅","ゴンドラ","スカイゲートまで","ゴンドラ約5〜10分","-"]]},
    {"names":["大阪・グランキューブ大阪 メインホール","大阪・グランキューブ大阪","グランキューブ大阪 メインホール","大阪国際会議場（グランキューブ大阪）メインホール"],"area":"大阪市北区","target":"グランキューブ大阪","url":"https://www.gco.co.jp/visitor/access/","stops":[["中之島駅","京阪中之島線","2番出口","出口すぐ"],["新福島駅","JR東西線","3番出口","徒歩約10分"]]},
    {"names":["東京ドーム"],"area":"東京都","target":"東京ドーム","url":"https://tobutoptours.jp/column/kanto/tokyo010/","stops":[["後楽園駅","丸ノ内線・南北線","2番出口","徒歩約1分"],["水道橋駅","JR中央・総武線","西口","徒歩約3〜5分"]]},
    {"names":["グリーンランド レインボードーム（熊本）"],"area":"熊本県荒尾市","target":"グリーンランド","url":"https://greenland-resort.com/park/faq/","stops":[["大牟田駅","西鉄バス","グリーンランド行き","バス約20分","福岡県大牟田市 大牟田駅"]]},
    {"names":["イオンレイクタウンkaze"],"area":"埼玉県越谷市","target":"イオンレイクタウンkaze","url":"https://www.aeonmall.com/files/management_news/786/pdf.pdf#page=1","stops":[["越谷レイクタウン駅","JR武蔵野線","","直結"]]},
    {"names":["バンコク・SiamPic Hall（Siam Square One 7F）"],"area":"Bangkok","target":"Siam Square One","url":"https://www.siampicganesha.com/en/about/about_transportaion","stops":[["サイアム駅","BTS","4番出口","連絡通路直結","BTS Siam Station Exit 4 Bangkok"]]},
    {"names":["シンガポール・SOTA Drama Theatre"],"area":"Singapore","target":"SOTA Drama Theatre","url":"https://sites.google.com/moe.edu.sg/piknowcchiosplaystore/the-venue","stops":[["ドビー・ゴート駅","MRT","A出口","徒歩4分","Dhoby Ghaut MRT Station Exit A Singapore"]]},
    {"names":["香港・TIDES"],"area":"香港","target":"TIDES Whampoa","url":"https://www.tides.hk/hk/yourvisit","stops":[["黄埔駅","MTR観塘線","C2出口","徒歩1分","黃埔站 C2出口 香港"]]},
    {"names":["台北・TICC"],"area":"台北市","target":"台北國際會議中心 TICC","url":"https://www.ticc.com.tw/wSite/ct?ctNode=314&xItem=922","stops":[["台北101／世貿駅","MRT淡水信義線","1番出口","徒歩約1分","台北101/世貿站 1號出口 台北"]]},
    {"names":["ソウル・YES24 WANDERLOCH HALL"],"area":"서울","target":"YES24 원더로크홀","url":"https://www.wanderlochhall.com/","stops":[["新村駅","地下鉄2号線","4番出口","徒歩5分","서울 신촌역 4번 출구"]]},
    {"names":["和歌山城ホール 小ホール"],"area":"和歌山市","target":"和歌山城ホール","url":"https://route.music-mdata.com/detail/27866/1164003","stops":[["和歌山市駅","南海本線","","徒歩約15分"]]},
    {"names":["岩代屋敷大王（福島市）"],"area":"福島県福島市","target":"岩代家敷大王","url":"https://www.f-kankou.jp/gourmet/1166","stops":[["福島駅","JR各線","西口","車約10分"]]},
    {"names":["and GALLERY 福岡店（LOVELESS COFFEE内）"],"area":"福岡市中央区","target":"LOVELESS COFFEE 大宮1-3-22","url":"https://collabocafe.and-gallery.com/anime-gintama","stops":[["薬院駅","西鉄・地下鉄七隈線","","徒歩5分"],["西鉄平尾駅","西鉄天神大牟田線","","徒歩8分"]]},
    {"names":["大分スポーツ公園"],"area":"大分市","target":"大分スポーツ公園東 バス停","url":"https://www.oita-trinita.co.jp/access/","stops":[["大分駅","大分バス 下郡経由","3番のりば","バス停まで約35分","-"]]}
];
const venueAccess=new Map();
for (const place of venues){
  const stops=place.stops.map(([name,line,exit,walk,from])=>{
    const mode=walk.includes('バス')||walk.includes('ゴンドラ')?'transit':/車|タクシー/.test(walk)?'driving':'walking';
    const mapExit=from==='-'?'':from??exit;
    const origin=mapExit.includes(' ')?mapExit:[place.area,name,mapExit].filter(Boolean).join(' ');
    return {name,line,exit,walk,mode,origin,mapExit};
  });
  const address=place.address||[place.area,place.target].join(' ');
  const entry={...place,address,stops,name:place.names[0]};
  for(const alias of place.names)venueAccess.set(venueKey(alias),entry);
}
function stored(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}}
function save(k,value){
  try{if(value===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(value));return true;}
  catch{return false;}
}
const mapPreferenceKey='furin-walk-map-v1';
const stationMaps=[['apple','Appleマップ'],['google','Google マップ']];
function stationRouteUrl(provider,start,end,mode){
  const apple=provider==='apple';
  if(!apple && provider!=='google')return null;
  // Older iPhones and iPads predate Apple's unified Maps URLs.
  const os=(root.navigator?.userAgent||'').match(/(?:CPU(?: iPhone)? OS|iPhone OS) (\d+)[._](\d+)/);
  const legacy=apple&&os&&(Number(os[1])<18||(Number(os[1])===18&&Number(os[2])<4));
  const url=new URL(legacy?'https://maps.apple.com/':apple?'https://maps.apple.com/directions':'https://www.google.com/maps/dir/');
  const args=legacy?{saddr:start,daddr:end,dirflg:{driving:'d',transit:'r',walking:'w'}[mode]}:apple?{source:start,destination:end,mode}:{api:'1',origin:start,destination:end,travelmode:mode};
  for(const [k,v] of Object.entries(args))url.searchParams.set(k,v);
  return url.toString().replace(/\+/g,'%20');
}
function stationLink(label,href,cls){
  const a=el('a',label,cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function stationControl(label,cls,handler){
  const btn=el('button',label,cls);btn.type='button';btn.onclick=handler;return btn;
}
function stationInfo(e,detail=false){
  if(e.present===false||e.status!=='confirmed'||!['LIVE','EVENT','BENEFIT'].includes(e.category))return [];
  const place=venueAccess.get(venueKey(e.location));
  if(!place)return [];
  const stops=[...new Map(place.stops.map(s=>[s.name,s])).values()].slice(0,2);
  if(!stops.length)return [];
  const names=stops.map(s=>s.name).join('／');
  if(!detail){
    const line=el('p','','card-stations');
    line.append(el('span','最寄候補','station-cap'),el('span',names,'station-name'));
    return [line];
  }
  const box=el('section','','detail-stations'),panel=el('div','','station-options');
  const toggle=stationControl('','station-heading',()=>{
    panel.hidden=!panel.hidden;
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    if(panel.hidden)collapse();
  });
  panel.hidden=true;
  toggle.append(el('strong','最寄候補'),el('span',names,'station-summary'));
  toggle.setAttribute('aria-expanded','false');
  box.append(toggle,panel);
  const saved=stored(mapPreferenceKey);
  let preferred=stationMaps.find(([id])=>id===saved)?.[0]||null;
  const controls=[];
  const foot=el('div','','station-foot');
  const reset=stationControl('地図を変更','station-reset',()=>{
    status.textContent=save(mapPreferenceKey,null)?'':'この端末では変更を保存できません';
    preferred=null;drawButtons();
    controls[0].trigger.focus();
  });
  function collapse(){
    for(const c of controls){
      c.choices.hidden=true;
      if(!preferred)c.trigger?.setAttribute('aria-expanded','false');
    }
  }
  function drawButtons(){
    reset.hidden=!preferred;
    for(const c of controls){
      const choice=stationMaps.find(([id])=>id===preferred);
      if(choice){
        c.trigger=stationLink(choice[1]+' ↗',stationRouteUrl(preferred,c.source,place.address,c.mode),'station-map');
        c.trigger.setAttribute('aria-label',c.route+'を'+choice[1]+'で開く');
      }else{
        c.trigger=stationControl('地図で開く','station-map',()=>{
          const shouldOpen=c.choices.hidden;collapse();
          if(shouldOpen){c.choices.hidden=false;c.trigger.setAttribute('aria-expanded','true');}
        });
        c.trigger.setAttribute('aria-label',c.route+'の地図を選ぶ');
        c.trigger.setAttribute('aria-expanded','false');
      }
      c.slot.replaceChildren(c.trigger);
    }
    collapse();
  }
  for(const stop of stops){
    const row=el('div','','station-stop'),heading=el('div','','station-stop-top'),meta=el('div','','station-meta');
    const source=stop.origin;
    const route=stop.name+'から'+place.name+'までの経路';
    const slot=el('div','','station-action'),choices=el('div','','station-choices');
    controls.push({route,source,choices,slot,mode:stop.mode});
    meta.append(el('strong',stop.name),el('span',[stop.line,stop.exit].filter(Boolean).join(' / ')));
    heading.append(meta,el('strong',stop.walk,'station-walk'));
    if(stop.mapExit&&stop.exit.includes('・')&&!stop.mapExit.includes(' '))meta.append(el('small','地図は'+stop.mapExit+'から'));
    row.append(heading,slot,choices);
    const remember=el('input');remember.type='checkbox';
    const rememberLabel=el('label','','station-remember');rememberLabel.append(remember,el('span','次回からこの地図で開く'));
    const mapLinks=el('div','','station-providers');
    for(const [id,label] of stationMaps){
      const link=stationLink(label+' ↗',stationRouteUrl(id,source,place.address,stop.mode),'station-provider');
      link.setAttribute('aria-label',route+'を'+label+'で開く');
      link.onclick=()=>{
        if(!remember.checked)return;
        if(!save(mapPreferenceKey,id)){status.textContent='この端末では選択を保存できません';return;}
        preferred=id;
        remember.checked=false;
        setTimeout(()=>{
          drawButtons();
          controls.find(c=>c.slot===slot)?.trigger.focus({preventScroll:true});
        },0);
      };
      mapLinks.append(link);
    }
    choices.append(mapLinks,rememberLabel);
    panel.append(row);
  }
  const address=el('div','','station-address');
  address.append(el('span',place.address),...(place.floor?[el('span',place.floor)]:[]));
  const status=el('span','','station-copy-result');status.setAttribute('role','status');
  const copy=stationControl('目的地をコピー','station-copy',async()=>{
    try{await navigator.clipboard.writeText(place.address);status.textContent='目的地をコピーしました';}
    catch{status.textContent='目的地を選択してコピーしてください';}
  });
  foot.append(copy,reset,stationLink('アクセス情報 ↗',place.url,'station-official'));
  panel.append(address,foot,status);drawButtons();
  return [box];
}
root.FurinVenueAccess=Object.freeze({stationInfo});
})(globalThis);

