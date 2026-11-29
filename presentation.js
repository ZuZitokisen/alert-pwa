'use strict';
/* The only remotely configurable values are finite presentation enums.
   Never accepts arbitrary CSS, HTML, JS, URLs or feature switches. */
((root) => {
  const choices=Object.freeze({spacing:['balanced','airier'],calendarDensity:['compact','roomy'],accent:['plum','blue','teal'],agendaStyle:['timeRail','stack'],wideLayout:['stack','calendarLeft','agendaLeft'],newsLabel:['News','News & Setting'],calendarCount:['visible','hidden'],settingsOrder:['notificationFirst','updateFirst']});
  const defaults=Object.freeze({schemaVersion:2,spacing:'balanced',calendarDensity:'compact',accent:'plum',agendaStyle:'stack',wideLayout:'stack',newsLabel:'News & Setting',calendarCount:'visible',settingsOrder:'notificationFirst'});
  function validated(payload){
    if (!payload || typeof payload!=='object' || Array.isArray(payload) || payload.schemaVersion!==2 ||
        Object.keys(payload).some(key=>key!=='schemaVersion'&&!Object.hasOwn(choices,key))) return null;
    const next={...defaults};
    for (const [key,values] of Object.entries(choices)) {
      if(Object.hasOwn(payload,key)){if(!values.includes(payload[key]))return null;next[key]=payload[key];}
    }
    return Object.freeze(next);
  }
  function validatedHTML(raw){
    if(typeof raw!=='string'||raw.length>2048)return null;
    const lines=raw.trim().split(/\r?\n/).map(line=>line.trim());
    if(lines.shift()!=='<furin-presentation version="3">'||lines.pop()!=='</furin-presentation>'||lines.length<1||lines.length>Object.keys(choices).length)return null;
    const payload={schemaVersion:2},seen=new Set();
    for(const line of lines){const m=/^<setting key="([A-Za-z]+)" value="([A-Za-z0-9 ]+(?:&amp; [A-Za-z0-9 ]+)?)"\/>$/.exec(line);
      if(!m||seen.has(m[1])||!Object.hasOwn(choices,m[1]))return null;
      seen.add(m[1]);payload[m[1]]=m[2].replace('&amp;','&');
    }
    return validated(payload);
  }
  function apply(next){
    current=next;
    const html=document.documentElement;
    html.dataset.furinSpacing=next.spacing;
    html.dataset.furinDensity=next.calendarDensity;
    html.dataset.furinAccent=next.accent;
    html.dataset.furinAgenda=next.agendaStyle;
    html.dataset.furinWideLayout=next.wideLayout;
    html.dataset.furinCalendarCount=next.calendarCount;
    const label=document.querySelector('nav [data-view=changes] .nav-label');
    if(label)label.textContent=next.newsLabel;
    const panel=document.querySelector('#news-other-panel .info-grid'),notification=document.querySelector('#push-settings');
    if(panel&&notification){const update=panel.querySelector('#application-update-settings');if(update)panel.prepend(next.settingsOrder==='updateFirst'?update:notification);}
    window.dispatchEvent(new Event('furin-presentation-changed'));
  }
  let current=defaults;
  root.FurinPresentation=Object.freeze({defaults,validated,validatedHTML,get current(){return current;}});
  if(typeof module==='object'&&module.exports)module.exports=root.FurinPresentation;
  if(typeof document==='undefined')return;
  let cachedHTML=null;try{cachedHTML=validatedHTML(localStorage.getItem('furin-presentation-v3'));current=cachedHTML||validated(JSON.parse(localStorage.getItem('furin-presentation-v2')))||defaults;}catch{}
  apply(current);
  let fetching=false;
  async function refresh(){if(fetching)return;fetching=true;try {
    try{
      const r=await (root.FurinNative ? root.FurinNative.fetchPresentationHTML() : fetch('./presentation-v3.html',{cache:'no-cache',mode:'same-origin',redirect:'error',signal:globalThis.AbortSignal?.timeout?.(5000)}));
      if(r.ok&&!r.redirected){const raw=root.FurinNative?(await r.json()).html:await r.text();const next=validatedHTML(raw);
        if(next){cachedHTML=next;apply(next);try{localStorage.setItem('furin-presentation-v3',raw);}catch{}return;}
      }
    }catch{}
    if(cachedHTML){apply(cachedHTML);return;}
    const response=await (root.FurinNative ? root.FurinNative.fetchJSON('presentation-v2.json') : fetch('./presentation-v2.json',{cache:'no-cache',mode:'same-origin',redirect:'error'}));
    if(!response.ok||response.redirected)return;
    const raw=await response.text();if(raw.length>1024)return;
    const next=validated(JSON.parse(raw));if(!next)return;
    apply(next);try{localStorage.setItem('furin-presentation-v2',JSON.stringify(next));}catch{}
  }catch{}finally{fetching=false;}}
  refresh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});window.addEventListener('pageshow',refresh);setInterval(()=>{if(!document.hidden)refresh();},300000);
})(globalThis);
