// Checks dist/: broken links, missing images, duplicate or missing SEO tags. Run after build: `node check.mjs`
import fs from 'node:fs';import path from 'node:path';
const D=path.join(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g,' ')),'dist');const H=[];
(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?w(p):p.endsWith('.html')&&H.push(p)}})(D);
const red=new Set(fs.readFileSync(D+'/_redirects','utf8').split('\n').map(l=>l.split(' ')[0]));let bad=0;const T={},M={},say=(...a)=>{bad++;console.log(...a)};const miss={};
for(const f of H){const h=fs.readFileSync(f,'utf8'),u='/'+path.relative(D,f).replace('index.html','');
 const t=h.match(/<title>(.*?)<\/title>/)[1],m=h.match(/name="description" content="(.*?)"/)?.[1]||'';(T[t]??=[]).push(u);(M[m]??=[]).push(u);
 if(t.replace(/&amp;/g,'&').length>70)say('long title',u,t.length);if(m.length<60||m.replace(/&\w+;/g,'&').length>165)say('desc length',u,m.length);
 if((h.match(/<h1/g)||[]).length!==1)say('h1 count',u);
 for(const j of h.matchAll(/ld\+json">(.*?)<\/script>/g))JSON.parse(j[1]);
 const ids=new Set([...h.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]));
 for(const [,l] of h.matchAll(/(?:href|src)="([^"]+)"/g)){if(l[0]==='#'){if(!ids.has(l.slice(1)))say('anchor',u,l);continue}if(l[0]!=='/')continue;const p=decodeURI(l.split(/[?#]/)[0]);const x=path.join(D,p);if(!(fs.existsSync(x)&&(!fs.statSync(x).isDirectory()||fs.existsSync(x+'/index.html'))))(miss[l+(red.has(p)?' (redirected)':'')]??=[]).push(u)}
 for(const i of h.matchAll(/<img [^>]*>/g))if(!/alt="[^"]+"/.test(i[0]))say('no alt',u,i[0].slice(0,90));}
for(const [l,u] of Object.entries(miss))say('MISSING',l,'on',u.length,u[0]);
for(const [n,o] of [['title',T],['desc',M]])for(const [k,v] of Object.entries(o))if(v.length>1)say('duplicate',n,v,k.slice(0,60));
console.log(H.length,'pages checked,',bad,'issues');
