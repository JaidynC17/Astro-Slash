import {difficulties} from './world.js';
const $=id=>document.getElementById(id);
const modes=Object.keys(difficulties);
const savedKey='astroSlash-options-v1';
const prefs={difficulty:'medium',volume:80,shake:!matchMedia('(prefers-reduced-motion:reduce)').matches,radar:true};
try{
 const data=JSON.parse(localStorage.getItem(savedKey));
 if(data){
  if(modes.includes(data.difficulty))prefs.difficulty=data.difficulty;
  if(Number.isFinite(data.volume)&&data.volume>=0&&data.volume<=100)prefs.volume=data.volume;
  for(const key of ['shake','radar'])if(typeof data[key]==='boolean')prefs[key]=data[key]
 }
}catch{}
function save(){try{localStorage.setItem(savedKey,JSON.stringify(prefs))}catch{}}
const sound=window.sfx;
const click=()=>{sound.unlock();sound.play('click')};
let lastVolume=prefs.volume||80;
function showSound(){
 const off=!prefs.volume;
 sound.setVolume(prefs.volume/100);
 $('volume').value=prefs.volume;
 $('loudness').value=prefs.volume+'%';
 const action=off?'Unmute sound':'Mute sound';
 $('audioBtn').title=action+' (M)';$('audioBtn').setAttribute('aria-label',action);
 $('audioBtn').querySelector('use').setAttribute('href',off?'#mute':'#audio');
}
function mute(){
 if(prefs.volume){lastVolume=prefs.volume;prefs.volume=0}
 else prefs.volume=lastVolume;
 showSound();save()
}
function choose(dir){
 prefs.difficulty=modes[(modes.indexOf(prefs.difficulty)+dir+modes.length)%modes.length];
 $('difficulty').dataset.choice=prefs.difficulty;
 $('modeName').textContent=difficulties[prefs.difficulty].label;
 if(dir){click();save()}
}
function options(){
 $('easier').onclick=()=>choose(-1);
 $('harder').onclick=$('currentDifficulty').onclick=()=>choose(1);
 $('preferences').onclick=$('pauseSettings').onclick=()=>{
  click();$('settings').showModal()
 };
 $('volume').oninput=e=>{
  prefs.volume=Number(e.target.value);showSound();save()
 };
 $('volume').onchange=click;
 $('done').onclick=()=>{click();$('settings').close()};
 for(const key of ['shake','radar']){
  const input=$(key+'Toggle');input.checked=prefs[key];
  input.onchange=()=>{
   prefs[key]=input.checked;document.body.classList.toggle('noRadar',!prefs.radar);click();save()
  }
 }
 document.body.classList.toggle('noRadar',!prefs.radar);
 showSound();choose(0);
}
export {prefs,mute,choose,options};
