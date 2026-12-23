const menu=document.querySelector('#menu'),nav=document.querySelector('nav'),theme=document.querySelector('#theme');
function setMenu(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
function highlight(){
 let current='#about';
 for(const item of document.querySelectorAll('main section[id],footer'))if(item.getBoundingClientRect().top<160)current='#'+item.id;
 for(const link of nav.querySelectorAll("a"))link.classList.toggle('active',link.hash===current);
}
document.addEventListener('scroll',highlight);highlight();
function setLight(light){
 document.documentElement.classList.toggle('light',light);
 theme.setAttribute('aria-pressed',light);
}
try{setLight(localStorage.theme==='light')}catch{}
theme.onclick=()=>{
 const light=!document.documentElement.classList.contains('light');
 setLight(light);
 try{localStorage.theme=light?'light':'dark'}catch{}
};
const card=document.querySelector('#badge'),pivot=card.parentElement;
let angle=-5,velocity=0,frame,start,grab,last;
function render(){pivot.style.transform='rotate('+angle+'deg)'}
function tick(now){
 const dt=Math.min(.032,(now-last)/1000);last=now;
 velocity+=(-48*(angle+5)-3.8*velocity)*dt;
 angle+=velocity*dt;render();
 if(Math.abs(angle+5)+Math.abs(velocity)>.05)frame=requestAnimationFrame(tick);
}
function swing(){
 cancelAnimationFrame(frame);
 last=performance.now();frame=requestAnimationFrame(tick);
}
card.onpointerdown=e=>{
 if(!e.isPrimary)return;
 cancelAnimationFrame(frame);card.setPointerCapture(e.pointerId);start=e.clientX;grab=angle;
};
card.onpointermove=e=>{
 if(!card.hasPointerCapture(e.pointerId))return;
 angle=Math.max(-25,Math.min(25,grab-(e.clientX-start)/5));render();
};
card.onlostpointercapture=()=>{velocity=Math.abs(angle-grab)<1?70:0;swing()};
card.onclick=e=>{if(e.detail===0){velocity=85;swing()}};
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){velocity=42;swing()}

const get=id=>document.getElementById(id);
const contact=get('contact');
document.querySelector('.hello').onclick=()=>{pauseVideos();contact.showModal();refreshAll()};
contact.querySelector('.dismiss').onclick=()=>contact.close();
const message=get('message');
message.oninput=()=>message.setCustomValidity(message.value.trim()?'':'Please enter a message.');

