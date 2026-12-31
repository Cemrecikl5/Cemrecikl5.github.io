(()=>{"use strict";const base="../../assets/pixel-poppy-v10-cursors/",lab=document.getElementById("cursor-lab"),stage=document.getElementById("lab-playground"),select=document.getElementById("lab-role"),status=document.getElementById("lab-state"),ghost=document.getElementById("lab-ghost"),input=document.getElementById("lab-input"),data=JSON.parse(document.getElementById("cursor-data").textContent);
let inside=false,role="Arrow",mode="normal",current="",last=performance.now(),typed=false,nudged=false,x=0,y=0,timer=0,typingTimer=0,mouseTarget=null;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function show(name,label){if(current===name)return;const m=data[name];if(!m)return;current=name;ghost.src=base+name+(reduced?".png":".webp");ghost.style.left=(x-m.x*.9375)+"px";ghost.style.top=(y-m.y*.9375)+"px";status.textContent=label;}
function position(e){x=e.clientX;y=e.clientY;const m=data[current]||data.Arrow;ghost.style.left=(x-m.x*.9375)+"px";ghost.style.top=(y-m.y*.9375)+"px";}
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
function tick(){if(!inside||document.hidden||reduced)return;const elapsed=performance.now()-last;if(mode==="normal"&&role==="IBeam"&&typed&&!nudged&&elapsed>=15000){mode="nudge";nudged=true;visual("IBeam_Nudge");later(data.IBeam_Nudge.ms,()=>{mode="normal";visual("IBeam","Dinleniyor")});}else if(mode==="normal"&&((role!=="IBeam"&&elapsed>=10000)||(role==="IBeam"&&elapsed>=(typed?25000:10000)))){if(role==="IBeam"&&typed)enter();else if(Math.random()<.5)enter();else practice();}}
setInterval(tick,250);
document.querySelectorAll("[data-pose-role]").forEach(b=>b.addEventListener("click",()=>{select.value=b.dataset.poseRole;select.dispatchEvent(new Event("change"));lab.scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});select.focus({preventScroll:true});}));
stage.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.labRole==="Wait"){status.textContent="Yükleme deneniyor";}else if(b.dataset.labRole==="Hand")status.textContent="Tıklama başarılı";}));
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancel();inside=false;stage.classList.remove("custom");ghost.classList.remove("visible");mode="normal";current="";}});
normal();status.textContent="Alanı dene";
})();