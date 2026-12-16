// Altitude Thrill static site generator. No packages needed: run `node build.mjs`.
import fs from 'node:fs'; import path from 'node:path';
const root=path.dirname(new URL(import.meta.url).pathname.replace(/%20/g,' ')), D=path.join(root,'dist');
const rd=f=>JSON.parse(fs.readFileSync(path.join(root,'content',f),'utf8'));
const dir=d=>fs.readdirSync(path.join(root,'content',d)).filter(f=>f.endsWith('.json')).sort().map(f=>rd(d+'/'+f));
const S=rd('site.json'),IM=rd('images.json'),TX=rd('taxonomies.json'),team=rd('team.json');
const trips=dir('trips'),posts=dir('posts').sort((a,b)=>b.date<a.date?-1:1),pages=Object.fromEntries(dir('pages').map(p=>[p.slug,p]));
const UPD='annapurna-circuit-trek-update-october-2026';
const blog=[...posts,pages[UPD]].sort((a,b)=>b.date<a.date?-1:1);
const bySlug=Object.fromEntries(trips.map(t=>[t.slug,t]));
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const text=h=>String(h??'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const abs=u=>S.url+u, money=n=>'US$'+Number(n).toLocaleString('en-US');
const price=t=>t.salePrice||t.price;
const turl=t=>`/trip/${t.slug}/`;
const alt=a=>esc(String(a||'').replace(/\s*Gall?er?r?y\s*\d*$|\s*galerry\d*$/i,'').replace(/\.(jpe?g|png|webp)$/i,'').trim());
const css=fs.readFileSync(path.join(root,'src/style.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};,>])\s*/g,'$1').replace(/:\s+/g,':');
const js=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
const pagesOut=[];
function img(k,a,{sizes='100vw',eager=false,cls='',ratio=null}={}){
  const m=IM[k]; if(!m) return '';
  const src=w=>`/img/${k}-${w}.webp`, mid=m.s.find(w=>w>=800)||m.s.at(-1);
  return `<img${cls?` class="${cls}"`:''} src="${src(mid)}" srcset="${m.s.map(w=>`${src(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${alt(a)}"${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`;
}
const ogImg=k=>IM[k]?abs(`/img/${k}-${IM[k].s.filter(w=>w<=1200).at(-1)}.webp`):abs(`/img/${S.heroImage}-1200.webp`);
const body=(h,title)=>(h||'').replace(/<li>\s*(?:<br\/?>|\s)*<p>([\s\S]*?)<\/p>\s*<\/li>/g,(m,x)=>x.includes('<p>')?m:`<li>${x}</li>`).replace(/(<(?:p|li)>)(?:\s*<br\/?>)+/g,'$1').replace(/(?:<br\/?>\s*)+(<\/(?:p|li)>)/g,'$1').replace(/<img [^>]*?>/g,t=>{const k=t.match(/data-k="([^"]+)"/)?.[1],a=t.match(/alt="([^"]*)"/)?.[1];return img(k,a||title,{sizes:'(min-width:1000px) 720px, 100vw'})}).replace(/<table/g,'<div class="tw"><table').replace(/<\/table>/g,'</table></div>').replace(/<h[2-5]>\s*(<br\/?>)?\s*<\/h[2-5]>/g,'');
const P={pin:'M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.900 7 11 7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',peak:'M2 20 9 7l4 7 2.500-4L22 20zM9 7V3',gauge:'M4 18a8 8 0 1 1 16 0M12 18l4-6',group:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .8 3 3 3 6',boot:'M5 4h6v7l8 3c1 .5 1.500 1.500 1.500 3v2H5zM5 16h15',tag:'M3 12V4h8l10 10-7 7zM7.500 8.500h.01',sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v3M12 19v3M2 12h3M19 12h3',phone:'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',mail:'M3 6h18v12H3zM3 7l9 6 9-6',search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const DEST=TX.destination,ACT=TX.activities,TT=TX.trip_types,DIF=TX.difficulty;
const inTax=(k,s)=>trips.filter(t=>t[k].includes(s));
const region=t=>{const s=t.destination.find(x=>x!=='nepal')||t.destination[0]||'nepal';return DEST.find(d=>d.slug===s)};
const diff=t=>DIF.find(d=>d.slug===t.difficulty[0]);
/* altitude per day, read from the itinerary titles, e.g. "Ghorepani (2,860m)" */
function profile(t){
  if(t.hideAltitude) return null;
  const pts=[];
  t.itinerary.forEach((d,i)=>{const v=[...d.title.matchAll(/(\d{1,2},\d{3}|\d{3,4})\s?(?:m\b|meters|metres)/gi)].map(m=>+m[1].replace(/,/g,'')).filter(n=>n>=300&&n<=7200);
    if(v.length) pts.push({day:i+1,hi:Math.max(...v),title:d.title})});
  return pts.length>=4&&pts.length>=t.itinerary.length*.55?pts:null;
}
const maxAlt=t=>{const p=profile(t);return p?Math.max(...p.map(x=>x.hi)):null};
function chart(t){
  const p=profile(t); if(!p) return '';
  const W=720,H=250,L=52,R=14,T=34,B=34,hi=Math.ceil((Math.max(...p.map(x=>x.hi))+250)/1000)*1000,n=t.itinerary.length;
  const x=d=>L+(W-L-R)*(d-1)/(n-1||1),y=a=>T+(H-T-B)*(1-a/hi);
  const line=p.map((q,i)=>`${i?'L':'M'}${x(q.day).toFixed(1)} ${y(q.hi).toFixed(1)}`).join(' ');
  const top=p.reduce((a,b)=>b.hi>a.hi?b:a),tick=[];for(let a=0;a<=hi;a+=hi>4000?2000:1000)tick.push(a);
  const step=Math.ceil(n/10),tx=Math.min(Math.max(x(top.day),L+60),W-R-60);
  return `<section id="altitude" class="sec"><h2>Altitude, day by day</h2><figure class="alt"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Altitude profile of the ${esc(t.title)}. Highest point ${top.hi.toLocaleString('en-US')} metres on day ${top.day}.">${tick.map(a=>`<path class="g" d="M${L} ${y(a)}H${W-R}"/><text class="t" x="${L-8}" y="${y(a)+4}" text-anchor="end">${a.toLocaleString('en-US')}</text>`).join('')}<path class="a" d="${line} L${x(p.at(-1).day).toFixed(1)} ${y(0)} L${x(p[0].day).toFixed(1)} ${y(0)}Z"/><path class="l" d="${line}"/>${p.map(q=>`<circle class="${q===top?'top':'d'}" cx="${x(q.day).toFixed(1)}" cy="${y(q.hi).toFixed(1)}" r="${q===top?6:3.5}"><title>Day ${q.day}: ${esc(q.title)}</title></circle>`).join('')}${t.itinerary.map((_,i)=>i%step?'':`<text class="t" x="${x(i+1).toFixed(1)}" y="${H-10}" text-anchor="middle">${i+1}</text>`).join('')}<text class="p" x="${tx.toFixed(1)}" y="${(y(top.hi)-13).toFixed(1)}" text-anchor="middle">${top.hi.toLocaleString('en-US')} m</text></svg><figcaption>Highest point named in each day of the itinerary, in metres. Days are along the bottom.</figcaption></figure></section>`;
}
const pr=t=>price(t)?`${t.salePrice?`<s>${money(t.price)}</s> `:''}<b>${money(price(t))}</b>`:'<b>Ask for price</b>';
function card(t,h='h3',eager){const a=maxAlt(t),r=region(t),d=diff(t);
  return `<article class="card" data-n="${esc((t.title+' '+r?.name+' '+t.activities.join(' ')).toLowerCase())}" data-r="${t.destination.join(' ')}" data-d="${t.days}" data-p="${price(t)||0}" data-l="${t.difficulty[0]||''}"><a href="${turl(t)}">${img(t.image,t.imageAlt||t.title,{sizes:'(min-width:1000px) 290px, (min-width:600px) 46vw, 92vw',eager})}<div class="cb"><p class="cr">${esc(r?.name||'Nepal')}</p><${h}>${esc(t.title)}</${h}><p class="cf">${t.days} ${t.days===1?'day':'days'}${a?` · up to ${a.toLocaleString('en-US')} m`:''}${d?` · ${d.name}`:''}</p><p class="cp">${pr(t)}</p></div></a></article>`}
const grid=(l,h)=>`<div class="grid">${l.map(t=>card(t,h)).join('')}</div>`;
const wa=m=>`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(m)}`;
const menu=[['Annapurna','annapurna-region'],['Everest','everest'],['Manaslu','manaslu'],['Langtang','langtang'],['Off the Beaten Trails','off-the-beaten-trails']];
const dp=s=>DEST.find(d=>d.slug===s).path;
const li=(u,n)=>`<li><a href="${u}">${esc(n)}</a></li>`;
const nav=`<nav id="nav" aria-label="Main"><details name="m"><summary>Trekking</summary><div class="mega">${menu.map(([n,s])=>`<div><a class="mh" href="${dp(s)}">${n}</a><ul>${inTax('destination',s).sort((a,b)=>S.popular.includes(b.slug)-S.popular.includes(a.slug)).slice(0,5).map(t=>li(turl(t),t.title)).join('')}</ul></div>`).join('')}<div><a class="mh" href="/trip/">All trips</a><ul>${li(dp('mustang'),'Mustang Region')}${li(dp('dolpa'),'Dolpo Region')}${li(dp('makalu'),'Makalu Region')}${li('/treks/','Trekking in Nepal guide')}${li('/trekking-kit/','Trekking kit list')}</ul></div></div></details><details name="m"><summary>Activities</summary><ul class="drop">${ACT.filter(a=>inTax('activities',a.slug).length).map(a=>li(a.path,a.name)).join('')}</ul></details><details name="m"><summary>Other countries</summary><ul class="drop">${[['tibet','Tibet'],['bhutan','Bhutan'],['india','India']].map(([s,n])=>li(dp(s),n)).join('')}</ul></details><details name="m"><summary>Company</summary><ul class="drop">${li('/about-us/','About us')}${li('/our-teams/','Our team')}${li('/why-us/','Why trek with us')}${li('/faqs/','FAQs')}</ul></details><a href="/nepal-travel-guide/">Blog</a><a href="/contact-us/">Contact</a></nav>`;
const org={'@type':'TravelAgency','@id':S.url+'/#org',name:S.name,url:S.url+'/',logo:abs('/logo.webp'),image:abs(`/img/${S.heroImage}-1200.webp`),email:S.email,telephone:S.phoneRaw,address:{'@type':'PostalAddress',streetAddress:S.street,addressLocality:S.city,postalCode:S.postcode,addressCountry:S.country},sameAs:[S.facebook,S.instagram,S.tripadvisor]};
const crumbs=c=>`<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${c.map(([n,u],i)=>`<li>${i<c.length-1?`<a href="${u}">${esc(n)}</a>`:`<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;
const crumbLd=c=>({'@type':'BreadcrumbList',itemListElement:[['Home','/'],...c].map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:abs(u)}))});
const faqLd=f=>({'@type':'FAQPage',mainEntity:f.map(x=>({'@type':'Question',name:x.q,acceptedAnswer:{'@type':'Answer',text:text(x.a)}}))});
function out(url,{title,desc,image,ld=[],main,cr,type='website',mod,noindex,bar=''}){
  const g=S.googleAnalyticsId;
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${abs(url)}"><meta name="robots" content="index,follow,max-image-preview:large">`}<meta property="og:type" content="${type}"><meta property="og:site_name" content="${esc(S.name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs(url)}"><meta property="og:image" content="${ogImg(image)}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0b4da2"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="preload" href="/fonts/barlow-condensed-600.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/public-sans.woff2" as="font" type="font/woff2" crossorigin><style>${css}</style><script src="/app.js" defer></script>${g?`<script async src="https://www.googletagmanager.com/gtag/js?id=${g}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${g}')</script>`:''}<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':[org,...(cr?[crumbLd(cr)]:[]),...ld]}).replace(/</g,'\\u003c')}</script></head><body><a class="skip" href="#main">Skip to content</a><div class="top"><div class="w"><a href="mailto:${S.email}">${S.email}</a><a href="tel:${S.phoneRaw}">${S.phone}</a><span>Lakeside, Pokhara, Nepal</span></div></div><header class="hd"><div class="w"><a class="logo" href="/"><img src="/logo.webp" width="176" height="170" alt="${esc(S.name)} home"></a><button id="mb" aria-expanded="false" aria-controls="nav">Menu</button>${nav}<a class="btn" href="/contact-us/">Plan my trip</a></div></header><main id="main">${main}</main>${footer}${bar}</body></html>`;
  const f=path.join(D,url.endsWith('.html')?url:url+'index.html'); fs.mkdirSync(path.dirname(f),{recursive:true}); fs.writeFileSync(f,html);
  if(!noindex) pagesOut.push({url,mod,image});
}
const footer=`<footer class="ft"><div class="w fg"><div><p class="fh">${esc(S.name)}</p><p>Trekking, mountaineering and adventure tours in Nepal, planned by a local team in Lakeside, Pokhara.</p><p><a href="${S.tripadvisor}" rel="noopener">TripAdvisor</a> · <a href="${S.facebook}" rel="noopener">Facebook</a> · <a href="${S.instagram}" rel="noopener">Instagram</a></p></div><div><p class="fh">Popular treks</p><ul>${['everest-base-camp-trek','annapurna-base-camp-trek','annapurna-circuit-trek','langtang-valley-trek','manaslu-circuit-trekking','mardi-himal-trek'].map(s=>li(turl(bySlug[s]),bySlug[s].title)).join('')}</ul></div><div><p class="fh">Company</p><ul>${li('/about-us/','About us')}${li('/our-teams/','Our team')}${li('/destination/','Destinations')}${li('/trip-types/','Trip types')}${li('/nepal-travel-guide/','Blog')}${li('/faqs/','FAQs')}${li('/privacy-policy/','Privacy policy')}${li('/terms-conditions/','Terms & conditions')}</ul></div><div><p class="fh">Contact</p><ul><li>${S.street}, ${S.city} ${S.postcode}, Nepal</li><li><a href="tel:${S.phoneRaw}">${S.phone}</a></li><li><a href="tel:${S.phone2Raw}">${S.phone2}</a></li><li><a href="mailto:${S.email}">${S.email}</a></li><li><a href="${S.map}" rel="noopener">Find us on the map</a></li></ul></div></div><div class="w fb">© ${new Date().getFullYear()} ${esc(S.name)}</div></footer>`;
const form=t=>`<section id="enquire" class="sec enq"><h2>${t?'Ask about this trip':'Tell us about your trip'}</h2><p>Your message opens in WhatsApp or your email app, ready to send. We do not store it on this website.</p><form data-wa="${S.whatsapp}" data-mail="${S.email}"><input type="hidden" name="Trip" value="${esc(t?.title||'')}"><label>Your name<input name="Name" autocomplete="name" required></label><label>Country<input name="Country" autocomplete="country-name"></label><label>Start date<input name="Start date" type="date"></label><label>Number of people<input name="People" type="number" min="1" max="50" inputmode="numeric"></label><label class="fw">Message<textarea name="Message" rows="4" required></textarea></label><div class="fw row"><button class="btn" value="wa">Send on WhatsApp</button><button class="btn ol" value="mail">Send by email</button></div></form><noscript><p>Please email <a href="mailto:${S.email}">${S.email}</a> or call ${S.phone}.</p></noscript></section>`;
const head=(t,cr,lead,meta='')=>`<div class="ph"><div class="w">${crumbs(cr)}<h1>${esc(t)}</h1>${lead?`<p class="lead">${lead}</p>`:''}${meta}</div></div>`;
const list=(u,l,n)=>({'@type':'ItemList',name:n,numberOfItems:l.length,itemListElement:l.map((t,i)=>({'@type':'ListItem',position:i+1,url:abs(turl(t)),name:t.title}))});

fs.rmSync(D,{recursive:true,force:true}); fs.mkdirSync(D); fs.cpSync(path.join(root,'public'),D,{recursive:true}); fs.writeFileSync(path.join(D,'app.js'),js);

/* trips */
for(const t of trips){
  const r=region(t),d=diff(t),a=maxAlt(t),act=ACT.find(x=>x.slug===t.activities[0]);
  const cr=[['Trips','/trip/'],...(r?[[r.name,r.path]]:[]),[t.title,turl(t)]];
  const has={itin:t.itinerary.length,cost:t.includes.length+t.excludes.length,faq:t.faqs.length,alt:!!a};
  const facts=[['cal','Duration',`${t.days} ${t.days===1?'day':'days'}`],a&&['peak','Highest listed point',a.toLocaleString('en-US')+' m'],d&&['gauge','Difficulty',`<a href="${d.path}">${d.name}</a>`],r&&['pin','Region',`<a href="${r.path}">${esc(r.name)}</a>`],act&&['boot','Activity',`<a href="${act.path}">${esc(act.name)}</a>`],t.minPax>1&&['group','Minimum group',t.minPax+' people'],t.code&&['tag','Trip code',esc(t.code)]].filter(Boolean);
  const rel=trips.filter(x=>x!==t&&r&&x.destination.includes(r.slug)).sort((x,y)=>Math.abs(x.days-t.days)-Math.abs(y.days-t.days)).slice(0,4);
  const gal=t.gallery.filter(g=>g.k!==t.image&&IM[g.k]);
  const intro=body(t.intro,t.title),ov=body(t.overview,t.title);
  const main=`<div class="th">${img(t.image,t.imageAlt||t.title,{sizes:'100vw',eager:true})}<div class="w">${crumbs(cr)}<h1>${esc(t.title)}</h1></div></div><div class="w two"><div class="mc"><dl class="facts">${facts.map(([i,k,v])=>`<div>${ic(i)}<dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><nav class="jump" aria-label="On this page"><a href="#overview">Overview</a>${has.alt?'<a href="#altitude">Altitude</a>':''}${has.itin?'<a href="#itinerary">Itinerary</a>':''}${has.cost?'<a href="#cost">What’s included</a>':''}${has.faq?'<a href="#faqs">FAQs</a>':''}<a href="#enquire">Enquire</a></nav>
${t.highlights.length?`<section class="sec hl"><h2>Highlights</h2><ul>${t.highlights.map(h=>`<li>${esc(h)}</li>`).join('')}</ul></section>`:''}<section id="overview" class="sec prose"><h2>Overview</h2>${intro}${ov||(!intro?`<p>${esc(t.seoDescription)}</p>`:'')}</section>${gal.length?`<div class="gal g${Math.min(gal.length,4)}">${gal.slice(0,4).map(g=>img(g.k,g.alt||t.title,{sizes:'(min-width:1000px) 360px, 46vw'})).join('')}</div>`:''}${chart(t)}${has.itin?`<section id="itinerary" class="sec"><div class="sh"><h2>Itinerary</h2><button class="lnk" data-open="#itinerary">Open all days</button></div><div class="days">${t.itinerary.map((i,n)=>i.content?`<details${n<2?' open':''}><summary><span class="dn">Day ${n+1}</span><h3>${esc(i.title)}</h3></summary><div class="prose">${body(i.content,i.title)}</div></details>`:`<div class="nod"><span class="dn">Day ${n+1}</span><h3>${esc(i.title)}</h3></div>`).join('')}</div></section>`:''}${has.cost?`<section id="cost" class="sec"><h2>What’s included</h2><div class="ie">${t.includes.length?`<div><h3>Included</h3><ul class="yes">${t.includes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${t.excludes.length?`<div><h3>Not included</h3><ul class="no">${t.excludes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}</div></section>`:''}${t.map&&IM[t.map]?`<section class="sec"><h2>Route map</h2>${img(t.map,t.title+' route map',{sizes:'(min-width:1000px) 720px, 100vw',cls:'map'})}</section>`:''}${has.faq?`<section id="faqs" class="sec"><h2>Questions about this trip</h2><div class="days">${t.faqs.map(f=>`<details><summary><h3>${esc(f.q)}</h3></summary><div class="prose">${body(f.a,f.q)}</div></details>`).join('')}</div></section>`:''}${form(t)}</div><aside><div class="pc"><p class="from">${price(t)?'Price from':'Price'}</p><p class="pp">${pr(t)}</p>${price(t)?'<p class="per">per person</p>':''}<a class="btn" href="#enquire">Enquire now</a><a class="btn ol" href="${wa(`Hello, I am interested in: ${t.title} (${abs(turl(t))})`)}" rel="noopener">Chat on WhatsApp</a><p class="sm">Private trips and changes to the route are possible. Call <a href="tel:${S.phoneRaw}">${S.phone}</a>.</p></div></aside></div>${rel.length?`<section class="w sec"><h2>More trips in ${esc(r.name.replace(/ Region$/,''))}</h2>${grid(rel)}</section>`:''}`;
  const offer=price(t)?{offers:{'@type':'Offer',price:String(price(t)),priceCurrency:'USD',url:abs(turl(t)),availability:'https://schema.org/InStock'}}:{};
  out(turl(t),{title:t.seoTitle,desc:t.seoDescription,image:t.image,cr,mod:t.modified,main,
   bar:`<div class="mbar"><span>${price(t)?'From ':''}${pr(t)}</span><a class="btn" href="#enquire">Enquire now</a></div>`,
   ld:[{'@type':price(t)?['Product','TouristTrip']:'TouristTrip',name:t.title,description:t.seoDescription,image:ogImg(t.image),url:abs(turl(t)),...(price(t)?{brand:{'@type':'Brand',name:S.name}}:{}),provider:{'@id':S.url+'/#org'},...offer,...(has.itin?{itinerary:{'@type':'ItemList',numberOfItems:t.itinerary.length,itemListElement:t.itinerary.map((i,n)=>({'@type':'ListItem',position:n+1,name:i.title}))}}:{})},...(has.faq?[faqLd(t.faqs)]:[])]});
}
/* all trips + filters */
const pop=t=>{const i=S.popular.indexOf(t.slug);return i<0?99:i};
const all=[...trips].sort((a,b)=>pop(a)-pop(b)||(b.modified<a.modified?-1:1));
out('/trip/',{title:'Nepal Trekking & Adventure Trips | Altitude Thrill',desc:`Compare ${trips.length} treks, climbs and tours in Nepal, Tibet, Bhutan and India by region, length, difficulty and price. Planned by a local team in Pokhara.`,image:S.heroImage,cr:[['Trips','/trip/']],ld:[list('/trip/',all,'All trips')],
 main:head('All treks and trips',[['Trips','/trip/']],'Filter by region, length and difficulty to find a trip that fits your time.')+`<div class="w sec"><form id="filter" class="flt" role="search"><label>Search<input type="search" name="q" placeholder="Trek or place"></label><label>Region<select name="r"><option value="">All regions</option>${DEST.filter(d=>d.slug!=='nepal'&&inTax('destination',d.slug).length).map(d=>`<option value="${d.slug}">${esc(d.name)}</option>`).join('')}</select></label><label>Length<select name="d"><option value="">Any length</option><option value="1-4">1 to 4 days</option><option value="5-9">5 to 9 days</option><option value="10-14">10 to 14 days</option><option value="15-99">15 days or more</option></select></label><label>Difficulty<select name="l"><option value="">Any level</option>${DIF.map(d=>`<option value="${d.slug}">${d.name}</option>`).join('')}</select></label></form><p id="count" aria-live="polite">${trips.length} trips</p>${grid(all,'h2')}<p id="none" hidden>No trips match these filters. <button class="lnk" id="clr">Clear filters</button> or <a href="/contact-us/">ask us to plan one</a>.</p></div>`});
/* destinations, activities, trip types, difficulty */
const parents={activities:['Activities','/activities/'],trip_types:['Trip types','/trip-types/'],destination:['Destinations','/destination/']};
const RED=[];
for(const [k,key] of [['destination','destination'],['activities','activities'],['trip_types','tripTypes'],['difficulty','difficulty']]) for(const x of TX[k]){
  const l=inTax(key,x.slug).sort((a,b)=>pop(a)-pop(b)||a.days-b.days);
  if(!l.length){RED.push([x.path,parents[k]?.[1]||'/trip/']);continue}
  const name=k==='difficulty'?`${x.name==='Medium'?'Moderate':x.name} Treks in Nepal`:k==='trip_types'&&!/trip|trek/i.test(x.name)?`${x.name} Trips`:k==='destination'?({nepal:'Nepal Treks and Tours',bhutan:'Bhutan Tours and Treks',india:'India Tours and Treks',tibet:'Tibet Tours'}[x.slug]||x.name.replace(/ Region$/,'')+(x.slug==='off-the-beaten-trails'?' Treks in Nepal':' Region Treks').replace('Camp Region','Camp')):k==='activities'&&!/nepal/i.test(x.name)?`${x.name} in Nepal`:x.name;
  const ds=l.map(t=>t.days),ps=l.map(price).filter(Boolean),sum=`${l.length} ${l.length===1?'trip':'trips'}, ${Math.min(...ds)===Math.max(...ds)?`${ds[0]} ${ds[0]===1?'day':'days'}`:`${Math.min(...ds)} to ${Math.max(...ds)} days`}${ps.length?`, from ${money(Math.min(...ps))}`:''}.`;
  const cr=[...(parents[k]?[parents[k]]:[['Trips','/trip/']]),...(x.parent===35?[['Nepal',dp('nepal')]]:[]),[name,x.path]];
  let dd=`${name}: ${sum} ${x.description[0]||'Compare itineraries, altitude and prices with a local team in Pokhara.'}`; if(dd.length>157) dd=dd.slice(0,157).replace(/\s\S*$/,'')+'…';
  out(x.path,{title:`${name}: Itineraries & Prices`.length>60?name:`${name}: Itineraries & Prices`,desc:dd,image:l[0].image,cr,ld:[list(x.path,l,name)],mod:l.map(t=>t.modified).sort().at(-1),
   main:head(name,cr,sum)+`<div class="w sec">${x.description.length?`<div class="prose intro">${x.description.map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}${grid(l,'h2')}</div>`+(k==='destination'?`<div class="w nar">${form()}</div>`:'')});
}
const tiles=(k,key,h='h2')=>`<div class="tiles">${TX[k].filter(x=>inTax(key,x.slug).length).map(x=>{const l=inTax(key,x.slug);const own={'trekking':'2022-03-annapurna-circuit-hike','hiking':'2022-11-hiking-1','camping-trekking':'2024-02-camping-trekking','city-tour':'2022-03-basantapur','jungle-safari':'2024-03-chitwan-jungle-safari','peak-climbing':'2024-08-mera-peak-summit','rafting':'2022-11-rafting-1','bungee-jumping':'2024-12-screenshot-2024-12-06-132741','paragliding':'2024-12-screenshot-2024-12-06-132143','nepal':'2024-02-everest-view-trek','annapurna-region':'2022-03-annapurna-base-camp-trek','everest':'2024-02-ebc-trek','manaslu':'2024-02-manaslu-circuit-trek','hot-air-balloon':'2024-12-pexels-petra-reid-419907087-16015525-scaled'}[x.slug];return `<a class="tile" href="${x.path}">${img(own||l[0].image,x.name,{sizes:'(min-width:1000px) 290px, 46vw'})}<${h}>${esc(x.name)}</${h}><span>${l.length} ${l.length===1?'trip':'trips'}</span></a>`}).join('')}</div>`;
/* static pages */
for(const p of Object.values(pages)){ if(p.slug===UPD) continue;
  const cr=[[p.title,p.path]]; let extra='',ld=[],b=body(p.body,p.title);
  if(p.slug==='destination'){extra=tiles('destination','destination','h2');b=b.replace(/<p>→[\s\S]*?<\/p>/,'')}
  if(p.slug==='activities')extra=tiles('activities','activities'); if(p.slug==='trip-types')extra=tiles('trip_types','tripTypes');
  if(p.slug==='faqs'){const q=[],parts=p.body.split(/<p>\s*([^<]{5,160}\?)\s*<\/p>/);for(let i=1;i<parts.length;i+=2)q.push({q:parts[i].trim(),a:parts[i+1].trim()});
    b=`<p>Find answers before you join a trip. If something is missing, <a href="/contact-us/">ask us</a>.</p><div class="days">${q.map(f=>`<details><summary><h2>${esc(f.q)}</h2></summary><div class="prose">${f.a}</div></details>`).join('')}</div>`;ld=[faqLd(q)]}
  if(p.slug==='treks')extra=`<h2 class="mt">Popular treks</h2>`+grid(S.popular.map(s=>bySlug[s]));
  const wide=['destination','activities','trip-types'].includes(p.slug);
  out(p.path,{title:p.seoTitle,desc:p.seoDescription,image:p.image,cr,ld,mod:p.modified,main:head(p.title,cr)+`<div class="w sec">${wide?extra:''}<div class="prose art${wide?' mt':''}">${b}</div>${wide?'':extra}</div>`});
}
/* contact */
out('/contact-us/',{title:'Contact Altitude Thrill Adventure Travel, Pokhara',desc:`Plan your Nepal trek with our team in Lakeside, Pokhara. WhatsApp or call ${S.phone}, or email ${S.email}.`,image:S.heroImage,cr:[['Contact','/contact-us/']],main:head('Contact us',[['Contact','/contact-us/']],'Tell us your dates and what you want to see. We will help you choose a route.')+`<div class="w two rev"><div class="mc">${form()}</div><aside><div class="pc ct"><h2>Reach us directly</h2><p>${ic('phone')}<a href="tel:${S.phoneRaw}">${S.phone}</a></p><p>${ic('phone')}<a href="tel:${S.phone2Raw}">${S.phone2}</a></p><p>${ic('mail')}<a href="mailto:${S.email}">${S.email}</a></p><p>${ic('mail')}<a href="mailto:${S.email2}">${S.email2}</a></p><p>${ic('pin')}<a href="${S.map}" rel="noopener">${S.street}, ${S.city} ${S.postcode}, Nepal</a></p></div></aside></div>`});
/* team */
const ppl=[...team].sort(a=>a.role==='CEO'?-1:1);
out('/our-teams/',{title:'Our Team | Altitude Thrill Adventure Travel',desc:'Meet the people behind Altitude Thrill Adventure Travel: CEO Raju Pandey and trekking guide Sujan Bhujel, based in Pokhara, Nepal.',image:ppl[0].image,cr:[['Our team','/our-teams/']],main:head('Our team',[['Our team','/our-teams/']])+`<div class="w sec team">${ppl.map(m=>`<a class="per" href="/team/${m.slug}/">${img(m.image,m.name,{sizes:'(min-width:700px) 320px, 92vw'})}<h2>${esc(m.name)}</h2><p>${m.role}</p></a>`).join('')}</div>`});
for(const m of team){const u=`/team/${m.slug}/`,cr=[['Our team','/our-teams/'],[m.name,u]];out(u,{title:m.seoTitle,desc:m.seoDescription,image:m.image,cr,type:'profile',ld:[{'@type':'Person',name:m.name,jobTitle:m.role,image:ogImg(m.image),url:abs(u),worksFor:{'@id':S.url+'/#org'}}],main:head(m.name,cr,m.role)+`<div class="w sec bio">${img(m.image,m.name,{sizes:'(min-width:800px) 340px, 92vw',eager:true})}<div class="prose">${body(m.body,m.name)}</div></div>`})}
/* blog */
const dt=d=>new Date(d+'T00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const bimg=p=>p.image&&IM[p.image]?p.image:(p.body.match(/data-k="([^"]+)"/)||[])[1]||S.heroImage;
const bcard=(p,h='h3')=>`<article class="card"><a href="${p.path}">${img(bimg(p),p.title,{sizes:'(min-width:1000px) 390px, 92vw'})}<div class="cb"><p class="cr">${dt(p.date)}</p><${h}>${esc(p.title)}</${h}></div></a></article>`;
out('/nepal-travel-guide/',{title:'Nepal Travel Blog & Adventure Guides | Altitude Thrill',desc:'Guides and updates from our team in Pokhara: road and trail conditions, how to choose a trek, motorcycle tours, bike rental and travel safety in Nepal.',image:S.heroImage,cr:[['Blog','/nepal-travel-guide/']],mod:blog[0].modified,main:head('Nepal travel blog',[['Blog','/nepal-travel-guide/']],'Trail updates, route advice and travel tips from our team in Pokhara.')+`<div class="w sec"><div class="grid g3">${blog.map(p=>bcard(p,'h2')).join('')}</div></div>`});
for(const p of blog){const cr=[['Blog','/nepal-travel-guide/'],[p.title,p.path]],b=body(p.body,p.title),first=IM[p.image]&&!p.body.slice(0,900).includes(`data-k="${p.image}"`);
  const rel=/motor|bike/i.test(p.slug)?['motorcycle-tour-in-nepal','upper-mustang-trek','muktinath-tour-by-jeep','pokhara-paragliding-adventure']:/annapurna/.test(p.slug)?['annapurna-circuit-trek','tilicho-lake-trek','annapurna-base-camp-trek','nar-phu-valley-trek']:S.popular.slice(0,4);
  out(p.path,{title:p.seoTitle,desc:p.seoDescription,image:bimg(p),cr,type:'article',mod:p.modified,ld:[{'@type':'BlogPosting',headline:p.title.slice(0,110),description:p.seoDescription,image:ogImg(bimg(p)),datePublished:p.date,dateModified:p.modified,author:{'@id':S.url+'/#org'},publisher:{'@id':S.url+'/#org'},mainEntityOfPage:abs(p.path)}],
  main:head(p.title,cr,'',`<p class="lead">Published ${dt(p.date)}${p.modified>p.date?` · Updated ${dt(p.modified)}`:''}</p>`)+`<article class="w sec prose art">${first?img(p.image,p.title,{sizes:'(min-width:800px) 760px, 92vw',eager:true}):''}${b}</article><section class="w sec"><h2>Trips you may like</h2>${grid(rel.map(s=>bySlug[s]))}</section>`})}
for(const c of TX.categories){const l=posts.filter(p=>p.categories.includes(c.slug)); if(!l.length){RED.push([c.path,'/nepal-travel-guide/']);continue}
  const cr=[['Blog','/nepal-travel-guide/'],[c.name,c.path]];out(c.path,{title:`${c.name}: Articles & Guides | Altitude Thrill`.slice(0,70),desc:`${l.length} articles about ${c.name} from the Altitude Thrill team in Pokhara: ${l.map(p=>p.title).join('; ')}`.slice(0,155).replace(/\s\S*$/,'')+'…',image:bimg(l[0]),cr,main:head(c.name,cr)+`<div class="w sec"><div class="grid g3">${l.map(p=>bcard(p,'h2')).join('')}</div>${c.html?`<div class="prose art mt">${body(c.html)}</div>`:''}</div>`})}
/* home */
/* real traveller reviews from content/reviews.json: {text, highlight, name, date, trip, source} */
const RV=rd('reviews.json').filter(r=>r.text&&r.name);
function reviews(){
  const mark=r=>{const t=esc(r.text),h=esc(r.highlight||'');return h&&t.includes(h)?t.replace(h,()=>`<mark>${h}</mark>`):t};
  const one=r=>`<li><blockquote><p>${mark(r)}</p></blockquote><p class="rn">${esc(r.name)}</p><p class="rd">${[r.trip,r.date,r.source||'TripAdvisor'].filter(Boolean).map(esc).join(' · ')}</p></li>`;
  const fill=RV.length?Array.from({length:Math.ceil(5/RV.length)},()=>RV).flat():[];
  return `<section class="rv">${img('2024-02-everest-view-trek','',{}).replace('alt=""','alt="Evening light on Himalayan peaks in the Everest region"')}<div class="w"><div class="sh"><h2>What travellers say</h2>${RV.length?'<button class="rp" aria-pressed="false">Pause</button>':''}</div>${RV.length?'':'<p>Our travellers share their reviews on independent websites. Read all of them there.</p>'}</div>${RV.length?`<div class="rt" tabindex="0" role="region" aria-label="Traveller reviews" style="--t:${fill.length*14}s"><div class="rm"><ul>${fill.map((r,i)=>i<RV.length?one(r):one(r).replace('<li>','<li aria-hidden="true">')).join('')}</ul><ul aria-hidden="true">${fill.map(one).join('')}</ul></div></div>`:''}<p class="w row"><a class="btn" href="${S.tripadvisor}" rel="noopener">Read all on TripAdvisor</a><a class="btn ol" href="${S.map}" rel="noopener">See us on Google</a></p></section>`;
}
const ridge=(()=>{const p=profile(bySlug['annapurna-base-camp-trek']),n=p.length;return 'M0 90 '+p.map((q,i)=>`L${(1440*i/(n-1)).toFixed(0)} ${(88-70*(q.hi-900)/3300).toFixed(0)}`).join(' ')+' L1440 91 L0 91Z'})();
const pick=k=>S[k].map(s=>bySlug[s]);
const sec=(h,l,u,n,c)=>`<section class="w sec"><div class="sh"><h2>${h}</h2>${u?`<a href="${u}">${n}</a>`:''}</div>${l?`<p class="sl">${l}</p>`:''}${c}</section>`;
out('/',{title:S.homeTitle,desc:S.homeDescription,image:S.heroImage,ld:[{'@type':'WebSite','@id':S.url+'/#web',name:S.name,url:S.url+'/',publisher:{'@id':S.url+'/#org'}}],mod:trips.map(t=>t.modified).sort().at(-1),
main:`<div class="hero">${img(S.heroImage,'Two trekkers below the Annapurna range on the Annapurna Circuit, Nepal',{eager:true})}<div class="w"><h1>Unfold your journey among the peaks</h1><p>Treks, climbs and adventure tours across Nepal, planned by a local team in Lakeside, Pokhara.</p><form action="/trip/" role="search" class="hs"><label class="vh" for="q">Search trips</label><input id="q" type="search" name="q" placeholder="Try Everest, Mardi or paragliding"><button class="btn">Find a trip</button></form></div><svg class="ridge" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="${ridge}"/></svg></div>`+
sec('Popular treks','',"/trip/",`See all ${trips.length} trips`,grid(pick('popular')))+
sec('Where do you want to walk?','Each region has its own character, season and permits.','/destination/','All destinations',`<div class="tiles rg">${['annapurna-region','everest','manaslu','langtang','mustang','dolpa'].map(s=>{const x=DEST.find(d=>d.slug===s),l=inTax('destination',s),k={'annapurna-region':'2022-03-annapurna-base-camp-trek','everest':'2024-02-ebc-trek','manaslu':'2024-02-manaslu-circuit-trek','langtang':'2024-02-langtang-valley-trek-e1707313752460','mustang':'2024-02-upper-mustang-trek','dolpa':'2025-01-phoksundo-lake-trek-dolpo-nepal-jpg'}[s];return `<a class="tile" href="${x.path}">${img(IM[k]?k:l[0].image,x.name,{sizes:'(min-width:1000px) 390px, 46vw'})}<h3>${esc(x.name)}</h3><span>${l.length} ${l.length===1?'trip':'trips'}</span></a>`}).join('')}</div>`)+
`<div class="band">${sec('Short on time?','Treks of five to eight days.','/trip/?d=5-9','All trips of 5 to 9 days',grid(pick('short')))}</div>`+
sec('Adventure around Pokhara','One-day activities before or after your trek.','/activities/','All activities',grid(pick('thrills')))+
`<section class="w sec why"><div><h2>Why trek with us</h2><p>${esc(S.name)} is based in Lakeside, Pokhara, the starting point for the Annapurna region. The company is led by <a href="/team/raju-pandey/">Raju Pandey</a>, who has more than 13 years of experience in trekking and Himalayan expeditions.</p><p><a href="/why-us/">More reasons to trek with us</a></p></div><dl><div><dt>Plans that fit you</dt><dd>We adjust routes to your time, fitness and pace.</dd></div><div><dt>Local knowledge</dt><dd>We know the trails, villages, permits and transport first-hand.</dd></div><div><dt>Care at altitude</dt><dd>We plan around weather, route conditions and acclimatization.</dd></div><div><dt>Private or group</dt><dd>Travel solo, as a couple, with family or with friends.</dd></div></dl></section>`+
reviews()+
sec('Latest from the blog','','/nepal-travel-guide/','All articles',`<div class="grid g3">${blog.slice(0,3).map(p=>bcard(p)).join('')}</div>`)+
`<section class="w sec as"><h2>We are associated with</h2><ul>${[['ntb.svg','Nepal Tourism Board'],['nepal-government.webp','Government of Nepal'],['nma.svg','Nepal Mountaineering Association'],['taan.svg',"Trekking Agencies' Association of Nepal"],['keep.svg','Kathmandu Environmental Education Project']].map(([f,n])=>`<li><img src="/partners/${f}" width="96" height="80" loading="lazy" alt="${esc(n)}"></li>`).join('')}</ul></section>`});
out('/404.html',{title:'Page not found | Altitude Thrill',desc:'This page does not exist or has moved. See our treks and tours in Nepal.',noindex:true,main:head('We can’t find that page',[['Not found','/404.html']],'It may have moved. Try one of our popular treks, or <a href="/trip/">see all trips</a>.')+`<div class="w sec">${grid(pick('popular').slice(0,4))}</div>`});
/* redirects for old WordPress addresses */
RED.push(['/home/','/'],['/about/','/about-us/'],['/contact/','/contact-us/'],['/blog/','/nepal-travel-guide/'],['/is-nepal-safe-to-travel/','/is-nepal-safe-to-travel-2026/'],['/annapurna-circuit-with-tilicho-lake-trek/','/annapurna-circuit-with-tilicho-lake/'],['/altitudethrilladventure-com-trekshttps-altitudethrilladventure-com-treks/','/treks/'],['/ebc-heli-tour/','/trip/everest-base-camp-trek-with-helicopter-return/'],['/mt-kailash-hilsa/','/trip/kailash-mansarovar-yatra-overland-10-days/'],['/padmasambhava-pilgrim-tour/','/destinations/nepal/'],['/travelers-information/','/trekking-kit/'],['/trip-search-result/','/trip/'],...['checkout','wp-travel-checkout','wp-travel-checkout-2','wp-travel-engine-checkout-2','wp-travel-dashboard','my-account','wishlist','thank-you','thank-you-2'].map(x=>[`/${x}/`,'/trip/']),['/sitemap_index.xml','/sitemap.xml'],...['post','page','trip','team_member','destination','activities'].map(x=>[`/${x}-sitemap.xml`,'/sitemap.xml']));
fs.writeFileSync(path.join(D,'_redirects'),RED.map(([a,b])=>`${a} ${b} 301`).join('\n')+'\n');
fs.writeFileSync(path.join(D,'_headers'),`/img/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
fs.writeFileSync(path.join(D,'.htaccess'),`ErrorDocument 404 /404.html
Options -Indexes
AddType image/webp .webp
AddType font/woff2 .woff2
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
${RED.map(([a,b])=>`RewriteRule ^${a.slice(1).replace(/\/$/,'').replace(/\./g,'\\.')}/?$ ${b} [L,R=301]`).join('\n')}
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/webp "access plus 1 year"
ExpiresByType image/svg+xml "access plus 1 year"
ExpiresByType font/woff2 "access plus 1 year"
ExpiresByType application/javascript "access plus 1 day"
ExpiresByType text/html "access plus 0 seconds"
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/xml
</IfModule>
`);
/* Vercel reads vercel.json before the build, so this file is written here and must be committed */
const cache=s=>({source:s,headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]});
if(!process.env.VERCEL) fs.writeFileSync(path.join(root,'vercel.json'),JSON.stringify({framework:null,installCommand:'',buildCommand:'node build.mjs',outputDirectory:'dist',trailingSlash:true,
  redirects:RED.map(([a,b])=>({source:a.endsWith('/')?a.slice(0,-1)+'{/}?':a,destination:b,statusCode:301})),
  headers:[cache('/img/(.*)'),cache('/fonts/(.*)'),{source:'/(.*)',has:[{type:'host',value:'.*\\.vercel\\.app'}],headers:[{key:'X-Robots-Tag',value:'noindex'}]}]},null,1)+'\n');
fs.writeFileSync(path.join(D,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pagesOut.map(p=>`<url><loc>${abs(p.url)}</loc>${p.mod?`<lastmod>${p.mod}</lastmod>`:''}${IM[p.image]?`<image:image><image:loc>${ogImg(p.image)}</image:loc></image:image>`:''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(D,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${S.url}/sitemap.xml\n`);
/* links copied from old text that point to pages that do not exist become plain text */
const okUrl=new Set([...pagesOut.map(p=>p.url),...RED.map(r=>r[0])]);const dead=new Set();
for(const p of pagesOut){const f=path.join(D,p.url,'index.html'),h=fs.readFileSync(f,'utf8');const n=h.replace(/<a href="(\/[^"?#]*\/)"[^>]*>([\s\S]*?)<\/a>/g,(m,u,x)=>okUrl.has(u)?m:(dead.add(u),x));if(n!==h)fs.writeFileSync(f,n)}
console.log(`Unlinked ${dead.size} dead links`);
console.log(`Built ${pagesOut.length} pages, ${RED.length} redirects -> dist/`);
