(()=>{"use strict";const base="../../assets/pixel-poppy-v11-cursors/",lab=document.getElementById("cursor-lab"),stage=document.getElementById("lab-playground"),select=document.getElementById("lab-role"),status=document.getElementById("lab-state"),ghost=document.getElementById("lab-ghost"),input=document.getElementById("lab-input"),data=JSON.parse(document.getElementById("cursor-data").textContent);
let inside=false,role="Arrow",mode="normal",current="",last=performance.now(),typed=false,nudged=false,x=0,y=0,timer=0,typingTimer=0,mouseTarget=null;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;const demoNative=64;const demoSize=document.getElementById("lab-size");const sleepInput=document.getElementById("lab-sleep"),textPauseInput=document.getElementById("lab-text-pause"),textWaitInput=document.getElementById("lab-text-wait");function seconds(el,fallback){const v=Number(el.value);return Number.isFinite(v)&&v>=1&&v<=3600?v*1000:fallback*1000}function demoScale(){return Number(demoSize.value)/demoNative}function demoResize(){const v=Number(demoSize.value);ghost.style.width=v+"px";ghost.style.height=v+"px";if(data[current]){ghost.style.left=(x-data[current].x*demoScale())+"px";ghost.style.top=(y-data[current].y*demoScale())+"px"}}
function show(name,label){if(current===name)return;const m=data[name];if(!m)return;current=name;ghost.src=base+name+(reduced?".png":".webp");ghost.style.left=(x-m.x*demoScale())+"px";ghost.style.top=(y-m.y*demoScale())+"px";status.textContent=label;}
function position(e){x=e.clientX;y=e.clientY;const m=data[current]||data.Arrow;ghost.style.left=(x-m.x*demoScale())+"px";ghost.style.top=(y-m.y*demoScale())+"px";}
const labels={normal:"Hazır",typing:"Yazıyor",practice:"Çekiç antrenmanı",enter:"Uykuya geçiyor",sleep:"Uyuyor · Zzz",wake:"Uyanıyor",nudge:"Q · Hammer Shock"};
function visual(name,label){show(name,label||labels[mode]);}
function cancel(){clearTimeout(timer);clearTimeout(typingTimer);}
function later(ms,fn){clearTimeout(timer);timer=setTimeout(()=>{if(inside||document.activeElement===input)fn()},ms);}
function normal(){mode="normal";visual(role,select.options[select.selectedIndex].textContent==="Otomatik"?(role==="Arrow_Hover"?"Altın parıltılı hover":role==="Hand"?"Bağlantı":labels.normal):select.options[select.selectedIndex].textContent);}
function enter(){mode="enter";visual("Arrow_Enter");later(data.Arrow_Enter.ms,()=>{mode="sleep";visual("Arrow_Sleep");later(180000+Math.random()*180000,()=>{mode="practice";visual("Arrow_RarePractice","R · Keeper’s Verdict");later(data.Arrow_RarePractice.ms,enter)})});}
function practice(){mode="practice";visual("Arrow_Practice");later(data.Arrow_Practice.ms,enter);}
function wake(){mode="wake";visual("Arrow_Wake");later(data.Arrow_Wake.ms,normal);}
function activity(e,newRole){if(e&&"clientX" in e)position(e);last=performance.now();nudged=false;cancel();if(newRole&&role!==newRole){role=newRole;typed=false;}if(mode==="sleep"||mode==="enter"||mode==="practice"||mode==="nudge"){wake()}else if(mode!=="typing"||role!=="IBeam"){normal()}}
function targetRole(e){const r=select.value==="auto"?(e.target.closest("[data-lab-role]")?.dataset.labRole||"Arrow"):select.value;return r==="Arrow"&&(e.buttons&1)?"Arrow_Hover":r;}
function activate(e){if(e.pointerType==="touch")return;inside=true;stage.classList.add("custom");ghost.classList.add("visible");mouseTarget=e.target;activity(e,targetRole(e));}
stage.addEventListener("pointerenter",activate);stage.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;if(!inside)activate(e);else{const r=targetRole(e);if(e.movementX||e.movementY||r!==role){mouseTarget=e.target;activity(e,r)}else position(e)}});
stage.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch")activity(e,targetRole(e));});stage.addEventListener("pointerup",e=>{if(e.pointerType!=="touch"&&inside)activity(e,targetRole(e));});
stage.addEventListener("pointerleave",()=>{inside=false;stage.classList.remove("custom");ghost.classList.remove("visible");cancel();mode="normal";current="";status.textContent="Alanı dene";});
select.addEventListener("change",()=>{role=select.value==="auto"?"Arrow":select.value;typed=false;cancel();mode="normal";current="";normal();last=performance.now();});
input.addEventListener("keydown",()=>{last=performance.now();nudged=false;typed=true;cancel();role="IBeam";mode="typing";visual("IBeam_Typing");typingTimer=setTimeout(()=>{if(mode==="typing"){mode="normal";visual("IBeam","Yazmaya hazır")}},650);});
function tick(){if(!inside||document.hidden||reduced)return;const elapsed=performance.now()-last;if(mode==="normal"&&role==="IBeam"&&typed&&!nudged&&elapsed>=seconds(textPauseInput,15)){mode="nudge";nudged=true;visual("IBeam_Nudge");later(data.IBeam_Nudge.ms,()=>{mode="normal";visual("IBeam","Dinleniyor")});}else if(mode==="normal"&&((role!=="IBeam"&&elapsed>=seconds(sleepInput,10))||(role==="IBeam"&&elapsed>=(typed?(seconds(textPauseInput,15)+seconds(textWaitInput,10)):seconds(sleepInput,10))))){if(role==="IBeam"&&typed)enter();else if(Math.random()<.5)enter();else practice();}}
setInterval(tick,250);demoSize.addEventListener("change",demoResize);for(const e of [sleepInput,textPauseInput,textWaitInput])e.addEventListener("change",()=>{last=performance.now();nudged=false});document.getElementById("lab-reset").addEventListener("click",()=>{sleepInput.value=10;textPauseInput.value=15;textWaitInput.value=10;demoSize.value=demoNative;demoResize();last=performance.now();nudged=false});demoResize();
document.querySelectorAll("[data-pose-role]").forEach(b=>b.addEventListener("click",()=>{select.value=b.dataset.poseRole;select.dispatchEvent(new Event("change"));lab.scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});select.focus({preventScroll:true});}));
stage.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.labRole==="Wait"){status.textContent="Yükleme deneniyor";}else if(b.dataset.labRole==="Hand")status.textContent="Tıklama başarılı";}));
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancel();inside=false;stage.classList.remove("custom");ghost.classList.remove("visible");mode="normal";current="";}});
normal();status.textContent="Alanı dene";
const pixelArtStyle=true;

