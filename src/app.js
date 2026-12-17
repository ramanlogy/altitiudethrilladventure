(function(){
var d=document,$=function(s){return d.querySelector(s)},mb=$('#mb'),nav=$('#nav');
var bd=d.body,rest=[].slice.call(d.querySelectorAll('main,footer,.top,.mbar,.hd>.w>.logo'));
function drawer(o){nav.classList.toggle('on',o);d.documentElement.classList.toggle('lock',o);mb.setAttribute('aria-expanded',o);rest.forEach(function(x){x.inert=o});if(!o)ds.forEach(function(x){x.open=false});(o?$('#mx'):mb).focus({preventScroll:true})}
mb.addEventListener('click',function(e){e.stopPropagation();drawer(true)});$('#mx').addEventListener('click',function(){drawer(false)});
d.addEventListener('click',function(e){if(nav.classList.contains('on')&&!e.target.closest('#nav'))drawer(false)});
matchMedia('(min-width:1081px)').addEventListener('change',function(){if(nav.classList.contains('on'))drawer(false)});
var ly=scrollY;function sc(){var y=scrollY;if(Math.abs(y-ly)>6){bd.classList.toggle('nh',y>ly&&y>260&&!nav.querySelector('[open]')&&!nav.classList.contains('on'));ly=y}}
addEventListener('scroll',sc,{passive:true});
var ds=[].slice.call(nav.querySelectorAll('details'));
ds.forEach(function(x){x.addEventListener('toggle',function(){if(x.open)ds.forEach(function(y){if(y!==x)y.open=false})})});
sc();nav.addEventListener('focusin',function(){bd.classList.remove('nh')});
ds.forEach(function(x){x.querySelector('.bk').addEventListener('click',function(){x.open=false;x.firstElementChild.focus()});x.addEventListener('toggle',function(){if(x.open&&nav.classList.contains('on')){nav.scrollTop=0;x.querySelector('.bk').focus({preventScroll:true})}})});
var hov=matchMedia('(hover:hover) and (min-width:1081px)'),tm;
ds.forEach(function(x){x.addEventListener('mouseenter',function(){if(!hov.matches)return;clearTimeout(tm);tm=setTimeout(function(){x.open=true},90)});
x.addEventListener('mouseleave',function(){if(!hov.matches)return;clearTimeout(tm);tm=setTimeout(function(){x.open=false},260)});
x.firstElementChild.addEventListener('click',function(e){if(hov.matches&&e.detail>0){e.preventDefault();clearTimeout(tm);x.open=true}})});
d.addEventListener('click',function(e){if(!e.target.closest('#nav'))ds.forEach(function(x){x.open=false})});
d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var o=ds.filter(function(x){return x.open})[0];if(o){o.open=false;o.firstElementChild.focus()}else if(nav.classList.contains('on'))drawer(false)});
d.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(){var l=d.querySelectorAll(b.dataset.open+' details'),o=b.dataset.s!=='1';l.forEach(function(x){x.open=o});b.dataset.s=o?'1':'';b.textContent=o?'Close all days':'Open all days'})});
d.querySelectorAll('form[data-wa]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var m=[];new FormData(f).forEach(function(v,k){if(v)m.push(k+': '+v)});var t='Hello Altitude Thrill,\n\n'+m.join('\n');
if(e.submitter&&e.submitter.value==='mail')location.href='mailto:'+f.dataset.mail+'?subject='+encodeURIComponent('Trip enquiry'+(f.Trip.value?': '+f.Trip.value:''))+'&body='+encodeURIComponent(t);
else window.open('https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent(t),'_blank','noopener')})});
d.querySelectorAll('.pr').forEach(function(pr){var pb=pr.parentNode.querySelector('.pb'),pp=pb.querySelector('.pp0'),real=[].slice.call(pr.children),still=matchMedia('(prefers-reduced-motion:reduce)'),raf=0,goal=0,busy=false,off=still.matches,hold=false,seen=false,tmr;
real.forEach(function(c){var k=c.cloneNode(true);k.setAttribute('aria-hidden','true');k.querySelectorAll('a,button').forEach(function(a){a.tabIndex=-1});pr.appendChild(k)});pb.hidden=false;
var stepW=function(){return real[1].offsetLeft-real[0].offsetLeft},loopW=function(){return pr.children[real.length].offsetLeft-real[0].offsetLeft};
var stop=function(){cancelAnimationFrame(raf);busy=false;pr.classList.remove('mv')};
var go=function(n){var w=stepW(),L=loopW(),x=pr.scrollLeft,i=busy?goal:Math.round(x/w);stop();if(n<0&&i<1){x+=L;i+=real.length}if(n>0&&i>=real.length){x-=L;i-=real.length}
pr.classList.add('mv');pr.scrollLeft=x;goal=i+n;var to=goal*w,t0=0;if(still.matches){pr.scrollLeft=to;stop();return}busy=true;
raf=requestAnimationFrame(function f(t){t0=t0||t;var p=Math.min((t-t0)/1200,1),e=p<.5?4*p*p*p:1-Math.pow(2-2*p,3)/2;pr.scrollLeft=x+(to-x)*e;if(p<1)raf=requestAnimationFrame(f);else{if(to>=L-1)pr.scrollLeft=to-L;stop()}})};
var tick=function(){clearInterval(tmr);tmr=setInterval(function(){if(!off&&!hold&&seen&&!busy&&!d.hidden&&!pr.querySelector('.open'))go(1)},4500)};
var lab=function(){pp.setAttribute('aria-label',off?'Start sliding':'Pause sliding');pp.querySelector('path').setAttribute('d',off?'M8 5l11 7-11 7z':'M8 5v14M16 5v14')};
pb.querySelector('.pl0').addEventListener('click',function(){go(-1);tick()});pb.querySelector('.pn0').addEventListener('click',function(){go(1);tick()});pp.addEventListener('click',function(){off=!off;lab()});
pr.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hold=true});pr.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hold=false});
pr.addEventListener('focusin',function(){if(pr.matches(':focus-visible')||pr.querySelector(':focus-visible'))hold=true});pr.addEventListener('focusout',function(){hold=false});
pr.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){stop();tick()}},{passive:true});
pr.addEventListener('touchstart',function(){stop();hold=true},{passive:true});['touchend','touchcancel'].forEach(function(v){pr.addEventListener(v,function(){hold=false;tick()},{passive:true})});
pr.addEventListener('scrollend',function(){if(!busy&&!hold&&pr.scrollLeft>=loopW()-1)pr.scrollLeft-=loopW()});
new IntersectionObserver(function(e){seen=e[0].isIntersecting},{threshold:.3}).observe(pr);lab();tick()});
d.querySelectorAll('.rvc').forEach(function(c){var x=c.querySelector('.rx'),b=c.querySelector('.rmo');if(x.scrollHeight>x.clientHeight+2){b.hidden=false;b.addEventListener('click',function(){var o=c.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Less':'More'})}});
var F=$('#filter');if(F){var cs=[].slice.call(d.querySelectorAll('.card')),q=new URLSearchParams(location.search);
['q','r','d','l'].forEach(function(k){if(q.get(k))F.elements[k].value=q.get(k)});
var run=function(){var w=F.q.value.toLowerCase().trim().split(/\s+/),r=F.r.value,l=F.l.value,z=F.elements.d.value.split('-'),n=0;
cs.forEach(function(c){var s=c.dataset,ok=w.every(function(x){return s.n.indexOf(x)>-1})&&(!r||s.r.split(' ').indexOf(r)>-1)&&(!l||s.l===l)&&(z.length<2||(+s.d>=+z[0]&&+s.d<=+z[1]));c.hidden=!ok;if(ok)n++});
$('#count').textContent=n+(n===1?' trip':' trips');$('#none').hidden=n>0;
var p=new URLSearchParams();['q','r','d','l'].forEach(function(k){if(F.elements[k].value)p.set(k,F.elements[k].value)});history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:''))};
F.addEventListener('input',run);F.addEventListener('submit',function(e){e.preventDefault()});$('#clr').addEventListener('click',function(){F.q.value=F.r.value=F.l.value=F.elements.d.value='';run()});run()}
})();
