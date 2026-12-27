"use strict";
const $=(s,p=document)=>p.querySelector(s);
const languageSelect=$("#site-language");
const supported=Object.keys(dict);
function pickLanguage(seed){const low=String(seed||'').toLowerCase();if(low.startsWith('pt'))return 'pt-br';if(supported.includes(low))return low;const base=low.split('-')[0];return supported.includes(base)?base:'en'}
let lang=pickLanguage(document.documentElement.lang);
const localePath=(l)=>l==='hu'?'/sonivarra-audio/':'/sonivarra-audio/'+l+'/';
let filter='all';
const catalog=$("#catalog"),dialog=$("#product-dialog"),videoGallery=$("#video-gallery");
function element(tag,className,txt){let e=document.createElement(tag);if(className)e.className=className;if(txt!==undefined)e.textContent=txt;return e}
function downloadButton(product,platform='windows'){
 const p=platform==='linux'?product.linux:product;const label=platform==='linux'?'Linux x64':'Windows x64';
 if(!p?.file){const b=element('button','button primary',label);b.disabled=true;return b}
 const a=element('a','button primary platform-button',label);a.href='https://github.com/tomszojer9-dev/sonivarra-audio/releases/download/v1.0/'+p.file;a.download=p.file;a.setAttribute('aria-label',dict[lang].download+' Sonivarra '+product.name+' '+label);return a;
}
function platformButtons(product){const group=element('div','platform-buttons');group.append(downloadButton(product),downloadButton(product,'linux'));return group}
function videoPreviewLink(product){const a=element('a','button secondary',dict[lang].videoLink);a.href='#soundlab-'+product.id;a.setAttribute('aria-label',dict[lang].videoLink+' · Sonivarra '+product.name);return a}
function showDetails(product){
 const d=product[lang],t=dict[lang],c=$("#dialog-content");c.replaceChildren();let top=element('div','eyebrow dialog-eyebrow',d.type+' · '+t.build+' v'+product.version);let h=element('h2',null,'Sonivarra '+product.name);h.id='dialog-title';let p=element('p',null,d.desc),ul=element('ul');d.features.forEach(f=>ul.append(element('li',null,f)));
 const note=element('p','note',d.note),hash=element('span','dialog-hash','Windows '+t.hash+': '+product.hash),video=videoPreviewLink(product);video.addEventListener('click',()=>dialog.close());
 c.append(top,h,p,ul,note,platformButtons(product),hash,element('span','dialog-hash','Linux SHA-256: '+product.linux.hash),video);$('.close',dialog).setAttribute('aria-label',t.close);if(!dialog.open)dialog.showModal();
}
function renderCatalog(){
 const t=dict[lang];catalog.replaceChildren();
 products.filter(p=>filter==='all'||p.kind===filter).forEach(p=>{
  const d=p[lang],a=element('article','card');a.dataset.product=p.id;
  const visual=element('div','card-visual'),img=element('img');img.src='/sonivarra-audio/assets/'+p.image;img.alt='Sonivarra '+p.name+' — '+(p.visual==='screen'?t.screenshot:p.visual==='art'?t.art:t.illustration);visual.append(img,element('span','visual-label',p.visual==='screen'?t.screenshot:p.visual==='art'?t.art:t.illustration));
  const main=element('div','card-main'),row=element('div','card-tagline');row.append(element('span',null,d.type),element('span','free',t.free));
  const h=element('h3'),nameLink=element('a',null,'Sonivarra '+p.name);nameLink.href=localePath(lang)+'plugins/'+p.id+'/';h.append(nameLink);const desc=element('p','card-description',d.desc),tags=element('ul','tags');d.tags.forEach(x=>tags.append(element('li',null,x)));
  const meta=element('div','card-meta');meta.append(element('span',null,'VST3 · Win / Linux x64'),element('span',null,'v'+p.version));
  const buttons=element('div','card-buttons'),actions=element('div','card-actions'),detail=element('a','button secondary',t.details);detail.href=localePath(lang)+'plugins/'+p.id+'/';detail.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();showDetails(p)}});actions.append(detail,videoPreviewLink(p));buttons.append(platformButtons(p),actions);main.append(row,h,desc,tags,meta,buttons,element('p','note',t.test));a.append(visual,main);catalog.append(a);
 });
}
function renderVideos(){
 const t=dict[lang];videoGallery.replaceChildren();
 for(const v of videos){
  const p=products.find(p=>p.id===v.id),d=v[lang],card=element('article','video-card');card.id='soundlab-'+v.id;
  const art=element(videoUrls[v.id]?'a':'div','video-art'),img=element('img');if(videoUrls[v.id]){art.href=videoUrls[v.id];art.target='_blank';art.rel='noopener noreferrer';art.setAttribute('aria-label',t.videoWatch+' · Sonivarra '+p.name)}img.src='/sonivarra-audio/assets/'+v.image;img.alt='Sonivarra '+p.name+' · '+t.videoPreviewAlt;img.width=1280;img.height=720;img.loading='lazy';img.decoding='async';const dur=element('span','video-time',v.duration);dur.setAttribute('aria-label',t.videoDuration+': '+v.duration);art.append(img,dur);if(videoUrls[v.id]){const play=element('span','video-play-mark');play.setAttribute('aria-hidden','true');art.append(play)}
  const main=element('div','video-main'),h=element('h3',null,'Sonivarra '+p.name+' '+p.version),tag=element('p','video-tagline',d.title),desc=element('p','video-summary',d.desc),language=element('p','video-language',t.videoLanguage);
  let action;if(videoUrls[v.id]){action=element('a','video-availability ready',t.videoWatch);action.href=videoUrls[v.id];action.target='_blank';action.rel='noopener noreferrer';action.setAttribute('aria-label',t.videoWatch+' · Sonivarra '+p.name)}else action=element('span','video-availability',t.videoComing);
  main.append(h,tag,desc,language,action);card.append(art,main);videoGallery.append(card);
 }
 $('#video-status').hidden=videos.every(v=>Boolean(videoUrls[v.id]));
}
function updateLanguage(next){
 lang=pickLanguage(next);document.documentElement.lang=lang==='pt-br'?'pt-BR':lang;const t=dict[lang];
 try{localStorage.setItem('sonivarra-language',lang)}catch(e){}
 document.querySelectorAll('[data-t]').forEach(n=>{const v=t[n.dataset.t];if(v!==undefined){if(n.dataset.t==='title')n.innerHTML=v;else n.textContent=v}});
 document.querySelectorAll('[data-ta]').forEach(n=>{const v=t[n.dataset.ta];if(v!==undefined)n.setAttribute('aria-label',v)});
 document.querySelectorAll('[data-t-alt]').forEach(n=>{const v=t[n.dataset.tAlt];if(v!==undefined)n.alt=v});
 // Document metadata is statically localized and remains stable for crawlers.
 languageSelect.value=lang;renderCatalog();renderVideos();
}
for(const b of document.querySelectorAll('[data-filter]'))b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderCatalog()});
languageSelect.addEventListener('change',()=>{const next=pickLanguage(languageSelect.value);try{localStorage.setItem('sonivarra-language',next)}catch(e){} location.href=localePath(next)+location.hash});
$('.close',dialog).addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
updateLanguage(lang);
