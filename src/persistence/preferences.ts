export const PREFERENCE_KEY='accidental-overlord:presentation:v1';
export type PresentationSettings={textScale:1|1.2|1.4;motion:'device'|'reduced'|'full';audio:boolean;volume?:number};
export const defaultPreferences=():PresentationSettings=>({textScale:1,motion:'device',audio:true});
export function resolveReducedMotion(settings:PresentationSettings,device:boolean){return settings.motion==='device'?device:settings.motion==='reduced';}
function parse(text:string|null):PresentationSettings|null {
 if(!text||text.length>512)return null;
 try{const x=JSON.parse(text);return x&&[1,1.2,1.4].includes(x.textScale)&&['device','reduced','full'].includes(x.motion)&&typeof x.audio==='boolean'&&(x.volume===undefined||[0,.25,.5,.75,1].includes(x.volume))?{textScale:x.textScale,motion:x.motion,audio:x.audio,...(x.volume!==undefined?{volume:x.volume}:{})}:null;}catch{return null;}
}
/** Preferences never touch the checkpoint keys. Keep deliberate in-tab choices if storage is denied. */
export class PreferenceStore {
 private memory=defaultPreferences();private deliberate=false;private warning='';
 constructor(private storage:()=>Pick<Storage,'getItem'|'setItem'|'removeItem'>=()=>window.localStorage){}
 read(){try{if(!this.deliberate){const raw=this.storage().getItem(PREFERENCE_KEY);this.memory=parse(raw)??defaultPreferences();return{settings:{...this.memory},message:raw&&!parse(raw)?'Stored preferences were unreadable; using defaults.':''};}return{settings:{...this.memory},message:this.warning};}catch{return{settings:{...this.memory},message:'Preferences work in this tab. Browser storage is unavailable.'};}}
 write(settings:PresentationSettings){this.memory={...settings};this.deliberate=true;this.warning='';try{this.storage().setItem(PREFERENCE_KEY,JSON.stringify(settings));return{stored:true,message:'Preferences remembered on this browser.'};}catch{this.warning='Preferences apply in this tab; browser storage could not remember them.';return{stored:false,message:this.warning};}}
 reset(){this.memory=defaultPreferences();this.deliberate=true;this.warning='';try{this.storage().removeItem(PREFERENCE_KEY);return{stored:true,message:'Defaults restored. Motion follows your device.'};}catch{return{stored:false,message:'Defaults apply in this tab. Browser storage is unavailable.'};}}
}
