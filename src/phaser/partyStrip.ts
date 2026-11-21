import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import { createPartyView } from '../ui/partyView';
import { resolvePublicAssetPath } from './assetPaths';

/** One native 44px control; five reusable portrait chips and an accessible full-party label. */
export class PartyStrip {
  readonly button: HTMLButtonElement;
  private key='';
  constructor(parent:HTMLElement,onOpen:()=>void) {
    this.button=document.createElement('button');this.button.type='button';this.button.className='game-party-strip';this.button.dataset.actionId='party:open';
    this.button.addEventListener('click',e=>{e.stopPropagation();onOpen();});
    for(const event of ['pointerdown','pointerup'])this.button.addEventListener(event,e=>e.stopPropagation());
    for(const event of ['keydown','keyup'])this.button.addEventListener(event,e=>{if([' ','Enter'].includes((e as KeyboardEvent).key))e.stopPropagation();});
    this.button.hidden=true;parent.append(this.button);
  }
  render(state:GameState,mission:MissionDefinition|null,x:number,y:number,width:number,visible:boolean) {
    const view=createPartyView(state,mission),key=JSON.stringify(view);
    if(key!==this.key) {
      this.key=key;const heading=document.createElement('span');heading.className='game-party-phase';heading.textContent=view.phase==='Next party'?'NEXT':'LIVE';
      const nodes:HTMLElement[]=[heading];
      for(const role of view.roles) {
        const chip=document.createElement('span');chip.className='game-party-chip';
        const image=document.createElement('img');image.src=resolvePublicAssetPath(role.image);image.alt=role.name;image.width=32;image.height=32;
        const count=document.createElement('strong');count.textContent=`×${role.count}`;chip.append(image,count);nodes.push(chip);
      }
      if(view.scheduled||!view.roles.length) {const pending=document.createElement('span');pending.className='game-party-pending';pending.textContent=view.scheduled?`+${view.scheduled} due`:'No intruders';nodes.push(pending);}
      this.button.replaceChildren(...nodes);
      const label=`${view.phase}: ${view.roles.map(r=>`${r.count} ${r.name}, ${r.objective}`).join('; ')||'none'}${view.scheduled?`; ${view.scheduled} more scheduled`:''}. Open party details.`;
      this.button.setAttribute('aria-label',label);this.button.title=label;
    }
    this.button.dataset.dense=String(width<360);
    Object.assign(this.button.style,{left:`${x}px`,top:`${y}px`,width:`${width}px`});
    this.setVisible(visible&&view.phase!=='Run finished');
  }
  setVisible(visible:boolean){this.button.hidden=!visible;}
  destroy(){this.button.remove();}
}
