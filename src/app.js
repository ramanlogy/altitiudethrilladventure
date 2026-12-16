(function(){
var d=document,$=function(s){return d.querySelector(s)},mb=$('#mb'),nav=$('#nav');
var bd=d.body,rest=[].slice.call(d.querySelectorAll('main,footer,.top,.mbar,.hd>.w>.logo'));
function drawer(o){nav.classList.toggle('on',o);d.documentElement.classList.toggle('lock',o);mb.setAttribute('aria-expanded',o);rest.forEach(function(x){x.inert=o});if(!o)ds.forEach(function(x){x.open=false});(o?$('#mx'):mb).focus({preventScroll:true})}
mb.addEventListener('click',function(e){e.stopPropagation();drawer(true)});$('#mx').addEventListener('click',function(){drawer(false)});
d.addEventListener('click',function(e){if(nav.classList.contains('on')&&!e.target.closest('#nav'))drawer(false)});
matchMedia('(min-width:1081px)').addEventListener('change',function(){if(nav.classList.contains('on'))drawer(false)});
var ly=scrollY;function sc(){var y=scrollY;bd.classList.toggle('sc',y>60);if(Math.abs(y-ly)>6){bd.classList.toggle('nh',y>ly&&y>260&&!nav.querySelector('[open]')&&!nav.classList.contains('on'));ly=y}}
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
var rp=$('.rp');if(rp)rp.addEventListener('click',function(){var o=$('.rt').classList.toggle('off');rp.setAttribute('aria-pressed',o);rp.textContent=o?'Play':'Pause'});
var F=$('#filter');if(F){var cs=[].slice.call(d.querySelectorAll('.card')),q=new URLSearchParams(location.search);
['q','r','d','l'].forEach(function(k){if(q.get(k))F.elements[k].value=q.get(k)});
var run=function(){var w=F.q.value.toLowerCase().trim().split(/\s+/),r=F.r.value,l=F.l.value,z=F.elements.d.value.split('-'),n=0;
cs.forEach(function(c){var s=c.dataset,ok=w.every(function(x){return s.n.indexOf(x)>-1})&&(!r||s.r.split(' ').indexOf(r)>-1)&&(!l||s.l===l)&&(z.length<2||(+s.d>=+z[0]&&+s.d<=+z[1]));c.hidden=!ok;if(ok)n++});
$('#count').textContent=n+(n===1?' trip':' trips');$('#none').hidden=n>0;
var p=new URLSearchParams();['q','r','d','l'].forEach(function(k){if(F.elements[k].value)p.set(k,F.elements[k].value)});history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:''))};
F.addEventListener('input',run);F.addEventListener('submit',function(e){e.preventDefault()});$('#clr').addEventListener('click',function(){F.q.value=F.r.value=F.l.value=F.elements.d.value='';run()});run()}
})();
