import {resolvePublicAssetPath} from './assetPaths';
/** A single native row occupies the existing reserved party/helper slot. No extra world objects. */
export class MapActionBar {
 readonly element:HTMLDivElement;
 private key='';
 constructor(parent:HTMLElement,private activate:(id:string)=>void) {
  this.element=document.createElement('div');this.element.className='game-map-action-bar';this.element.hidden=true;
  for(const name of ['pointerdown','pointerup','click'])this.element.addEventListener(name,e=>e.stopPropagation());
  for(const name of ['keydown','keyup'])this.element.addEventListener(name,e=>{if([' ','Enter'].includes((e as KeyboardEvent).key))e.stopPropagation();});
  parent.append(this.element);
 }
 render(view:{title:string;detail:string;portrait?:string;primary:{id:string;label:string};actions:{id:string;label:string}[]},x:number,y:number,width:number,visible:boolean) {
  const key=JSON.stringify(view);
  if(key!==this.key){this.key=key;const primary=this.button(view.primary.id,'');primary.className='game-map-action-summary';
   if(view.portrait){const image=document.createElement('img');image.src=resolvePublicAssetPath(view.portrait);image.alt='';image.width=34;image.height=34;primary.append(image);}
   const text=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small');title.textContent=view.title;detail.textContent=view.detail;text.append(title,detail);primary.append(text);primary.setAttribute('aria-label',`${view.title}. ${view.detail}. ${view.primary.label}`);primary.title=primary.getAttribute('aria-label')!;
   this.element.replaceChildren(primary,...view.actions.map(a=>this.button(a.id,a.label)));
  }
  Object.assign(this.element.style,{left:`${x}px`,top:`${y}px`,width:`${width}px`});this.element.hidden=!visible;
 }
 private button(id:string,label:string){const b=document.createElement('button');b.type='button';b.dataset.actionId=id;b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();this.activate(id);});return b;}
 hide(){this.element.hidden=true;}
 destroy(){this.element.remove();}
}
