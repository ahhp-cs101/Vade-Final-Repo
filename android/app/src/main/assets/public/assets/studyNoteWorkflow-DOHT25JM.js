import{n as e,t}from"./markdownEngine-De9NrvFr.js";var n=80,r=650;function i(e,t,n=t.length,r=t.length){return{noteId:e,entries:[{text:t,selStart:n,selEnd:r,timestampMs:Date.now(),source:`init`}],index:0}}function a(e,t){let i=t.timestampMs??Date.now(),a=e.entries[e.index];if(a&&a.text===t.text){let n=e.entries.slice();return n[e.index]={...a,selStart:t.selStart,selEnd:t.selEnd},{...e,entries:n}}let o={text:t.text,selStart:t.selStart,selEnd:t.selEnd,timestampMs:i,source:t.source};if(a&&e.index===e.entries.length-1&&a.source===`typing`&&t.source===`typing`&&i-a.timestampMs<=r&&Math.abs(t.text.length-a.text.length)<=4&&!t.text.slice(Math.max(0,t.selStart-1),t.selStart).includes(`
`)){let t=e.entries.slice();return t[e.index]=o,{...e,entries:t}}let s=e.entries.slice(0,e.index+1);if(s.push(o),s.length>n){let t=s.length-n,r=s.slice(t);return{...e,entries:r,index:r.length-1}}return{...e,entries:s,index:s.length-1}}function o(e){return e.index>0}function s(e){return e.index>=0&&e.index<e.entries.length-1}function c(e){if(!o(e))return{nextStack:e,snapshot:null};let t=e.index-1;return{nextStack:{...e,index:t},snapshot:e.entries[t]??null}}function l(e){if(!s(e))return{nextStack:e,snapshot:null};let t=e.index+1;return{nextStack:{...e,index:t},snapshot:e.entries[t]??null}}function u(e,t,n,r,i){let a=r.length,o=e.slice(0,t),s=e.slice(t,n),c=e.slice(n);if(s.length>=a*2&&s.startsWith(r)&&s.endsWith(r)&&!(r===`*`&&s.startsWith(`**`)&&s.endsWith(`**`))){let e=s.slice(a,s.length-a);return{nextValue:o+e+c,nextCursorStart:t,nextCursorEnd:t+e.length}}if(o.endsWith(r)&&c.startsWith(r)&&!(r===`*`&&o.endsWith(`**`)&&c.startsWith(`**`)))return{nextValue:o.slice(0,o.length-a)+s+c.slice(a),nextCursorStart:t-a,nextCursorEnd:n-a};let l=s||i;return{nextValue:o+`${r}${l}${r}`+c,nextCursorStart:t+a,nextCursorEnd:t+a+l.length}}function d(e,t,n){let r=e.lastIndexOf(`
`,Math.max(0,t-1))+1,i=n>t&&e[n-1]===`
`?n-1:n,a=e.indexOf(`
`,i),o=a===-1?e.length:a;return{blockStart:r,blockEnd:o,lines:e.slice(r,o).split(`
`)}}function f(e,t,n,r){let{blockStart:i,blockEnd:a,lines:o}=d(e,t,n),s=o[0]??``,c=s.match(/^(\s*)(#{1,6})\s+(.*)$/),l=c?c[1]:s.match(/^(\s*)/)?.[1]??``,u=c?c[2].length:0,f=c?c[3]:s.slice(l.length),p;p=r===`cycle`?u===0?1:u===1?2:u===2?3:0:u===r?0:r;let m=p>0?`${`#`.repeat(p)} `:``,h=`${l}${m}${f}`,g=[h,...o.slice(1)].join(`
`),_=e.slice(0,i)+g+e.slice(a),v=c?l.length+c[2].length+1:l.length,y=l.length+m.length,b=y-v,x=Math.max(i+y,t+b);return{nextValue:_,nextCursorStart:x,nextCursorEnd:n===t?x:Math.max(x,Math.min(i+h.length,n+b))}}function p(e,t,n,r){let{blockStart:i,blockEnd:a,lines:o}=d(e,t,n),{nextLines:s,firstLineDelta:c,totalDelta:l}=r(o),u=s.join(`
`),f=e.slice(0,i)+u+e.slice(a),p=Math.max(i,t+c);return{nextValue:f,nextCursorStart:p,nextCursorEnd:t===n?Math.max(p,n+l):Math.max(p,Math.min(i+u.length,n+l))}}function m(n,r,i,a){let o=Math.max(0,Math.min(n.length,i)),s=Math.max(o,Math.min(n.length,a)),c=n.slice(o,s);switch(r){case`bold`:return u(n,o,s,`**`,`key term`);case`italic`:return u(n,o,s,`*`,`emphasis`);case`strike`:return u(n,o,s,`~~`,`strikethrough`);case`highlight`:return u(n,o,s,`==`,`key point`);case`code`:if(c.includes(`
`)){let e=n.slice(0,o),t=n.slice(s),r=e.length>0&&!e.endsWith(`
`)?`
`:``,i=`${r}\`\`\`\n${c}\n\`\`\`${t.length>0&&!t.startsWith(`
`)?`
`:``}`,a=e.length+r.length+4;return{nextValue:e+i+t,nextCursorStart:a,nextCursorEnd:a+c.length}}return u(n,o,s,"`",`code`);case`math`:if(c.includes(`
`)){let e=n.slice(0,o),t=n.slice(s),r=e.length>0&&!e.endsWith(`
`)?`
`:``,i=`${r}$$\n${c}\n$$${t.length>0&&!t.startsWith(`
`)?`
`:``}`,a=e.length+r.length+3;return{nextValue:e+i+t,nextCursorStart:a,nextCursorEnd:a+c.length}}return u(n,o,s,`$`,`x^2`);case`h1`:return f(n,o,s,1);case`h2`:return f(n,o,s,2);case`h3`:return f(n,o,s,3);case`heading`:return f(n,o,s,`cycle`);case`checklist`:return p(n,o,s,e=>{let t=e.filter(e=>e.trim().length>0),n=t.length>0&&t.every(e=>/^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(e)),r=0,i=0;return{nextLines:e.map((e,t)=>{let a=e;if(n)a=e.replace(/^(\s*)[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/,`$1`);else if(/^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(e))a=e;else if(/^\s*[-*+]\s+/.test(e))a=e.replace(/^(\s*)[-*+]\s+/,`$1- [ ] `);else{let t=e.match(/^(\s*)/)?.[1]??``;a=`${t}- [ ] ${e.slice(t.length)}`}let o=a.length-e.length;return t===0&&(r=o),i+=o,a}),firstLineDelta:r,totalDelta:i}});case`blockquote`:return p(n,o,s,e=>{let t=e.filter(e=>e.trim().length>0),n=t.length>0&&t.every(e=>/^\s*>/.test(e)),r=0,i=0;return{nextLines:e.map((t,a)=>{let o=n?t.replace(/^(\s*)>\s?/,`$1`):t.trim().length===0&&e.length>1?t:`> ${t}`,s=o.length-t.length;return a===0&&(r=s),i+=s,o}),firstLineDelta:r,totalDelta:i}});case`callout`:{if(c.trim().length>0){let e=c.split(`
`).map(e=>`> ${e}`).join(`
`),t=n.slice(0,o),r=n.slice(s),i=t.length===0||t.endsWith(`

`)?``:t.endsWith(`
`)?`
`:`

`,a=`${i}> [!note] Clinical Pearl\n${e}${r.length===0||r.startsWith(`
`)?``:`
`}`,l=t.length+i.length+10;return{nextValue:t+a+r,nextCursorStart:l,nextCursorEnd:l+14}}let t=n.slice(0,o),r=n.slice(s),i=t.length===0||t.endsWith(`

`)?``:t.endsWith(`
`)?`
`:`

`,a=r.length===0||r.startsWith(`
`)?``:`
`,l=`${i}${e}${a}`,u=t.length+i.length+10;return{nextValue:t+l+r,nextCursorStart:u,nextCursorEnd:u+14}}case`hr`:{let e=n.slice(0,o),t=n.slice(s),r=`${e.length===0||e.endsWith(`

`)?``:e.endsWith(`
`)?`
`:`

`}---${t.length===0?`
`:t.startsWith(`

`)?``:t.startsWith(`
`)?`
`:`

`}`,i=e.length+r.length;return{nextValue:e+r+t,nextCursorStart:i,nextCursorEnd:i}}case`indent`:return p(n,o,s,e=>{let t=0,n=0;return{nextLines:e.map((e,r)=>{let i=`  ${e}`;return r===0&&(t=2),n+=2,i}),firstLineDelta:t,totalDelta:n}});case`outdent`:return p(n,o,s,e=>{let t=0,n=0;return{nextLines:e.map((e,r)=>{let i=e;e.startsWith(`  `)?i=e.slice(2):(e.startsWith(`	`)||e.startsWith(` `))&&(i=e.slice(1));let a=i.length-e.length;return r===0&&(t=a),n+=a,i}),firstLineDelta:t,totalDelta:n}});case`list`:{if(c.includes(`
`))return p(n,o,s,e=>{let t=e.filter(e=>e.trim().length>0),n=t.length>0&&t.every(e=>/^\s*[-*+]\s+/.test(e)),r=0,i=0;return{nextLines:e.map((e,t)=>{let a=n?e.replace(/^(\s*)[-*+]\s+/,`$1`):e.trim().length===0||/^\s*[-*+]\s+/.test(e)?e:`- ${e}`,o=a.length-e.length;return t===0&&(r=o),i+=o,a}),firstLineDelta:r,totalDelta:i}});let e=n.slice(0,o),t=e.length>0&&!e.endsWith(`
`)?`
- `:`- `,r=c||`Clinical point`;return{nextValue:e+`${t}${r}`+n.slice(s),nextCursorStart:e.length+t.length,nextCursorEnd:e.length+t.length+r.length}}case`numbered_list`:{if(c.includes(`
`))return p(n,o,s,e=>{let t=e.filter(e=>e.trim().length>0),n=t.length>0&&t.every(e=>/^\s*\d+\.\s+/.test(e)),r=0,i=0,a=1;return{nextLines:e.map((e,t)=>{let o=n?e.replace(/^(\s*)\d+\.\s+/,`$1`):e.trim().length===0||/^\s*\d+\.\s+/.test(e)?e:`${a++}. ${e}`,s=o.length-e.length;return t===0&&(r=s),i+=s,o}),firstLineDelta:r,totalDelta:i}});let{blockStart:e,blockEnd:t,lines:r}=d(n,o,s),i=r[0]??``;if(/^\s*\d+\.\s+/.test(i)){let r=i.replace(/^(\s*)\d+\.\s+/,`$1`),a=r.length-i.length;return{nextValue:n.slice(0,e)+r+n.slice(t),nextCursorStart:Math.max(e,o+a),nextCursorEnd:Math.max(e,s+a)}}if(i.trim().length>0&&o===s){let r=`1. ${i}`;return{nextValue:n.slice(0,e)+r+n.slice(t),nextCursorStart:o+3,nextCursorEnd:s+3}}let a=n.slice(0,o),l=a.length>0&&!a.endsWith(`
`)?`
1. `:`1. `,u=c||`Step one`;return{nextValue:a+`${l}${u}`+n.slice(s),nextCursorStart:a.length+l.length,nextCursorEnd:a.length+l.length+u.length}}case`table`:{let e=n.slice(0,o),r=n.slice(s),i=e.length===0||e.endsWith(`

`)?``:e.endsWith(`
`)?`
`:`

`,a=r.length===0||r.startsWith(`
`)?``:`
`,c=e+`${i}${t}${a}`+r,l=e.length+i.length+2;return{nextValue:c,nextCursorStart:l,nextCursorEnd:l+7}}}}function h(e,t,n){let r=Math.max(0,Math.min(e.length,t)),i=Math.max(r,Math.min(e.length,n)),a=e.lastIndexOf(`
`,Math.max(0,r-1))+1,o=e.indexOf(`
`,r),s=o===-1?e.length:o,c=e.slice(a,s),l=e.slice(0,r),u=e.slice(r,i),d=e.slice(i),f=e=>{if(u.startsWith(e)&&u.endsWith(e)&&u.length>=e.length*2||l.endsWith(e)&&d.startsWith(e))return!0;let t=c.slice(0,Math.max(0,r-a)),n=c.slice(Math.max(0,i-a)),o=t=>{let n=0,r=0;for(;(r=t.indexOf(e,r))!==-1;)n++,r+=e.length;return n};return o(t)%2==1&&o(n)%2==1},p=c.trimStart(),m=/^[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(p),h=!m&&/^[-*+]\s+/.test(p),g=/^\d+\.\s+/.test(p),_=/^>\s*\[![a-zA-Z0-9_-]+\]/.test(p),v=!_&&/^>\s?/.test(p),y=p.includes(`|`)&&p.startsWith(`|`);return{h1:/^#\s+/.test(p),h2:/^##\s+/.test(p),h3:/^###\s+/.test(p),bold:f(`**`),italic:!f(`**`)&&(u.startsWith(`*`)&&u.endsWith(`*`)&&u.length>=2||l.endsWith(`*`)&&!l.endsWith(`**`)&&d.startsWith(`*`)&&!d.startsWith(`**`)),strike:f(`~~`),highlight:f(`==`),code:f("`"),math:f(`$`),blockquote:v,callout:_,checklist:m,list:h,numbered_list:g,table:y}}function g(e,t){if(t)return`vade-block-${t}`;let n=e.trim().toLowerCase().replace(/\s+/g,`-`);return n?`vade-heading-${n}`:``}function _(e){return e.replace(/\s+\^([a-zA-Z0-9_-]+)\s*$/,``).replace(/`([^`]*)`/g,`$1`).replace(/\*\*([^*]+)\*\*/g,`$1`).replace(/\*([^*]+)\*/g,`$1`).replace(/==([^=]+)==/g,`$1`).replace(/~~([^~]+)~~/g,`$1`).replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,`$2`).replace(/\[\[([^\]]+)\]\]/g,`$1`).replace(/\[([^\]]+)\]\([^)]+\)/g,`$1`).trim()}function v(e){let t=e.replace(/\r\n?/g,`
`).split(`
`),n=[],r=0,i=0;if(t.length>=3&&t[0].trim()===`---`){for(let e=1;e<t.length;e++)if(t[e].trim()===`---`){for(let n=0;n<=e;n++)r+=t[n].length+1;i=e+1;break}}let a=null;for(;i<t.length;i++){let e=t[i],o=e.trim();if(o.startsWith("```"))a=a==="```"?null:a??"```";else if(o.startsWith(`~~~`))a=a===`~~~`?null:a??`~~~`;else if(!a){let t=e.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);if(t){let e=Math.min(6,Math.max(1,t[1].length)),a=t[2],o=a.match(/\s+\^([a-zA-Z0-9_-]+)\s*$/)?.[1],s=_(a);if(s){let t=g(s,o);n.push({id:`${i}-${t||s}`,depth:e,text:s,domId:t,lineIndex:i,charOffset:r})}}}r+=e.length+1}return n}function y(e,t){let n=Math.max(0,Math.min(e.length,t)),r=e.slice(0,n),i=r.lastIndexOf(`[[`);if(i>=0){let e=r.slice(i+2);if(!e.includes(`]]`)&&!e.includes(`
`))return{kind:`wikilink`,startIdx:i,endIdx:n,query:e}}let a=r.lastIndexOf(`
`),o=r.slice(a+1),s=o.match(/(?:^|[\s(])#([a-zA-Z0-9_/-]{0,40})$/);if(s){let e=s[1]??``,t=o.length-e.length-1;if(!o.slice(t+1).startsWith(`#`))return{kind:`tag`,startIdx:a+1+t,endIdx:n,query:e}}return null}function b(e,t){let n=t.trim();if(!n)return[];let r=e.toLowerCase(),i=n.toLowerCase(),a=[],o=0;for(;o<=r.length-i.length;){let e=r.indexOf(i,o);if(e===-1)break;a.push({start:e,end:e+i.length}),o=e+Math.max(1,i.length)}return a}function x(e,t,n,r=16){return!t||t===n||e[e.length-1]===t?e:[...e.slice(-(r-1)),t]}function S(e){return e.length===0?{previousNoteId:null,nextHistory:[]}:{previousNoteId:e[e.length-1],nextHistory:e.slice(0,-1)}}export{x as a,o as c,a as d,l as f,S as i,i as l,v as n,m as o,c as p,b as r,s,y as t,h as u};