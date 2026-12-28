const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/sql-wasm-browser-C7lUk-cK.js","assets/rolldown-runtime-DUjHZjTj.js","assets/pdfjs-vendor-DEJtCejc.js"])))=>i.map(i=>d[i]);
import{o as e}from"./rolldown-runtime-DUjHZjTj.js";import{a as t,i as n,n as r,r as i}from"./browser-CpGm-U8n.js";import{t as a}from"./preload-helper-DdBB-4Xk.js";var o=``,s=0x18e23f14fe9,c=0x18e23f14fea,l=0x18e23f153d1,u=null;async function d(){return u||=a(()=>import(`./sql-wasm-browser-C7lUk-cK.js`).then(t=>e(t.default,1)).then(e=>(0,e.default)(typeof process<`u`&&process.versions&&process.versions.node&&typeof window>`u`?void 0:{locateFile:e=>e.endsWith(`.wasm`)?`/sql-wasm.wasm`:e})),__vite__mapDeps([0,1,2]))}function f(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function p(e){return e.replace(/<br\s*\/?>/gi,`
`).replace(/<\/(p|div|li|tr)>/gi,`
`).replace(/<[^>]+>/g,``).replace(/&nbsp;/gi,` `).replace(/&lt;/gi,`<`).replace(/&gt;/gi,`>`).replace(/&quot;/gi,`"`).replace(/&#39;/gi,`'`).replace(/&amp;/gi,`&`).replace(/\n{3,}/g,`

`).trim()}var m=new Set([`png`,`jpg`,`webp`,`gif`]),h=5e3,g=16777216,_=67108864;function v(e){return!!e&&typeof e==`object`&&!Array.isArray(e)}function y(e){let t=e.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);if(!t)return null;let n=t[1].toLowerCase(),r=n===`jpeg`?`jpg`:n;if(!m.has(r))return null;let i=typeof atob==`function`?atob(t[2]):Buffer.from(t[2],`base64`).toString(`binary`),a=new Uint8Array(i.length);for(let e=0;e<i.length;e++)a[e]=i.charCodeAt(e);return{bytes:a,ext:r}}function b(e,t){let n=t.toLowerCase(),r=n.endsWith(`.webp`)?`image/webp`:n.endsWith(`.jpg`)||n.endsWith(`.jpeg`)?`image/jpeg`:n.endsWith(`.gif`)?`image/gif`:n.endsWith(`.png`)?`image/png`:null;if(!r)return null;let i=``;if(typeof Buffer<`u`)i=Buffer.from(e).toString(`base64`);else{let t=``,n=32768;for(let r=0;r<e.length;r+=n)t+=String.fromCharCode(...e.subarray(r,r+n));i=btoa(t)}return`data:${r};base64,${i}`}function x(e){return((Number.isFinite(e)?Math.max(0,Math.min(1,e)):0)*100).toFixed(2)}function S(e,t){return`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${e.map(e=>{let n=!t||e.id===t,r=n?`#D97706`:`#334155`,i=n?`0.96`:`0.88`;return`<rect x="${x(e.x)}" y="${x(e.y)}" width="${x(e.width)}" height="${x(e.height)}" rx="1.2" fill="${r}" fill-opacity="${i}" stroke="#1E293B" stroke-width="0.6"/>`}).join(``)}</svg>`}function C(e){let t=0;for(let n=0;n<e.length;n++)t=(t<<5)-t+e.charCodeAt(n)|0;return Math.abs(t)}function w(e){return/\{\{c\d+::[^}]+\}\}/i.test(e)}function T(e){return(e.replace(/[^A-Za-z0-9]/g,``).slice(0,10)||`vade000001`).padEnd(10,`0`)}function E(e){e.run(`
    CREATE TABLE col (
      id integer primary key,
      crt integer not null,
      mod integer not null,
      scm integer not null,
      ver integer not null,
      dty integer not null,
      usn integer not null,
      ls integer not null,
      conf text not null,
      models text not null,
      decks text not null,
      dconf text not null,
      tags text not null
    );
    CREATE TABLE notes (
      id integer primary key,
      guid text not null,
      mid integer not null,
      mod integer not null,
      usn integer not null,
      tags text not null,
      flds text not null,
      sfld text not null,
      csum integer not null,
      flags integer not null,
      data text not null
    );
    CREATE TABLE cards (
      id integer primary key,
      nid integer not null,
      did integer not null,
      ord integer not null,
      mod integer not null,
      usn integer not null,
      type integer not null,
      queue integer not null,
      due integer not null,
      ivl integer not null,
      factor integer not null,
      reps integer not null,
      lapses integer not null,
      left integer not null,
      odue integer not null,
      odid integer not null,
      flags integer not null,
      data text not null
    );
    CREATE TABLE revlog (
      id integer primary key,
      cid integer not null,
      usn integer not null,
      ease integer not null,
      ivl integer not null,
      lastIvl integer not null,
      factor integer not null,
      time integer not null,
      type integer not null
    );
    CREATE TABLE graves (
      usn integer not null,
      oid integer not null,
      type integer not null
    );
  `)}async function D(e){let n=new(await(d())).Database,r=Math.floor(Date.now()/1e3),a=e.deckName?.trim()||`Vade Clinical Recall`;try{E(n);let u={id:s,name:`Vade Basic`,type:0,mod:r,usn:-1,sortf:0,did:l,tmpls:[{name:`Card 1`,ord:0,qfmt:`<div dir="auto">{{Front}}</div>`,afmt:`{{FrontSide}}<hr id="answer"><div dir="auto">{{Back}}</div>`,did:null,bqfmt:``,bafmt:``}],flds:[{name:`Front`,ord:0,sticky:!1,rtl:!1,font:`Arial`,size:18},{name:`Back`,ord:1,sticky:!1,rtl:!1,font:`Arial`,size:18}],css:`.card{font-family:sans-serif;font-size:18px;text-align:start;unicode-bidi:plaintext;color:#111;background:#fff;line-height:1.5;}`,latexPre:``,latexPost:``,req:[[0,`all`,[0]]],tags:[],vers:[]},d={id:c,name:`Vade Cloze`,type:1,mod:r,usn:-1,sortf:0,did:l,tmpls:[{name:`Cloze`,ord:0,qfmt:`<div dir="auto">{{cloze:Text}}</div>`,afmt:`<div dir="auto">{{cloze:Text}}</div><br><br><div dir="auto">{{Extra}}</div>`,did:null,bqfmt:``,bafmt:``}],flds:[{name:`Text`,ord:0,sticky:!1,rtl:!1,font:`Arial`,size:18},{name:`Extra`,ord:1,sticky:!1,rtl:!1,font:`Arial`,size:16}],css:`.card{font-family:sans-serif;font-size:18px;text-align:start;unicode-bidi:plaintext;color:#111;background:#fff;line-height:1.5;}.cloze{font-weight:bold;color:#1e4d45;}`,latexPre:``,latexPost:``,req:[[0,`any`,[0]]],tags:[],vers:[]},m={[String(s)]:u,[String(c)]:d},h={1:{id:1,name:`Default`,mod:r,usn:0,lrnToday:[0,0],revToday:[0,0],newToday:[0,0],timeToday:[0,0],collapsed:!1,desc:``,dyn:0,conf:1},[String(l)]:{id:l,name:a,mod:r,usn:-1,lrnToday:[0,0],revToday:[0,0],newToday:[0,0],timeToday:[0,0],collapsed:!1,desc:`Exported from Vade Clinical Reader`,dyn:0,conf:1}},g={1:{id:1,name:`Default`,replayq:!0,lapse:{leechFails:8,minInt:1,delays:[10],leechAction:0,mult:0},rev:{perDay:200,ease4:1.3,fuzz:.05,minSpace:1,ivlFct:1,maxIvl:36500},timer:0,maxTaken:60,usn:0,new:{perDay:20,delays:[1,10],separate:!0,ints:[1,4,7],initialFactor:2500,order:1},mod:r,autoplay:!0}},_={nextPos:1,estTimes:!0,activeDecks:[l],sortType:`noteFld`,timeLim:0,sortBackwards:!1,addToCur:!0,curDeck:l,newBury:!0,newSpread:0,dueCounts:!0,curModel:String(s),collapseTime:1200};n.run(`INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags)
       VALUES (1, ?, ?, ?, 11, 0, -1, 0, ?, ?, ?, ?, '{}')`,[r,r*1e3,r*1e3,JSON.stringify(_),JSON.stringify(m),JSON.stringify(h),JSON.stringify(g)]);let v={},b={},x=0,D=Date.now();for(let t=0;t<e.cards.length;t++){let i=e.cards[t],a=D+t*2,u=D+t*2+1,d=w(i.front)?c:s,m=f(i.front).replace(/\n/g,`<br>`),h=f(i.back).replace(/\n/g,`<br>`),g=i.imageDataUrl??(e.resolveCardImageDataUrl?await e.resolveCardImageDataUrl(i):null);if(g){let e=y(g);if(e){let n=`vade_${t}_${C(i.id)}.${e.ext}`;v[String(x)]=e.bytes,b[String(x)]=n,x++;let r=f(n);i.occlusionMasks&&i.occlusionMasks.length>0?(m=`<div style="position:relative;display:inline-block;max-width:100%"><img src="${r}" style="display:block;max-width:100%;height:auto"/>${S(i.occlusionMasks,i.activeOcclusionMaskId)}</div><div>${m}</div>`,h=`<img src="${r}" style="max-width:100%;height:auto"/><div>${h}</div>`):m=`<img src="${r}" style="max-width:100%;height:auto"/><div>${m}</div>`}}let _=[i.bookTitle,i.topicTitle,i.pageNumber?`p. ${i.pageNumber}`:``].filter(Boolean).join(` · `);_&&(h+=`<div style="margin-top:10px;font-size:12px;color:#64748b">${f(_)}</div>`);let E=`${m}${o}${h}`,O=p(m).slice(0,120)||`Vade card`,k=i.topicTitle?i.topicTitle.toLowerCase().replace(/[^a-z0-9]+/g,`_`).replace(/^_|_$/g,``).slice(0,28):``,A=k?` vade ${k} `:` vade `;n.run(`INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data)
         VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, '')`,[a,T(i.id),d,r,A,E,O,C(O)]);let j=Math.max(0,Math.round(i.stabilityDays||0)),M=i.reps>0?2:0,N=Math.round(Math.max(1300,Math.min(3500,2500-(i.difficulty-5)*150)));n.run(`INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data)
         VALUES (?, ?, ?, 0, ?, -1, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, '')`,[u,a,l,r,M,M,t+1,j,N,i.reps||0,i.lapses||0])}v[`collection.anki2`]=n.export(),v.media=i(JSON.stringify(b));let O=t(v,{level:6}),k=a.toLowerCase().replace(/[^a-z0-9]+/g,`-`).replace(/^-|-$/g,``)||`vade-deck`;return{bytes:O,exportedCount:e.cards.length,mediaCount:x,fileName:`${k}.apkg`}}finally{n.close()}}async function O(e,t){let i=t?.nowMs??Date.now(),a=0,s=0,c=n(e,{filter:e=>{if(a>=h)return!1;let t=typeof e.originalSize==`number`&&e.originalSize>=0?e.originalSize:0;return t>g||s+t>_?!1:(a+=1,s+=t,!0)}}),l=c[`collection.anki21`]??c[`collection.anki2`];if(!l)throw Error(`This file does not contain a valid Anki SQLite collection (collection.anki2).`);let u={};if(c.media)try{let e=JSON.parse(r(c.media));if(v(e))for(let[t,n]of Object.entries(e))t!==`__proto__`&&t!==`constructor`&&t!==`prototype`&&typeof n==`string`&&n.trim().length>0&&(u[t]=n)}catch{u={}}let f=new Map;for(let[e,t]of Object.entries(u)){let n=c[e];n&&t&&f.set(t,n)}let m=new(await(d())).Database(l);try{let e=t?.fallbackDeckName?.trim()||`Imported Anki Deck`;try{let t=m.exec(`SELECT decks FROM col LIMIT 1`)[0]?.values?.[0]?.[0];if(typeof t==`string`){let n=JSON.parse(t),r=Object.values(n).find(e=>e?.name&&e.name!==`Default`);r?.name&&(e=r.name)}}catch{}let n=m.exec(`SELECT id, flds, tags FROM notes`)[0]?.values??[],r=[],a=0,s=`anki_${C(e).toString(36)}`;for(let t=0;t<n.length;t++){let c=n[t],l=(typeof c[1]==`string`?c[1]:``).split(o),u=l[0]??``,d=l[1]??``,m=u.match(/<img[^>]+src=["']([^"']+)["']/i)??d.match(/<img[^>]+src=["']([^"']+)["']/i),h;if(m?.[1]){let e=f.get(m[1]);e&&e.byteLength<=4194304&&(h=b(e,m[1])??void 0)}let g=p(u),_=p(d);!g&&!h?a++:r.push({id:`anki_card_${i}_${t}_${Math.random().toString(36).slice(2,6)}`,bookId:s,bookTitle:e,topicId:`${s}_imported`,topicTitle:e,pageNumber:1,front:g||`Image card`,back:_||(w(g)?``:`Review details in Anki`),...h?{imageDataUrl:h}:void 0,createdAt:i+t,stabilityDays:0,difficulty:5,reps:0,lapses:0,dueAt:i})}return{cards:r,deckName:e,skippedCount:a,mediaCount:f.size}}finally{m.close()}}function k(e,t,n=`application/octet-stream`){let r=new Uint8Array(e.byteLength);r.set(e);let i=new Blob([r],{type:n}),a=URL.createObjectURL(i),o=document.createElement(`a`);o.href=a,o.download=t,document.body.appendChild(o),o.click(),o.remove(),window.setTimeout(()=>URL.revokeObjectURL(a),1e3)}export{D as exportCardsToApkg,O as importCardsFromApkg,k as triggerBinaryDownload};