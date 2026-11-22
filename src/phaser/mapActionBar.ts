import {resolvePublicAssetPath} from './assetPaths';
/** One reserved native row. Live text updates preserve pressed buttons and keyboard focus. */
export class MapActionBar {
 readonly element:HTMLDivElement;
 private key='';
 private summary:HTMLButtonElement;
 private portrait=document.createElement('img');
 private heading=document.createElement('strong');
 private detail=document.createElement('small');
 private actions=new Map<string,HTMLButtonElement>();
 constructor(parent:HTMLElement,private activate:(id:string)=>void) {
  this.element=document.createElement('div');this.element.className='game-map-action-bar';this.element.hidden=true;
  this.summary=this.button('','');this.summary.className='game-map-action-summary';
  this.portrait.alt='';this.portrait.width=34;this.portrait.height=34;this.portrait.hidden=true;
  const text=document.createElement('span');text.append(this.heading,this.detail);this.summary.append(this.portrait,text);this.element.append(this.summary);
  for(const name of ['pointerdown','pointerup','click'])this.element.addEventListener(name,e=>e.stopPropagation());
  for(const name of ['keydown','keyup'])this.element.addEventListener(name,e=>{if([' ','Enter'].includes((e as KeyboardEvent).key))e.stopPropagation();});
  parent.append(this.element);
 }
 render(view:{title:string;detail:string;portrait?:string;primary:{id:string;label:string};actions:{id:string;label:string}[]},x:number,y:number,width:number,visible:boolean) {
  const key=JSON.stringify(view);
  if(key!==this.key){
   this.key=key;this.summary.dataset.actionId=view.primary.id;this.heading.textContent=view.title;this.detail.textContent=view.detail;
   this.portrait.hidden=!view.portrait;
   if(view.portrait){const path=resolvePublicAssetPath(view.portrait);if(this.portrait.getAttribute('src')!==path)this.portrait.src=path;}
   const label=`${view.title}. ${view.detail}. ${view.primary.label}`;this.summary.setAttribute('aria-label',label);this.summary.title=label;
   const retained=new Set<string>();
   for(const [index,action]of view.actions.entries()){
    let button=this.actions.get(action.id);if(!button){button=this.button(action.id,action.label);this.actions.set(action.id,button);}
    if(button.textContent!==action.label)button.textContent=action.label;
    if(this.element.children[index+1]!==button)this.element.insertBefore(button,this.element.children[index+1]??null);
    retained.add(action.id);
   }
   for(const [id,button]of this.actions)if(!retained.has(id)){button.remove();this.actions.delete(id);}
  }
  Object.assign(this.element.style,{left:`${x}px`,top:`${y}px`,width:`${width}px`});this.element.hidden=!visible;
 }
 private button(id:string,label:string){const b=document.createElement('button');b.type='button';b.dataset.actionId=id;b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();this.activate(b.dataset.actionId??'');});return b;}
 hide(){this.element.hidden=true;}
 destroy(){this.actions.clear();this.element.remove();}
}
