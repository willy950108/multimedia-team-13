(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const url=new URL(location.href), scenes=all('.scene');
let zh=url.searchParams.get('lang')==='zh', show=url.searchParams.get('show')==='1', index=Math.max(0,scenes.findIndex(el=>el.id===location.hash.slice(1))), decode=false;
const msg=(en,cn)=>zh?cn:en;
function set(q,v){$(q).textContent=v}
function signed(n){return n>0?'+'+n:String(n)}
function move(){
 const d=+$('#shift').value,a=+$('#luma').value,p=d===3?100:0,delta=a-p, q=Math.sign(delta)*5*Math.round(Math.abs(delta)/5);
 $('.pred').style.setProperty('--cell',d+1);
 $('.real').style.setProperty('--tone',(48+(a-90)*1.5)+'%');
 set('#steps',d); set('#actual',a);set('#la',a);set('#lp',p);set('#residual',signed(delta));
 set('#feedback',d!==3?msg('The prediction is in cell '+(d+1)+'. Cell 4 has background value 0.', '預測的球在第 '+(d+1)+' 格。第 4 格預測到的是背景，亮度為 0。'):delta===0?msg('Both position and brightness match at this pixel.', '位置、亮度都對了，這個像素無須修正。'):msg('Same position. This pixel is '+Math.abs(delta)+(delta>0?' brighter.':' darker.'),'位置相同，這個像素的實際亮度比預測'+(delta>0?'高':'低')+' '+Math.abs(delta)+'。'));
 set('#rounding',msg('Residual ','殘差 ')+signed(delta)+' → '+signed(q)+'　·　'+msg('Reconstruction ','重建亮度 ')+p+(q<0?' − ':' + ')+Math.abs(q)+' = '+(p+q));
}
['#shift','#luma'].forEach(s=>$(s).addEventListener('input',move));
$('#reset-ball').onclick=()=>{$('#shift').value=3;$('#luma').value=106;move()};
function order(mode){
 decode=mode;
 const cards=$('.story'), from=all('.story > article').map(el=>[el,el.getBoundingClientRect()]);
 cards.append(decode?$('#between'):$('#forward'));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches && cards.offsetWidth && cards.animate){
  for(const [el,rect] of from){const after=el.getBoundingClientRect(); if(rect.x!==after.x||rect.y!==after.y)el.animate([{transform:'translate('+(rect.x-after.x)+'px,'+(rect.y-after.y)+'px)'},{transform:'none'}],{duration:380,easing:'ease-out'})}
 }
 $('#play-order').setAttribute('aria-pressed',!mode);$('#decode-order').setAttribute('aria-pressed',mode);
 set('#sequence',decode?'I₀ → P₂ → B₁':'I₀ → B₁ → P₂');
 set('#because',mode?msg('P₂ needs I₀. B₁ needs both. Decode P₂ early and save it for display.','P₂ 需要 I₀，B₁ 需要兩張。先解出 P₂，暫存起來，等 B₁ 播完再顯示 P₂。'):msg('We see the ball move left to right. Can we build B₁ before P₂ in this example?', '觀眾看到球從左往右跑。這個例子中，還沒有 P₂ 能完成 B₁ 嗎？'));
}
$('#play-order').onclick=()=>order(false);$('#decode-order').onclick=()=>order(true);
function estimate(){
 const rate=+$('#rate').value,sec=+$('#seconds').value,mb=rate*sec;
 set('#rate-value',rate+' Mb/s');set('#time-value',sec+' s');
 set('#megabytes',mb/8);set('#formula',rate+' Mb/s × '+sec+' s = '+mb+' Mb　·　'+mb+' ÷ 8 = '+(mb/8)+' MB');
 all('[data-sec]').forEach(b=>b.setAttribute('aria-pressed',sec===+b.dataset.sec));
}
['#rate','#seconds'].forEach(q=>$(q).oninput=estimate);
all('[data-sec]').forEach(b=>b.onclick=()=>{$('#seconds').value=b.dataset.sec;estimate()});
const zoom=$('#enlarged');
$('#zoom').onclick=e=>{if(zoom.showModal){e.preventDefault();zoom.showModal()}};
zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
function language(){
 document.documentElement.lang=zh?'zh-Hant':'en';
 document.title=msg('03 · Video Compression Technologies | Multimedia Compression','03 · 影片壓縮技術｜多媒體壓縮');
 set('#language',zh?'English':'中文');
 $('.drawing img').alt=msg('Reference ball in cell 1. Predicted and actual balls in cell 4. Residual 106 minus 100 equals +6.','第一格的球往右三格。預測球和實際球都在第四格，像素殘差 106 減 100 等於 6。');
 move();order(decode);estimate();
}
function render(scroll=false,write=true){
 document.body.classList.toggle('showing',show);
 scenes.forEach((s,j)=>s.hidden=show&&j!==index);
 set('#present',show?msg('Exit','離開'):msg('Present','上台模式'));
 set('#counter','0'+(index+1)+' / 04');set('#cue',['0:00–0:35','0:35–1:05','1:05–1:25','1:25–1:40'][index]);
 $('#prev').disabled=!index;$('#next').disabled=index===3;
 if(write){
  const target=new URL(location.href);
  if(zh)target.searchParams.set('lang','zh');else target.searchParams.delete('lang');
  if(show)target.searchParams.set('show','1');else target.searchParams.delete('show');
  if(show||scroll)target.hash=scenes[index].id;
  try{history.replaceState(null,'',target.href)}catch{}
 }
 if(scroll) {if(show)scrollTo(0,0);else scenes[index].scrollIntoView({block:'start'});}
 document.dispatchEvent(new CustomEvent('video-mode',{detail:{show,index}}));
}
function step(n){index=Math.min(3,Math.max(0,index+n));render(true)}
$('#language').onclick=()=>{zh=!zh;language();render()};
$('#present').onclick=()=>{show=!show;if(show)index=0;render(true)};
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
document.addEventListener('keydown',e=>{
 if(!show||e.defaultPrevented||zoom.open||$('.hub-menu').open||e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){show=false;render(true)}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
$('.hub-skip').addEventListener('click',()=>{if(show)scrollTo(0,0)});
window.addEventListener('hashchange',()=>{const n=scenes.findIndex(s=>'#'+s.id===location.hash);if(show&&n>=0){index=n;render(true)}});
language();render(false,false);
if(show)window.addEventListener('load',()=>scrollTo(0,0));
})();
