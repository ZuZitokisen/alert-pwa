'use strict';
/* Optional public artist view; no authorization boundary or notification/subscription integration. */
(()=>{
 const ARTISTS=Object.freeze([
  {id:'akb48',name:'AKB48',buttonName:'AKB',accent:'#d34666',officialUrl:'https://www.akb48.co.jp/',sources:[{label:'公式劇場・ニュース',url:'https://www.akb48.co.jp/'},{label:'公式スケジュール',url:'https://www.akb48.co.jp/schedule/'}]},
  {id:'morningmusume',name:'モーニング娘。',buttonName:'娘。',accent:'#687ad2',officialUrl:'https://helloproject.com/morningmusume/',sources:[{label:'公式予定',url:'https://helloproject.com/morningmusume/schedule/'},{label:'公式サイト',url:'https://helloproject.com/morningmusume/'}]},
  {id:'juicejuice',name:'Juice=Juice',buttonName:'J=J',accent:'#d98938',officialUrl:'https://helloproject.com/juicejuice/',sources:[{label:'公式予定',url:'https://helloproject.com/juicejuice/schedule/'},{label:'公式サイト',url:'https://helloproject.com/juicejuice/'}]}
,
  {id:'monaki',name:'モナキ',buttonName:'モナキ',accent:'#67936b',officialUrl:'https://monaki.jp/',sources:[{label:'公式予定',url:'https://monaki.jp/live_information/schedule/list/'},{label:'公式ニュース',url:'https://monaki.jp/news/1/'}]}
 ]), ids=new Set(ARTISTS.map(a=>a.id)), URL='./extended-schedule-v1.json', KEY='furin-extended-schedule-cache-v1';
 const text=(v,max=1000)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
 const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d)?\+09:00)?$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v.slice(0,10)+'T00:00:00Z').toISOString().slice(0,10)===v.slice(0,10);
 const stamp=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(v)&&Number.isFinite(Date.parse(v));
 const source=(v,id)=>{try{const u=new globalThis.URL(v);return text(v,2048)&&u.protocol==='https:'&&!u.username&&!u.password&&(id==='akb48'?['www.akb48.co.jp','akb48.co.jp'].includes(u.hostname):id==='monaki'?['monaki.jp','www.monaki.jp'].includes(u.hostname):['helloproject.com','www.helloproject.com'].includes(u.hostname));}catch{return false;}};
 function parse(raw){try{if(typeof raw!=='string'||raw.length>2000000)return null;const a=JSON.parse(raw);if(a.schema!==1||!stamp(a.generatedAt)||!Array.isArray(a.events)||a.events.length>3000)return null;const keys=new Set();const events=a.events.map(e=>{if(!e||!ids.has(e.artistId)||!text(e.id,160)||!new RegExp('^'+e.artistId+'-[a-z0-9-]+$').test(e.id)||keys.has(e.id)||!text(e.title)||!e.title.trim()||!date(e.start)||!(e.end===null||date(e.end)&&Date.parse(e.end)>=Date.parse(e.start))||!['LIVE','EVENT','STREAM','TV','RADIO','REMIND','MEMO'].includes(e.category)||!['confirmed','possible','cancelled'].includes(e.status)||!text(e.location)||!text(e.note,3000)||!source(e.sourceUrl,e.artistId)||!stamp(e.checkedAt))throw Error('invalid');keys.add(e.id);return {id:e.id,source:'curated-extension',artistId:e.artistId,title:e.title,start:e.start,end:e.end,allDay:false,status:e.status,category:e.category,location:e.location,note:e.note,evidence:'公式発表',sourceUrl:e.sourceUrl,sources:[{url:e.sourceUrl,type:'official_artist',checkedAt:e.checkedAt}],checkedAt:e.checkedAt,timings:[],revision:1,present:true};});return {generatedAt:a.generatedAt,events};}catch{return null;}}
 function cached(){try{return parse(localStorage.getItem(KEY))?.events||[];}catch{return [];}}
 async function refresh(){try{const r=await fetch(URL,{cache:'no-store',mode:'same-origin',redirect:'error',signal:AbortSignal.timeout(10000)});if(!r.ok)return null;const raw=await r.text(),value=parse(raw);if(!value)return null;try{localStorage.setItem(KEY,raw);}catch{}return value.events;}catch{return null;}}
 globalThis.FurinOptionalArtists=Object.freeze({ARTISTS,parse,cached,refresh,isExtra:id=>ids.has(id)});
})();