// Independent resolution preview: the displayed cursor footprint remains unchanged.
// ImageDecoder is optional. The ordinary animated image is retained when unsupported.
const pixelSelect=document.getElementById("lab-pixel-size"),pixelCanvas=document.getElementById("lab-pixel-canvas"),pixelStatus=document.getElementById("lab-pixel-status");
const ctx=pixelCanvas.getContext("2d");
let pixelKey="",pixelStart=0,pixelFrames=[],pixelLoading=false,pixelGeneration=0,pixelFailed=false,pixelAbort=null,lastFrame=-1,lastRes=0;
function disposeFrames(){for(const f of pixelFrames){try{f.close()}catch{}}pixelFrames=[]}
function pixelHide(){pixelCanvas.classList.remove("visible");ghost.style.visibility="";lastFrame=-1}
function pixelStop(){pixelGeneration++;if(pixelAbort)pixelAbort.abort();pixelAbort=null;pixelKey="";pixelLoading=false;pixelFailed=false;disposeFrames();pixelHide()}
async function pixelLoad(name){
 const gen=++pixelGeneration;if(pixelAbort)pixelAbort.abort();pixelAbort=new AbortController();
 disposeFrames();pixelKey=name;pixelLoading=true;pixelFailed=false;lastFrame=-1;pixelStart=performance.now();
 let decoder=null,local=[];
 try{
  const r=await fetch(base+name+".webp",{signal:pixelAbort.signal});if(!r.ok)throw Error("image");
  const buffer=await r.arrayBuffer();if(gen!==pixelGeneration)return;
  decoder=new ImageDecoder({data:buffer,type:"image/webp",preferAnimation:true});await decoder.tracks.ready;
  const count=decoder.tracks.selectedTrack?.frameCount||1;
  for(let k=0;k<count;k++){
   const f=await decoder.decode({frameIndex:k,completeFramesOnly:true});
   if(gen!==pixelGeneration){f.image.close();return}
   local.push(f.image);
  }
  if(gen!==pixelGeneration)return;
  pixelFrames=local;local=[];pixelLoading=false;pixelStart=performance.now();
 }catch(e){
  if(gen===pixelGeneration){pixelFailed=true;pixelLoading=false;pixelStatus.textContent="Bu tarayıcıda çözünürlük önizlemesi sınırlı; Windows paketinde çalışır.";pixelHide()}
 }finally{for(const f of local)try{f.close()}catch{};if(decoder)try{decoder.close()}catch{}}
}
function pixelTick(now){
 const resolution=Number(pixelSelect.value),display=Number(demoSize.value);
 ghost.style.imageRendering=(pixelArtStyle||display>resolution)?"pixelated":"auto";
 if(!inside||document.hidden||resolution===demoNative){if(pixelKey)pixelStop();else pixelHide();requestAnimationFrame(pixelTick);return}
 if(!reduced&&typeof ImageDecoder==="undefined"){pixelStatus.textContent="Bu tarayıcı animasyon çözünürlüğünü değiştiremiyor; Windows paketinde çalışır.";pixelHide();requestAnimationFrame(pixelTick);return}
 if(!reduced&&pixelKey!==current&&current){pixelLoad(current)}
 if(!pixelFailed&&((reduced&&ghost.complete&&ghost.naturalWidth)||(pixelFrames.length>0&&pixelKey===current))){
  const frameIndex=reduced?0:Math.floor(((now-pixelStart)%Math.max(1,data[current].ms))/Math.max(1,data[current].ms)*pixelFrames.length);
  const f=reduced?ghost:pixelFrames[Math.min(pixelFrames.length-1,frameIndex)];
  if(lastRes!==resolution){pixelCanvas.width=resolution;pixelCanvas.height=resolution;lastRes=resolution;lastFrame=-1}
  if(lastFrame!==frameIndex||reduced&&pixelKey!==current){
   ctx.clearRect(0,0,resolution,resolution);ctx.imageSmoothingEnabled=!pixelArtStyle;ctx.imageSmoothingQuality="high";ctx.drawImage(f,0,0,resolution,resolution);lastFrame=frameIndex; if(reduced)pixelKey=current
  }
  pixelCanvas.style.width=display+"px";pixelCanvas.style.height=display+"px";pixelCanvas.style.left=ghost.style.left;pixelCanvas.style.top=ghost.style.top;
  pixelCanvas.style.imageRendering=(display>resolution||pixelArtStyle)?"pixelated":"auto";
  ghost.style.visibility="hidden";pixelCanvas.classList.add("visible");pixelStatus.textContent=display+" px ekran • "+resolution+" px çizim";
 }else pixelHide();
 requestAnimationFrame(pixelTick);
}
pixelSelect.addEventListener("change",()=>{pixelFailed=false;lastFrame=-1;pixelStatus.textContent=demoSize.value+" px ekran • "+pixelSelect.value+" px çizim";if(Number(pixelSelect.value)===demoNative)pixelStop()});
demoSize.addEventListener("change",()=>{pixelStatus.textContent=demoSize.value+" px ekran • "+pixelSelect.value+" px çizim"});
document.getElementById("lab-reset").addEventListener("click",()=>{pixelSelect.value=demoNative;pixelStatus.textContent=demoNative+" px ekran • "+demoNative+" px çizim";pixelStop()});
stage.addEventListener("pointerleave",pixelStop);
requestAnimationFrame(pixelTick);


})();
