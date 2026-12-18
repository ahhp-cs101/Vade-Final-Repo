const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/__vite-browser-external_node_fs-DLWqWtXB.js","assets/rolldown-runtime-BrVfq_k5.js","assets/__vite-browser-external_node_path-D5AhKv64.js","assets/sql-wasm-browser-BhoVzcAV.js","assets/sqljs-vendor-BYSZg0Lc.js","assets/mupdf-vendor-WvsQ7BLI.js"])))=>i.map(i=>d[i]);
import{r as e}from"./rolldown-runtime-BrVfq_k5.js";import{a as t,i as n,n as r,r as i}from"./browser-BHTyx8Ig.js";import{a,c as o,o as s}from"./smartClozeEngine-CElHnSHH.js";import{V as c}from"./mupdf-vendor-WvsQ7BLI.js";var l=1710000001001,u=1710000001002,d=1710000002001,f=``,p=null;async function m(){if(typeof process<`u`&&process.versions?.node)try{let t=await c(()=>import(`./__vite-browser-external_node_fs-DLWqWtXB.js`).then(t=>e(t.default,1)),__vite__mapDeps([0,1])),n=(await c(()=>import(`./__vite-browser-external_node_path-D5AhKv64.js`).then(t=>e(t.default,1)),__vite__mapDeps([2,1]))).resolve(process.cwd(),`node_modules/sql.js/dist/sql-wasm.wasm`);if(t.existsSync(n))return new Uint8Array(t.readFileSync(n))}catch{}return null}async function h(){return p||=(async()=>{let t=await c(()=>import(`./sql-wasm-browser-BhoVzcAV.js`).then(t=>e(t.default,1)),__vite__mapDeps([3,4,1,5])),n=typeof t.default==`function`?t.default:t.initSqlJs??t.default,r=await m();if(r){let e=new Uint8Array(r.byteLength);return e.set(r),n({wasmBinary:e.buffer})}return n({locateFile:e=>e.endsWith(`.wasm`)?`/sql-wasm.wasm`:`/${e}`})})().catch(e=>{throw p=null,e}),p}function g(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function _(e){return e.replace(/&nbsp;/gi,` `).replace(/&lt;/gi,`<`).replace(/&gt;/gi,`>`).replace(/&quot;/gi,`"`).replace(/&#39;/gi,`'`).replace(/&amp;/gi,`&`).replace(/&#(\d+);/g,(e,t)=>String.fromCharCode(Number(t)||32)).replace(/&#x([0-9a-f]+);/gi,(e,t)=>String.fromCharCode(parseInt(t,16)||32))}function v(e){return g(e.trim()).replace(/\*\*([^*]+)\*\*/g,`<b>$1</b>`).replace(/\*([^*]+)\*/g,`<i>$1</i>`).replace(/`([^`]+)`/g,`<code>$1</code>`).replace(/\r\n?/g,`
`).replace(/\n/g,`<br>`)}function y(e){if(!e)return``;let t=e;return t=t.replace(/<style[\s\S]*?<\/style>/gi,``),t=t.replace(/<script[\s\S]*?<\/script>/gi,``),t=t.replace(/<br\s*\/?>/gi,`
`),t=t.replace(/<\/(?:p|div|h[1-6]|tr)>/gi,`
`),t=t.replace(/<li[^>]*>/gi,`
- `),t=t.replace(/<\/li>/gi,``),t=t.replace(/<(?:b|strong)[^>]*>([\s\S]*?)<\/(?:b|strong)>/gi,`**$1**`),t=t.replace(/<(?:i|em)[^>]*>([\s\S]*?)<\/(?:i|em)>/gi,`*$1*`),t=t.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi,"`$1`"),t=t.replace(/<(?:td|th)[^>]*>/gi,` | `),t=t.replace(/<img[^>]*>/gi,` `),t=t.replace(/<svg[\s\S]*?<\/svg>/gi,` `),t=t.replace(/<[^>]+>/g,``),t=t.replace(/\[sound:[^\]]+\]/gi,``),t=_(t),s(t.split(`
`).map(e=>e.replace(/[ \t]+/g,` `).trim()).join(`
`).replace(/\n{3,}/g,`

`))}function b(e){let t=e.toLowerCase();return t.includes(`png`)?`png`:t.includes(`jpeg`)||t.includes(`jpg`)?`jpg`:t.includes(`gif`)?`gif`:t.includes(`svg`)?`svg`:`webp`}function x(e){let t=e.toLowerCase();return t.endsWith(`.png`)?`image/png`:t.endsWith(`.jpg`)||t.endsWith(`.jpeg`)?`image/jpeg`:t.endsWith(`.gif`)?`image/gif`:t.endsWith(`.svg`)?`image/svg+xml`:t.endsWith(`.webp`)?`image/webp`:`image/png`}function S(e){let t=e.match(/^data:([^;]+);base64,(.+)$/i);if(!t)return null;let n=t[1]||`image/png`,r=t[2];if(typeof Buffer<`u`)return{bytes:new Uint8Array(Buffer.from(r,`base64`)),mimeType:n};let i=atob(r),a=new Uint8Array(i.length);for(let e=0;e<i.length;e+=1)a[e]=i.charCodeAt(e);return{bytes:a,mimeType:n}}function C(e){let t=2166136261;for(let n=0;n<e.length;n+=1)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function w(e){return e.trim().replace(/\s+/g,`_`).replace(/[^a-zA-Z0-9_:/-]/g,``)}function T(e){let t=new Set,n=/\{\{c(\d+)::[^}]+\}\}/gi,r;for(;(r=n.exec(e))!==null;){let e=parseInt(r[1],10);Number.isFinite(e)&&e>=1&&t.add(e-1)}return t.size>0?Array.from(t).sort((e,t)=>e-t):[0]}function E(e,t,n,r){let i=g(JSON.stringify({masks:t,activeMaskId:n??null})),a=t.map(e=>{let t=(e.x*1e3).toFixed(1),i=(e.y*1e3).toFixed(1),a=(e.width*1e3).toFixed(1),o=(e.height*1e3).toFixed(1),s=!n||e.id===n;return r?`<rect x="${t}" y="${i}" width="${a}" height="${o}" fill="rgba(16,185,129,0.14)" stroke="#059669" stroke-width="5" />`:s?`<rect x="${t}" y="${i}" width="${a}" height="${o}" fill="#E11D48" stroke="#9F1239" stroke-width="4" />`:`<rect x="${t}" y="${i}" width="${a}" height="${o}" fill="#F59E0B" stroke="#B45309" stroke-width="3" />`}).join(``);return`<div class="vade-io-wrap" data-vade-io="${i}" style="position:relative;display:inline-block;max-width:100%;"><img src="${g(e)}" style="display:block;max-width:100%;height:auto;" /><svg class="vade-io-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${a}</svg></div>`}async function D(e){let n=new(await(h())).Database,r=Math.floor(Date.now()/1e3),s=Date.now(),c=e.deckName.trim()||`Vade Clinical Deck`,p={},m={},_=0;try{n.run(`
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
        sfld integer not null,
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
    `);let h=`.card { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 18px; line-height: 1.5; text-align: left; color: #14191f; background: #ffffff; padding: 16px; }
.cloze { font-weight: 700; color: #0f766e; }
.vade-source { margin-top: 14px; font-size: 12px; color: #64748b; }
img { max-width: 100%; height: auto; border-radius: 6px; }`,y={[String(l)]:{id:l,name:`Vade Clinical Basic`,type:0,mod:r,usn:-1,sortf:0,did:d,tmpls:[{name:`Card 1`,ord:0,qfmt:`{{Front}}{{#Source}}<div class="vade-source">{{Source}}</div>{{/Source}}`,afmt:`{{FrontSide}}<hr id="answer">{{Back}}`,bqfmt:``,bafmt:``,did:null}],flds:[{name:`Front`,ord:0,sticky:!1,rtl:!1,font:`Arial`,size:18,media:[]},{name:`Back`,ord:1,sticky:!1,rtl:!1,font:`Arial`,size:18,media:[]},{name:`Source`,ord:2,sticky:!1,rtl:!1,font:`Arial`,size:14,media:[]}],css:h,latexPre:``,latexPost:``,req:[[0,`all`,[0]]],tags:[],vers:[]},[String(u)]:{id:u,name:`Vade Clinical Cloze`,type:1,mod:r,usn:-1,sortf:0,did:d,tmpls:[{name:`Cloze`,ord:0,qfmt:`{{cloze:Text}}{{#Source}}<div class="vade-source">{{Source}}</div>{{/Source}}`,afmt:`{{cloze:Text}}<br><br>{{Back Extra}}`,bqfmt:``,bafmt:``,did:null}],flds:[{name:`Text`,ord:0,sticky:!1,rtl:!1,font:`Arial`,size:18,media:[]},{name:`Back Extra`,ord:1,sticky:!1,rtl:!1,font:`Arial`,size:18,media:[]},{name:`Source`,ord:2,sticky:!1,rtl:!1,font:`Arial`,size:14,media:[]}],css:h,latexPre:``,latexPost:``,req:[[0,`all`,[0]]],tags:[],vers:[]}},x={1:{id:1,name:`Default`,mod:r,usn:-1,lrnToday:[0,0],revToday:[0,0],newToday:[0,0],timeToday:[0,0],collapsed:!1,browserCollapsed:!1,desc:``,dyn:0,conf:1,extendNew:10,extendRev:50},[String(d)]:{id:d,name:c,mod:r,usn:-1,lrnToday:[0,0],revToday:[0,0],newToday:[0,0],timeToday:[0,0],collapsed:!1,browserCollapsed:!1,desc:`Exported from Vade Spaced Recall`,dyn:0,conf:1,extendNew:10,extendRev:50}},D={1:{id:1,name:`Default`,mod:r,usn:0,maxTaken:60,autoplay:!0,timer:0,replayq:!0,new:{bury:!0,delays:[1,10],initialFactor:2500,ints:[1,4,7],order:1,perDay:20},rev:{bury:!0,ease4:1.3,fuzz:.05,ivlFct:1,maxIvl:36500,minSpace:1,perDay:200},lapse:{delays:[10],leechAction:0,leechFails:8,minInt:1,mult:0}}},O={activeDecks:[d],curDeck:d,newSpread:0,collapseTime:1200,timeLim:0,estTimes:!0,dueCounts:!0,curModel:String(l),nextPos:e.cards.length+1,sortType:`noteFld`,sortBackwards:!1,addToCur:!0};n.run(`INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags)
       VALUES (1, ?, ?, ?, 11, 0, -1, 0, ?, ?, ?, ?, '{}')`,[r,s,s,JSON.stringify(O),JSON.stringify(y),JSON.stringify(x),JSON.stringify(D)]);let k=n.prepare(`INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data)
       VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, '')`),A=n.prepare(`INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data)
       VALUES (?, ?, ?, ?, ?, -1, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, '')`),j=1;for(let t=0;t<e.cards.length;t+=1){let n=e.cards[t],i=s+t*10+1,c=null;if(n.imageBlobId){let r=await e.getImageBlob(n.imageBlobId);if(r){let e=new Uint8Array(await r.arrayBuffer()),n=b(r.type||`image/webp`);c=`vade_diagram_${t+1}.${n}`;let i=String(_);_+=1,p[i]=c,m[i]=e}}else if(n.imageDataUrl){let e=S(n.imageDataUrl);if(e){let n=b(e.mimeType);c=`vade_diagram_${t+1}.${n}`;let r=String(_);_+=1,p[r]=c,m[r]=e.bytes}}let h=a(n.front),y=h?u:l,x=v(n.front),D=v(n.back);if(c){let e=n.occlusionMasks??[];if(e.length>0&&!h)x=`${x?`${x}<br><br>`:``}${E(c,e,n.activeOcclusionMaskId,!1)}`,D=`${E(c,e,n.activeOcclusionMaskId,!0)}${D?`<br><br>${D}`:``}`;else{let e=`<br><br><img src="${g(c)}" />`;h?D=`${D}${e}`:x=`${x}${e}`}}let O=`${n.bookTitle} · ${n.topicTitle}${n.bookId===`__study_note__`?` · Study Note`:n.pageNumber>0?` · p. ${n.pageNumber}`:``}`,M=`${x}${f}${D}${f}${g(O)}`,N=o(n.front).slice(0,120),P=C(N),F=[w(n.bookTitle),w(n.topicTitle),n.occlusionMasks?.length?`vade_occlusion`:``].filter(Boolean),I=F.length>0?` ${F.join(` `)} `:``,L=`vade_${n.id.replace(/[^a-zA-Z0-9_-]/g,``)}`.slice(0,64);k.run([i,L,y,r,I,M,N,P]);let R=h?T(n.front):[0],z=n.reps>0,B=z?Math.max(1,Math.round(n.stabilityDays)):0,V=Math.max(1300,Math.min(3e3,Math.round((11-n.difficulty)*250+1300))),H=Math.max(0,Math.round((n.dueAt-s)/864e5));for(let e of R)A.run([s+j*10+2,i,d,e,r,z?2:0,z?2:0,z?H:j,B,V,n.reps,n.lapses]),j+=1}return k.free(),A.free(),m[`collection.anki2`]=n.export(),m.media=i(JSON.stringify(p)),t(m,{level:6})}finally{n.close()}}function O(e){let t=e.match(/data-vade-io=(?:"([^"]+)"|'([^']+)')/i);if(!t)return null;let n=_(t[1]??t[2]??``);try{let e=JSON.parse(n);return!Array.isArray(e.masks)||e.masks.length===0?null:{masks:e.masks,activeMaskId:e.activeMaskId||void 0}}catch{return null}}function k(e){let t=[],n=/<img[^>]+src=(?:"([^"]+)"|'([^']+)')/gi,r;for(;(r=n.exec(e))!==null;){let e=_(r[1]??r[2]??``).trim();e&&t.push(e)}return t}function A(e){let t=r(e),n=1e3,i=1e3,a=t.match(/viewBox=["']\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*["']/i);if(a)n=Math.max(1,parseFloat(a[3])||1e3),i=Math.max(1,parseFloat(a[4])||1e3);else{let e=t.match(/\bwidth=["']([\d.]+)/i),r=t.match(/\bheight=["']([\d.]+)/i);e&&r&&(n=Math.max(1,parseFloat(e[1])||1e3),i=Math.max(1,parseFloat(r[1])||1e3))}let o=[],s=/<rect\b([^>]*)>/gi,c,l=1;for(;(c=s.exec(t))!==null;){let e=c[1],t=parseFloat(e.match(/\bx=["']([\d.-]+)/i)?.[1]??`0`),r=parseFloat(e.match(/\by=["']([\d.-]+)/i)?.[1]??`0`),a=parseFloat(e.match(/\bwidth=["']([\d.-]+)/i)?.[1]??`0`),s=parseFloat(e.match(/\bheight=["']([\d.-]+)/i)?.[1]??`0`);a<=0||s<=0||(o.push({id:`anki_io_${l}`,x:Math.max(0,Math.min(1,t/n)),y:Math.max(0,Math.min(1,r/i)),width:Math.max(.01,Math.min(1,a/n)),height:Math.max(.01,Math.min(1,s/i))}),l+=1)}return o}function j(e,t,n){return`${o(e).toLowerCase().replace(/\s+/g,` `).trim()}||${o(t).toLowerCase().replace(/\s+/g,` `).trim()}||${n?.toLowerCase()??``}`}async function M(e,t){let i=n(e),s=i[`collection.anki21`]??i[`collection.anki2`];if(!s)throw i[`collection.anki21b`]?Error(`This .apkg uses Anki 2.1.50+ compressed (zstd) packaging. In Anki Desktop, re-export with "Support older Anki versions" checked.`):Error(`Invalid .apkg archive: missing collection.anki2 database.`);let c=new Map,l=i.media;if(l)try{let e=JSON.parse(r(l));for(let[t,n]of Object.entries(e)){let e=i[t];e&&n&&c.set(n,{fileName:n,mimeType:x(n),bytes:e})}}catch{}let u=new(await(h())).Database(s);try{let e=u.exec(`SELECT models, decks FROM col LIMIT 1`),n=String(e[0]?.values[0]?.[0]??`{}`),r=String(e[0]?.values[0]?.[1]??`{}`),s=JSON.parse(n),l=JSON.parse(r),d=new Map,p=t?.fallbackBookTitle??`Anki Imported Deck`;for(let[e,t]of Object.entries(l))t?.name&&(d.set(e,t.name),e!==`1`&&p===`Anki Imported Deck`&&(p=t.name));let m=u.exec(`
      SELECT
        n.id,
        n.mid,
        n.flds,
        n.tags,
        c.did,
        c.ord
      FROM notes n
      LEFT JOIN cards c ON c.nid = n.id
      GROUP BY n.id
      ORDER BY n.id ASC
    `)[0]?.values??[];if(m.length===0&&i[`collection.anki21b`])throw Error(`This .apkg contains zstd-compressed Anki 2.1.50+ data. Re-export from Anki with "Support older Anki versions" enabled.`);let h=new Set((t?.existingCards??[]).map(e=>j(e.front,e.back))),g=[],_=0;for(let e of m){let t=String(e[1]??``),n=String(e[2]??``),r=String(e[3]??``).trim(),i=String(e[4]??`1`),l=s[t],u=n.split(f),m=d.get(i)||p,v=l?.name||`Anki Note`,b=l?.type===1||u.some(e=>a(e)),x=u[0]??``,S=u.slice(1).filter(Boolean).join(`

`),C=(l?.flds??[]).map(e=>(e.name??``).toLowerCase()),w=C.findIndex(e=>e===`image`),T=C.findIndex(e=>e===`source`),E=u.map((e,t)=>t).filter(e=>e>0&&e!==T&&e!==w);if(w>=0&&u[w]){let e=C.findIndex(e=>e===`header`),t=C.findIndex(e=>e===`extra`||e===`remarks`);x=[u[e],u[w]].filter(Boolean).join(`
`),S=[u[t]].filter(Boolean).join(`
`)}else S=E.map(e=>u[e]).filter(Boolean).join(`

`);let D=T>=0&&u[T]?y(u[T]):``,M=O(x)??O(S),N=[...k(x),...k(S)],P,F=[];for(let e of N){let t=c.get(e);t&&(t.mimeType===`image/svg+xml`||e.toLowerCase().endsWith(`.svg`)?F.length===0&&(F=A(t.bytes)):P||=t)}let I=y(x),L=y(S);if(!I&&P&&(I=`Identify the occluded region on the clinical diagram.`),!I&&!L)continue;L||=b?o(I):`See highlighted diagram / context.`;let R=I===`Identify the occluded region on the clinical diagram.`&&L===`See highlighted diagram / context.`,z=j(I,L),B=P?j(I,L,P.fileName):z,V=R?B:z;if(h.has(V)){_+=1;continue}h.add(V);let H=r.split(/\s+/).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`vade_`))[0],U=D?D.split(/\s*·\s*/).map(e=>e.trim()).filter(Boolean):[],W=U[U.length-1]?.match(/^p\.\s*(\d+)$/i),G=W?Math.max(1,parseInt(W[1],10)):1,K=(U.length>=2?U[1]:``)||H||v,q=(U.length>=1&&U[0]!==`Study Note`?U[0]:``)||m,J=M?.masks??(F.length>0?F:void 0);g.push({bookId:`manual`,bookTitle:q,topicId:`anki_import`,topicTitle:K,pageNumber:G,front:I,back:L,...P?{imageAsset:P}:{},...J&&J.length>0?{occlusionMasks:J}:{},...M?.activeMaskId?{activeOcclusionMaskId:M.activeMaskId}:{}})}return{deckName:p,importedCards:g,skippedDuplicateCount:_,mediaCount:c.size,noteCount:m.length}}finally{u.close()}}export{D as exportStudyCardsToApkg,M as importStudyCardsFromApkg,x as inferImageMimeFromFilename,h as loadSqlJs};