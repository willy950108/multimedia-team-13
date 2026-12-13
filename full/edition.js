(()=>{
const $=v=>document.querySelector(v);
const sound=$('#sound'),tools=$('#ed-start'),video=$('#present');
if(sound){
 const play=$('.play-sound'), buttons=document.querySelectorAll('[data-sound]');
 function state(){
  play.setAttribute('aria-label',sound.paused?'Play sample':'Pause sample');
  play.querySelector('path').setAttribute('d',sound.paused?'M6 3L21 12 6 21Z':'M5 4h5v16H5zm9 0h5v16h-5z');
 }
 function paint(){
  $('#played-rect').setAttribute('width',592*sound.currentTime/8);
  $('#sound-time').textContent='0:0'+Math.floor(sound.currentTime)+' / 0:08';
  if(!sound.paused)requestAnimationFrame(paint);
 }
 const start=()=>sound.play().catch(e=>{if(e.name!=='AbortError')$('#sound-note').textContent='Audio unavailable. Open Chapter 4 for the original files.'});
 play.onclick=()=>sound.paused?start():sound.pause();
 sound.onplay=()=>{state();paint()};sound.onpause=()=>{state();paint()};sound.onended=paint;
 buttons.forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  const playing=!sound.paused,at=sound.currentTime;
  buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));
  sound.src=b.dataset.sound;sound.currentTime=at>=7.99?0:at;
  if(playing)start();else paint()
 });
}
if(!tools&&!video)return;
const nav=[...document.querySelectorAll('.hub-next,.hub-list a[href^="section-"],.hub-bottom a[href^="section-"]')].filter(a=>a.getAttribute('href').includes('section-'));
nav.forEach(el=>el.dataset.base=el.getAttribute('href'));
function route(show){
 nav.forEach(el=>el.setAttribute('href',el.dataset.base+(show?'?show=1':'')));
}
if(video){
 route(document.body.classList.contains('showing'));
 document.addEventListener('video-mode',e=>route(e.detail.show));
 return
}
let show=new URL(location.href).searchParams.get('show')==='1';
function update(scroll){
 document.body.classList.toggle('on-stage',show);
 tools.textContent=show?'Read chapter':'Present';
 tools.setAttribute('aria-pressed',show);
 route(show);
 if(scroll){
  const u=new URL(location.href);u.hash='';
  if(show)u.searchParams.set('show','1');else u.searchParams.delete('show');
  try{history.replaceState(null,'',u.href)}catch{}
  window.scrollTo(0,0)
 }
}
tools.onclick=()=>{show=!show;update(true)};
document.addEventListener('keydown',e=>{if(show&&e.key==='Escape'&&!$('.hub-menu').open){show=false;update(true)}},true);
update(false);
})();