const more=get('more'),extras=get('extras');
function toggleExtras(open){
 extras.classList.toggle('expanded',open);
 more.setAttribute('aria-expanded',String(open));
}
more.onclick=()=>toggleExtras(!extras.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!more.contains(e.target))toggleExtras(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleExtras(false)});
const viewer=get('viewer'),large=viewer.querySelector('img');
const videos=[...document.querySelectorAll('video')];
const certificate=get('certificate');
const dialogs=[contact,viewer,certificate];
const onScreen=new Set(),manualPause=new Set();
const blocked=()=>document.hidden||dialogs.some(dialog=>dialog.open);
function syncVideo(video){
 if(blocked()||!onScreen.has(video)){
  if(!video.paused)video.pause();
 }else if(video.paused&&!manualPause.has(video)){
  video.play().catch(()=>{}); // Native controls remain available if autoplay is blocked.
 }
}
function pauseVideos(){videos.forEach(video=>video.pause())}
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting)onScreen.add(target);
  else onScreen.delete(target);
  syncVideo(target);
 }
});
for(const video of videos){
 video.muted=true;
 video.addEventListener('pause',()=>{
  if(video.paused&&onScreen.has(video)&&!blocked())manualPause.add(video);
 });
 video.addEventListener('play',()=>{
  manualPause.delete(video);
  if(blocked()||!onScreen.has(video))video.pause();
 });
 observer.observe(video);
}
for(const button of document.querySelectorAll('.view-cert')){
 button.onclick=()=>{
  const image=certificate.querySelector('img');
  get('cert-title').textContent=image.alt=button.dataset.title;
  image.src=certificate.querySelector('a').href=button.dataset.cert;
  certificate.showModal();
  refreshAll();
 };
}
certificate.querySelector('button').onclick=()=>certificate.close();
const galleries=[];
let activeGallery;
function refreshAll(){videos.forEach(syncVideo);galleries.forEach(item=>item.schedule())}
function swipe(image,move){
 let x,y;
 image.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 image.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
  if(Math.abs(dx)>Math.max(45,Math.abs(dy))){if(e.cancelable)e.preventDefault();move(dx<0?1:-1)}
 };
}
for(const gallery of document.querySelectorAll('.gallery')){
 const slide=gallery.querySelector('.slide'),strip=gallery.querySelector('.strip');
 const thumbs=[...strip.children],buttons=gallery.querySelectorAll('.controls button');
 const [back,play,next]=buttons;
 let visible=false,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,index=0,timer;
 function schedule(){
  clearInterval(timer);
  play.classList.toggle('is-playing',auto);
  play.setAttribute('aria-label',auto?'Pause slideshow':'Play slideshow');
  if(auto&&visible&&!blocked())timer=setInterval(()=>show(index+1),2500);
 }
 function show(n){
  index=(n+thumbs.length)%thumbs.length;
  const thumb=thumbs[index],count=(index+1)+' / '+thumbs.length;
  slide.src=thumb.firstElementChild.src;slide.alt=thumb.title;
  gallery.querySelector('.caption').textContent=thumb.title;
  gallery.querySelector('.counter').textContent=count;
  thumbs.forEach(b=>b.setAttribute('aria-pressed',String(b===thumb)));
  strip.scrollLeft=thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2;
  if(viewer.open&&activeGallery===api){
   large.src=slide.src;large.alt=thumb.title;
   viewer.querySelector('span').textContent=thumb.title+' · '+count;
  }
 }
 function select(n){auto=false;show(n);schedule()}
 function move(amount){select(index+amount)}
 const api={move,schedule};
 galleries.push(api);
 thumbs.forEach((thumb,i)=>thumb.onclick=()=>select(i));
 back.onclick=()=>move(-1);next.onclick=()=>move(1);
 play.onclick=()=>{auto=!auto;schedule()};
 gallery.querySelector('.enlarge').onclick=()=>{
  activeGallery=api;select(index);pauseVideos();viewer.showModal();show(index);refreshAll();
 };
 gallery.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
 };
 swipe(slide,move);
 show(0);schedule();
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.25}).observe(gallery);
}
const [prevLarge,nextLarge]=viewer.querySelectorAll('.controls button');
prevLarge.onclick=()=>activeGallery.move(-1);
nextLarge.onclick=()=>activeGallery.move(1);
viewer.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();activeGallery.move(e.key==='ArrowLeft'?-1:1)}
};
swipe(large,d=>activeGallery.move(d));
get('close').onclick=()=>viewer.close();
for(const dialog of dialogs){
 dialog.onclose=refreshAll;
 dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
 };
}
document.addEventListener('visibilitychange',refreshAll);

// Gently drifting nodes respond to the pointer without capturing scroll or taps.
const canvas=get('ocean'),ctx=canvas.getContext('2d'),hero=canvas.parentElement;
let width,height,points=[],pointer=null,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,onscreen=true,raf,stamp=0;
function resize(){
 width=hero.clientWidth;height=hero.clientHeight;
 const scale=Math.min(2,devicePixelRatio);
 canvas.width=width*scale;canvas.height=height*scale;
 ctx.setTransform(scale,0,0,scale,0,0);
 points=Array.from({length:Math.min(114,Math.round(width*height/11500))},()=>({x:Math.random()*width,y:Math.random()*height,vx:Math.random()*.44-.22,vy:Math.random()*.32-.16}));
 paint(false);
}
function paint(move){
 ctx.clearRect(0,0,width,height);
 ctx.fillStyle=ctx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent');
 for(const p of points){
  if(move){
   p.x=(p.x+p.vx+width)%width;p.y=(p.y+p.vy+height)%height;
   if(pointer){
    const x=p.x-pointer.x,y=p.y-pointer.y,k=Math.max(0,1-Math.hypot(x,y)/165)*.038;
    p.x-=y*k;p.y+=x*k;
   }
  }
 }
 const nodes=pointer?[...points,pointer]:points;
 nodes.forEach((p,i)=>{
  for(let j=0;j<i;j++){
   const q=nodes[j],d=Math.hypot(p.x-q.x,p.y-q.y),limit=p===pointer?200:142;
   if(d>limit)continue;
   ctx.globalAlpha=(1-d/limit)*(p===pointer?.76:.23);
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
  }
  for(const r of [7,3.5,1.45]){
   ctx.globalAlpha=r>4?.045:r>2?.14:.68;
   ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
  }
 });
}
function loop(now){
 if(now-stamp>32){paint(true);stamp=now}
 raf=requestAnimationFrame(loop);
}
function sync(){
 cancelAnimationFrame(raf);
 if(running&&onscreen&&!document.hidden)raf=requestAnimationFrame(loop);
 get('motion').classList.toggle('is-playing',running);
 get('motion').setAttribute('aria-label',(running?'Pause':'Play')+' background motion');
}
hero.onpointermove=e=>{const r=hero.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top}};
hero.onpointerleave=()=>pointer=null;
get('motion').onclick=()=>{running=!running;sync()};
new ResizeObserver(resize).observe(hero);
new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;sync()}).observe(hero);
document.addEventListener('visibilitychange',sync);

