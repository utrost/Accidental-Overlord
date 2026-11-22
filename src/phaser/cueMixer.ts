import type {AudioCue,AudioCueId} from './audioPresenter';
/** Shared finite admission policy, independent of browser audio availability. */
export class CueAdmission {
 private starts:number[]=[];private last=new Map<AudioCueId,number>();
 admit(id:AudioCueId,now:number,voices:number){this.starts=this.starts.filter(t=>now-t<1000);if(voices>=4||this.starts.length>=8||now-(this.last.get(id)??-Infinity)<120)return false;this.starts.push(now);this.last.set(id,now);return true;}
 clear(){this.starts=[];this.last.clear();}
}
export class CueMixer {
 private context?:AudioContext;private unlocked=false;private voices=new Set<{oscillator:OscillatorNode;gain:GainNode}>();readonly admission=new CueAdmission();
 get voiceCount(){return this.voices.size;}
 unlock(){this.unlocked=true;const Ctor=window.AudioContext||(window as typeof window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!this.context&&Ctor)this.context=new Ctor();void this.context?.resume().catch(()=>{});}
 play(cue:AudioCue|null){
  const context=this.context;if(!cue||cue.gain<=0||!this.unlocked||!context||context.state!=='running'||!this.admission.admit(cue.id,performance.now(),this.voices.size))return;
  const oscillator=context.createOscillator(),gain=context.createGain(),voice={oscillator,gain};this.voices.add(voice);
  oscillator.type=cue.waveType;oscillator.frequency.setValueAtTime(cue.frequencyHz,context.currentTime);oscillator.frequency.exponentialRampToValueAtTime(cue.endFrequencyHz??cue.frequencyHz,context.currentTime+cue.durationMs/1000);
  gain.gain.setValueAtTime(.0001,context.currentTime);gain.gain.exponentialRampToValueAtTime(cue.gain,context.currentTime+.01);gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+cue.durationMs/1000);
  oscillator.connect(gain).connect(context.destination);oscillator.onended=()=>{this.voices.delete(voice);oscillator.disconnect();gain.disconnect();};oscillator.start();oscillator.stop(context.currentTime+cue.durationMs/1000+.02);
 }
 clear(){for(const v of [...this.voices]){v.oscillator.onended=null;try{v.oscillator.stop();}catch{/* already stopped */}v.oscillator.disconnect();v.gain.disconnect();}this.voices.clear();this.admission.clear();}
 destroy(){this.clear();void this.context?.close().catch(()=>{});this.context=undefined;this.unlocked=false;}
}
