'use strict';
/* Native shell transport, no effect in the PWA. Request kinds are fixed. */
(() => {
 const handler=window.webkit?.messageHandlers?.furin;
 if (!handler || location.protocol!=='file:') return;
 const waiting=new Map(); let seq=0;
 window.furinNativeResolve=(id,status,payload)=>{
   const w=waiting.get(id);if(!w)return;waiting.delete(id);clearTimeout(w.timer);
   if(status===0){w.reject(Error('Native request unavailable'));return;}
   w.resolve({status,ok:status>=200&&status<300,redirected:false,headers:{get:(key)=>key.toLowerCase()==='content-type'?'application/json':null},text:async()=>payload,json:async()=>JSON.parse(payload)});
 };
 const call=(kind,params={})=>new Promise((resolve,reject)=>{
   const id=String(++seq), timer=setTimeout(()=>{waiting.delete(id);reject(Error('Native request timed out'));},['notificationSet','personalToggle'].includes(kind)?90000:16000);
   waiting.set(id,{resolve,reject,timer});
   handler.postMessage({id,kind,...params});
 });
 window.FurinNative=Object.freeze({capabilities:()=>call('capabilities'),fetchPresentationHTML:()=>call('fetchPresentationHTML'),notificationFilterSet:excluded=>call('notificationFilterSet',{excluded}),fetchJSON:path=>call('fetchJSON',{path}),acceptSchedule:(generatedAt,newChanges,changeTargets)=>call('acceptSchedule',{generatedAt,newChanges,changeTargets}),addCalendarEvent:eventId=>call('calendarEvent',{eventId}),notificationState:()=>call('notificationState'),notificationSet:(notificationKind,enabled)=>call('notificationSet',{notificationKind,enabled}),personalState:eventId=>call('personalState',{eventId}),personalToggle:eventId=>call('personalToggle',{eventId})});
 document.documentElement.dataset.furinNative='true';
 // Appearance is a finite local UI signal from the bundled page, never remote code.
 const root=document.documentElement;let sent;
 const syncAppearance=()=>{
   const mode=['intro','leaving','loading','fading'].includes(root.dataset.furinLaunch)
     ?'launch':root.dataset.theme==='dark'?'dark':'light';
   let explicit=false;try{explicit=['light','dark'].includes(localStorage.getItem('furin-appearance-v1'));}catch{}
   const key=mode+':'+explicit;if(key===sent)return;sent=key;
   call('appearance',{mode,explicit}).then(r=>{if(!r.ok&&sent===key)sent=undefined;}).catch(()=>{if(sent===key)sent=undefined;});
 };
 new MutationObserver(syncAppearance).observe(root,{attributes:true,attributeFilter:['data-theme','data-furin-launch']});
 syncAppearance();
})();
