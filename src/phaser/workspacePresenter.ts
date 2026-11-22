import type {createWorkspaceView,createWorkspaceLayout} from '../ui/workspaceView';
/** One optional desktop panel. Stable buttons keep pointer presses and keyboard focus during live updates. */
export class WorkspacePresenter {
 readonly element=document.createElement('aside');
 private heading=document.createElement('h2');private status=document.createElement('p');private inspection=document.createElement('p');private content=document.createElement('div');private nav=document.createElement('nav');private key='';private buttons=new Map<string,HTMLButtonElement>();
 constructor(parent:HTMLElement,private activate:(id:string)=>void){
  this.element.className='game-workspace';this.element.hidden=true;this.element.setAttribute('aria-label','Docked cellar planning and inspection');
  const close=this.button('workspace:close','COLLAPSE WORKSPACE'),header=document.createElement('header');header.append(this.heading,close);
  this.inspection.className='game-workspace-inspection';this.element.append(header,this.status,this.inspection,this.content,this.nav);
  for(const name of ['pointerdown','pointerup','click','wheel','keydown','keyup'])this.element.addEventListener(name,e=>e.stopPropagation());parent.append(this.element);
 }
 private button(id:string,label:string){const b=document.createElement('button');b.type='button';b.dataset.actionId=id;b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();this.activate(id);});return b;}
 render(v:ReturnType<typeof createWorkspaceView>,l:ReturnType<typeof createWorkspaceLayout>,visible:boolean){
  Object.assign(this.element.style,{left:`${l.x}px`,top:`${l.y}px`,width:`${l.width}px`,height:`${l.height}px`});this.element.hidden=!visible;if(!visible)return;
  this.heading.textContent=v.title;this.status.textContent=v.status;
  this.inspection.textContent=v.inspection?`${v.inspection.title}: ${v.inspection.line}`:'Select LOOK and a map cell for live inspection. Map tools remain available.';
  const actions=[...(v.inspection?[v.inspection.action]:[]),...v.actions];const seen=new Set<string>();
  for(const a of actions){if(seen.has(a.id))continue;seen.add(a.id);let b=this.buttons.get(a.id);if(!b){b=this.button(a.id,a.label);this.buttons.set(a.id,b);this.nav.append(b);}if(b.textContent!==a.label)b.textContent=a.label;b.disabled='disabled'in a&&Boolean(a.disabled);}
  for(const [id,b]of this.buttons)if(!seen.has(id)){b.remove();this.buttons.delete(id);}
  const key=JSON.stringify(v.sections);if(this.key!==key){this.key=key;const scroll=this.content.scrollTop;this.content.replaceChildren();for(const s of v.sections){const section=document.createElement('section'),h=document.createElement('h3');h.textContent=s.title;section.append(h);for(const line of s.lines){const p=document.createElement('p');p.textContent=line;section.append(p);}this.content.append(section);}this.content.scrollTop=scroll;}
 }
 hide(){this.element.hidden=true;}
 destroy(){this.buttons.clear();this.element.remove();}
}
