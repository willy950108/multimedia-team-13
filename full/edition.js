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
const body=document.body, bar=$('.ed-tools'), select=$('#ed-topic');
const back=$('#ed-prev'),forward=$('#ed-next'), demoButton=$('#ed-demo');
const demo=$('#live-demo'), hashId=()=>location.hash.slice(1);
const illustrations=[...document.querySelectorAll('#illustration .illustration img,#workflow img')];
const viewer=document.createElement('dialog');
if(illustrations.length&&viewer.showModal){
 viewer.className='ed-enlarge';
 viewer.setAttribute('aria-label','Enlarged illustration');
 const close=document.createElement('button'),large=document.createElement('img');
 close.textContent='Close ×';close.type='button';
 viewer.append(close);body.append(viewer);
 viewer.onclick=()=>viewer.close();
 for(const pic of illustrations){
  pic.addEventListener('click',()=>{
   if(!show)return;
   large.src=pic.src;large.alt=pic.alt;viewer.append(large);viewer.showModal();
  });
  pic.addEventListener('keydown',e=>{
   if(show&&(e.key===' '||e.key==='Enter')){e.preventDefault();pic.click()}
  });
 }
}
let showingDemo=false, returnY=0, number=0, scheduled=false;
// Only switch wording where the reading edition had expanded an original paragraph.
// A swap keeps every control, its current value, and all event listeners alive.
const replacements=[...document.querySelectorAll('template[data-wording]')].map(t=>{
 const target=document.getElementById(t.dataset.wording).children[Number(t.dataset.position)];
 return {target,copy:t.content,original:false};
});
function wording(useOriginal){
 for(const item of replacements){
  if(item.original===useOriginal)continue;
  const hold=document.createDocumentFragment();
  while(item.target.firstChild)hold.append(item.target.firstChild);
  item.target.append(item.copy);
  item.copy=hold;item.original=useOriginal;
 }
}
const topics=[...document.querySelectorAll('main section[id]')].filter(x=>x!==demo&&x.id!=='s6-example'&&x.querySelector('h2'));
for(const [i,section] of topics.entries()){
 const label=section.querySelector('h2').textContent.trim();
 const option=document.createElement('option');
 option.textContent=String(i+1).padStart(2,'0')+'   '+label;
 option.value=section.id;
 select.append(option);
}
function mark(i){
 number=Math.min(topics.length-1,Math.max(0,i));
 if(select.selectedIndex!==number)select.selectedIndex=number;
 back.disabled=number===0;
 forward.disabled=number===topics.length-1;
}
function offset(){
 return $('.hub-bar').offsetHeight+bar.offsetHeight+12;
}
function locate(){
 if(!show||showingDemo)return;
 const threshold=offset()+24;
 let i=0;
 while(i+1<topics.length&&topics[i+1].getBoundingClientRect().top<=threshold)i++;
 // Keep the selected entry when several short closing sections share the final screen.
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3&&number>=i)return;
 mark(i);
}
function follow(){
 if(scheduled||!show||showingDemo)return;
 scheduled=true; requestAnimationFrame(()=>{scheduled=false;locate()});
}
addEventListener('scroll',follow,{passive:true});
addEventListener('resize',follow);
function record(fragment){
 const u=new URL(location.href);u.hash=fragment||'';
 if(show)u.searchParams.set('show','1');else u.searchParams.delete('show');
 try{history.replaceState(null,'',u.href)}catch{}
}
function position(y){window.scrollTo({top:Math.max(0,y),behavior:'instant'})}
function go(i,write=true){
 mark(i);
 const section=topics[number];
 position(number===0?0:scrollY+section.getBoundingClientRect().top-offset());
 if(write)record(section.id);
}
function switchDemo(enabled,write=true){
 if(enabled===showingDemo)return;
 if(enabled)returnY=window.scrollY;
 document.querySelectorAll('audio').forEach(audio=>{if(!audio.paused)audio.pause()});
 showingDemo=enabled;
 body.classList.toggle('show-demo',enabled);
 demoButton.textContent=enabled?'Back to topic':'Demo';
 demoButton.setAttribute('aria-expanded',String(enabled));
 // A hidden table can only be measured after it becomes visible again.
 window.dispatchEvent(new Event('resize'));
 position(enabled?0:returnY);
 if(!enabled){
  const restore=returnY;
  requestAnimationFrame(()=>{if(show&&!showingDemo)position(restore)});
 }
 if(write)record(enabled?'live-demo':topics[number].id);
}
function openAnchor(){
 if(!show)return;
 const id=hashId();
 if(['live-demo','s6-example','s6-math'].includes(id)){switchDemo(true,false);return}
 if(showingDemo)switchDemo(false,false);
 const target=document.getElementById(id);
 if(!target||id==='top'||id==='main'){go(0,false);return}
 const i=topics.indexOf(target);
 if(i>=0){go(i,false);return}
 mark(topics.findIndex(t=>t.contains(target)));
 position(scrollY+target.getBoundingClientRect().top-offset());
}
addEventListener('hashchange',openAnchor);
select.addEventListener('change',()=>go(select.selectedIndex));
back.onclick=()=>go(number-1);
forward.onclick=()=>go(number+1);
demoButton.onclick=()=>switchDemo(!showingDemo);
demo.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(showingDemo&&link&&link.hash!=='#live-demo')switchDemo(false,false);
});
function update(scroll){
 if(showingDemo)switchDemo(false,false);
 wording(show);
 if(viewer.showModal)for(const img of illustrations){
  if(show){img.setAttribute('role','button');img.tabIndex=0;img.title='Enlarge diagram'}
  else{for(const key of ['role','tabindex','title'])img.removeAttribute(key)}
 }
 document.body.classList.toggle('on-stage',show);
 tools.textContent=show?'Read chapter':'Present';
 tools.setAttribute('aria-pressed',show);
 route(show);
 if(scroll){
  if(show)go(0);
  else{
   const section=topics[number];
   record(number?section.id:'');
   position(number?window.scrollY+section.getBoundingClientRect().top-$('.hub-bar').offsetHeight-12:0);
  }
 }
 window.dispatchEvent(new Event('resize'));
}
tools.onclick=()=>{show=!show;update(true)};
document.addEventListener('keydown',e=>{
 if(!show||viewer.open||e.defaultPrevented||$('.hub-menu').open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'&&!e.target.matches('select')){
  if(showingDemo)switchDemo(false);else{show=false;update(true)}
  return;
 }
 if(showingDemo||e.target.closest('input,textarea,select,audio,video,[contenteditable]'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();go(number+(e.key==='ArrowRight'?1:-1));
 }
},true);
update(false);
if(show){openAnchor();addEventListener('load',openAnchor,{once:true})}
})();