// Draw frames into the page so playback does not depend on a native video overlay.
function setupPlayer(video){
 const player=video.parentElement;
 if(!player?.querySelector)return;
 const screen=player.querySelector('.screen'),canvas=screen.querySelector('canvas');
 const context=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 if(!context)return;
 const toggle=player.querySelector('.toggle'),seek=player.querySelector('input');
 const clock=player.querySelector('.clock'),expand=player.querySelector('.expand');
 let frame=0,previous=-1,checked=false,retried=false;
 const title=video.getAttribute('aria-label');
 function update(){
  const state=video.paused?'Play':'Pause';
  toggle.textContent=state;
  toggle.setAttribute('aria-label',state+' '+title);
  clock.textContent=Math.floor(video.currentTime/60)+':'+String(Math.floor(video.currentTime%60)).padStart(2,'0');
  if(Number.isFinite(video.duration))seek.max=video.duration;
  seek.value=video.currentTime;
 }
 function retry(){
  if(!retried&&!video.currentSrc.endsWith('.mp4')){
   retried=true;
   video.src=player.querySelector('.original').href;
   video.load();
   if(onScreen.has(video)&&!blocked())video.play().catch(()=>update());
  }else player.classList.add('failed');
 }
 function paint(){
  if(video.readyState<2||!video.videoWidth||video.currentTime===previous)return;
  previous=video.currentTime;
  if(canvas.width!==video.videoWidth||canvas.height!==video.videoHeight){
   canvas.width=video.videoWidth;canvas.height=video.videoHeight;
  }
  context.drawImage(video,0,0);
  if(!checked){
   const sample=context.getImageData(canvas.width/2-24,canvas.height/2-24,48,48).data;
   if(!sample.some((v,i)=>i%4!==3&&v>12)){
    if(video.currentTime>.3)retry();
    return;
   }
   checked=true;
   canvas.style.visibility='visible';
   player.classList.remove('failed');
  }
 }
 function loop(){
  paint();
  if(!video.paused&&!video.ended){
   frame=video.requestVideoFrameCallback?video.requestVideoFrameCallback(loop):requestAnimationFrame(loop);
  }else frame=0;
 }
 function start(){update();if(!frame)loop()}
 function change(){
  if(video.paused){
   manualPause.delete(video);
   video.play().catch(()=>{player.classList.add('failed');update()});
  }else{
   manualPause.add(video);video.pause();
  }
 }
 canvas.style.visibility='hidden';
 video.controls=false;
 video.tabIndex=-1;
 player.classList.add('enhanced');
 toggle.onclick=screen.onclick=change;
 seek.oninput=()=>{if(Number.isFinite(video.duration))video.currentTime=Number(seek.value)};
 expand.onclick=()=>{
  if(document.fullscreenElement)document.exitFullscreen();
  else if(player.requestFullscreen)player.requestFullscreen().catch(()=>video.webkitEnterFullscreen?.());
  else video.webkitEnterFullscreen?.();
 };
 video.addEventListener('playing',start);
 video.addEventListener('loadeddata',paint);
 video.addEventListener('seeked',paint);
 video.addEventListener('pause',()=>{paint();update()});
 video.addEventListener('timeupdate',update);
 video.addEventListener('error',retry);
 if(video.error)retry();
 else start();
}
videos.forEach(setupPlayer);
