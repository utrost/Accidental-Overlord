import type {ContinuationCard} from '../ui/continuationView';
import { buildInfo, buildLabel } from '../buildInfo';
import { resolvePublicAssetPath } from './assetPaths';

/** HTML flow keeps long cards and all mission actions reachable on short screens. */
export type UnitCard = {
  title: string;
  position: string;
  image: { path: string; alt: string };
  health: { value: number; maximum: number };
  detail: string;
  action: { id: string; label: string };
};
export type ModalView = {
  continuation?:ContinuationCard;
  kind?: 'selector' | 'planning' | 'view' | 'intro' | 'recap' | 'result';
  title: string;
  subtitle: string;
  body: string[];
  sections?: { title: string; lines: string[]; portrait?: { path: string; alt: string } }[];
  sectionJump?: boolean;
  units?: UnitCard[];
  eyebrow?: string;
  buttonLabel: string;
  missionButtons?: { missionId: string; label: string; primary: boolean }[];
  actions?: { id: string; label: string; description?: string; disabled?: boolean }[];
  navigation?: { id: string; label: string; selected?: boolean }[];
  inputs?: { id:string; label:string; value:string; maxLength:number; pattern?:string; readOnly?:boolean; multiline?:boolean }[];
  selects?: { id: string; label: string; value: string; options: { value: string; label: string; description?: string }[] }[];
  submitAction?: string;
  primaryAction?: string;
  illustration?: { path: string; alt: string };
  closeLabel?: string;
  backLabel?: string;
  resumeAction?: {id:string;label:string};
  priorities?: {id:string;label:string;description?:string}[];
  actionLayout?: 'choices';
};

export type ModalHandle = { destroy(): void };

export function mountModal(parent: HTMLElement, view: ModalView, onActivate: () => void, onMission: (id: string) => void, onAction?: (id: string) => void): ModalHandle {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const backdrop = document.createElement('div');
  backdrop.className = 'game-modal-backdrop';
  const card = document.createElement('section');
  card.className = 'game-modal';
  card.dataset.variant = view.kind ?? 'intro';
  card.role = 'dialog';
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'game-modal-title');
  card.setAttribute('aria-describedby', 'game-modal-subtitle');
  const sectionTargets = new Map<string, HTMLElement>();
  const eyebrows = { selector: 'Jan Janssen · Root cellar', planning: 'The cellar ledger', view: 'Survey the cellar', intro: 'A note from the village', recap: 'Word from the village', result: 'Incident report' };
  const heading = view.eyebrow ?? eyebrows[view.kind ?? 'intro'];
  if (heading) {
    const eyebrow = document.createElement('p');
    eyebrow.className = 'game-modal-eyebrow';
    eyebrow.textContent = heading;
    if (view.closeLabel) {
      const toolbar = document.createElement('div'); toolbar.className = 'game-modal-toolbar';
      const back = document.createElement('button'); back.type = 'button'; back.className = 'game-modal-back';
      back.textContent = view.backLabel ?? 'BACK'; back.setAttribute('aria-label', view.closeLabel);
      back.addEventListener('click', event => { event.stopPropagation(); onActivate(); });
      if(view.sectionJump) {
        const jump=document.createElement('select');jump.className='game-role-jump';jump.setAttribute('aria-label','Jump to a role');jump.setAttribute('aria-controls','game-modal-body');
        const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='JUMP TO ROLE';placeholder.disabled=true;placeholder.selected=true;jump.append(placeholder);
        for(const [index,section] of (view.sections??[]).entries()) if(section.portrait) {
          const option=document.createElement('option');option.value=String(index);option.textContent=section.title;jump.append(option);
        }
        jump.addEventListener('change',event=>{event.stopPropagation();const target=sectionTargets.get(jump.value);if(target){target.style.scrollMarginTop=`${toolbar.getBoundingClientRect().height+parseFloat(getComputedStyle(card).paddingTop)+12}px`;target.scrollIntoView({block:'start'});}jump.focus({preventScroll:true});});
        toolbar.append(jump,back);
      } else toolbar.append(eyebrow, back);
      if(view.resumeAction) {
        toolbar.classList.add('game-paused-toolbar');
        const resume=document.createElement('button');resume.type='button';resume.className='game-inspection-resume';resume.textContent=view.resumeAction.label;resume.dataset.actionId=view.resumeAction.id;
        resume.addEventListener('click',event=>{event.stopPropagation();onAction?.(view.resumeAction!.id);});toolbar.append(resume);
      }
      card.append(toolbar);
    } else card.append(eyebrow);
  }
  const title = document.createElement('h1');
  title.id = 'game-modal-title';
  title.textContent = view.title;
  const subtitle = document.createElement('p');
  subtitle.id = 'game-modal-subtitle';
  subtitle.className = 'game-modal-subtitle';
  subtitle.textContent = view.subtitle;
  card.append(title, subtitle);
  if(view.continuation) {
    const v=view.continuation,feature=document.createElement('section');feature.className='game-continue-card';
    const heading=document.createElement('h2');heading.textContent=v.title;feature.append(heading);
    const button=document.createElement('button');button.type='button';button.className='primary';button.dataset.actionId=v.action.id;button.textContent=v.action.label;button.addEventListener('click',e=>{e.stopPropagation();onAction?.(v.action.id);});
    for(const [index,line]of v.lines.entries()){const p=document.createElement('p');p.textContent=line;feature.append(p);if(index===1)feature.append(button);}
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${v.cols} ${v.rows}`);svg.setAttribute('role','img');svg.setAttribute('aria-label','Read-only saved preparation map: rock, open floor, rooms and defenders');
    const colors={rock:'#455447',dug:'#c19b68',heart:'#f1cd65',lair:'#6b934e',treasury:'#d0ab44',defender:'#e6e5d6',door:'#8b583f'};
    for(const [kind,color]of Object.entries(colors)){
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');let d='';
      for(const c of v.cells){const k=c.defender?'defender':c.door?'door':c.room??c.kind;if(k===kind)d+=`M${c.col},${c.row}h.92v.92h-.92z`;}
      path.setAttribute('d',d);path.setAttribute('fill',color);svg.append(path);
    }
    feature.append(svg);const key=document.createElement('small');key.textContent='Abstract saved map · dark rock / earth floor / green Lair / gold Treasury or Box / pale defenders';feature.append(key);
    card.append(feature);
  }

  if(view.priorities?.length) {
    const priorities=document.createElement('nav');priorities.className='game-preparation-priorities';priorities.setAttribute('aria-label','Before the next wave');
    for(const action of view.priorities) {
      const button=document.createElement('button');button.type='button';button.dataset.actionId=action.id;button.textContent=action.label;
      if(action.description){const detail=document.createElement('small');detail.textContent=action.description;button.append(detail);}
      button.addEventListener('click',e=>{e.stopPropagation();onAction?.(action.id);});priorities.append(button);
    }
    card.append(priorities);
  }
  if (view.navigation?.length) {
    const navigation = document.createElement('nav'); navigation.className = 'game-modal-navigation';
    navigation.setAttribute('aria-label', `${view.title} navigation`);
    for (const item of view.navigation) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = item.label;
      button.dataset.actionId = item.id;
      if(item.selected!==undefined)button.setAttribute('aria-pressed', String(item.selected));
      button.addEventListener('click', event => { event.stopPropagation(); onAction?.(item.id); });
      navigation.append(button);
    }
    card.append(navigation);
  }
  if (view.illustration) {
    const illustration = document.createElement('img'); illustration.className = 'game-modal-illustration';
    illustration.src = resolvePublicAssetPath(view.illustration.path); illustration.alt = view.illustration.alt;
    illustration.width = 864; illustration.height = 576; illustration.decoding = 'async';
    card.append(illustration);
  }
  const body = document.createElement('div');
  body.className = 'game-modal-body';
  body.id = 'game-modal-body';
  const appendLine = (parent: HTMLElement, line: string) => {
    const paragraph = document.createElement('p');
    const labelled = /^(Completion|World|Jan|Next|Budget|Maintenance|Build costs|Supplies):\s*(.*)$/.exec(line);
    if (labelled) {
      const label = document.createElement('strong');
      label.textContent = `${labelled[1]}: `;
      paragraph.append(label, document.createTextNode(labelled[2]));
    } else paragraph.textContent = line;
    parent.append(paragraph);
  };
  if (view.sections?.length) {
    for (const [index,section] of view.sections.entries()) {
      const group = document.createElement('section');
      group.className = 'game-modal-section';
      if(view.sectionJump){group.style.scrollMarginTop='64px';sectionTargets.set(String(index),group);}
      const label = document.createElement('h2');
      label.textContent = section.title;
      if(section.portrait) {
        const header=document.createElement('div');header.className='game-guide-heading';
        const portrait=document.createElement('img');portrait.className='game-unit-portrait';portrait.src=resolvePublicAssetPath(section.portrait.path);portrait.alt=section.portrait.alt;portrait.width=64;portrait.height=72;portrait.decoding='async';
        header.append(portrait,label);group.append(header);
      } else group.append(label);
      section.lines.forEach(line => appendLine(group, line));
      body.append(group);
    }
  } else {
    view.body.forEach(line => appendLine(body, line));
  }
  if(view.units?.length) {
    const list=document.createElement('ul');list.className='game-unit-list';list.setAttribute('aria-label','Current occupants');
    for(const unit of view.units) {
      const item=document.createElement('li');item.className='game-unit-card';
      const portrait=document.createElement('img');portrait.className='game-unit-portrait';portrait.src=resolvePublicAssetPath(unit.image.path);portrait.alt=unit.image.alt;portrait.width=64;portrait.height=72;portrait.decoding='async';
      const heading=document.createElement('div');heading.className='game-unit-heading';
      const name=document.createElement('h2');name.textContent=unit.title;
      const position=document.createElement('small');position.textContent=unit.position;
      const health=document.createElement('meter');health.min=0;health.max=Math.max(1,unit.health.maximum);health.value=Math.max(0,Math.min(health.max,unit.health.value));health.setAttribute('aria-label',`${unit.title} health`);health.textContent=`${unit.health.value}/${unit.health.maximum} HP`;
      health.style.setProperty('--unit-health-color',health.value/health.max<=.25?'#9a4c35':'#587342');
      heading.append(name,position,health);
      const detail=document.createElement('p');detail.className='game-unit-detail';detail.textContent=unit.detail;
      const find=document.createElement('button');find.type='button';find.textContent=unit.action.label;find.dataset.actionId=unit.action.id;
      find.addEventListener('click',event=>{event.stopPropagation();onAction?.(unit.action.id);});
      item.append(portrait,heading,detail,find);list.append(item);
    }
    body.append(list);
  }
  card.append(body);
  for (const field of view.inputs??[]) {
    const label=document.createElement('label');label.className='game-modal-field';label.htmlFor=field.id;label.textContent=field.label;
    const input=field.multiline?document.createElement('textarea'):document.createElement('input');input.id=field.id;input.name=field.id;if(input instanceof HTMLInputElement)input.type='text';input.value=field.value;
    input.maxLength=field.maxLength;input.required=true;input.readOnly=Boolean(field.readOnly);
    input.autocomplete='off';input.spellcheck=false;
    if(field.pattern && input instanceof HTMLInputElement)input.pattern=field.pattern;
    card.append(label,input);
  }
  for (const field of view.selects ?? []) {
    const label = document.createElement('label'); label.className = 'game-modal-field'; label.htmlFor = field.id; label.textContent = field.label;
    const select = document.createElement('select'); select.id = field.id; select.name = field.id;
    for (const item of field.options) { const option = document.createElement('option'); option.value = item.value; option.textContent = item.label; select.append(option); }
    select.value = field.value; card.append(label, select);
    if (field.options.some(item => item.description)) {
      const help = document.createElement('p'); help.id = `${field.id}-help`; help.className = 'game-modal-field-help'; help.setAttribute('aria-live','polite');
      const updateHelp = () => { help.textContent = field.options.find(item => item.value === select.value)?.description ?? ''; };
      select.setAttribute('aria-describedby',help.id); select.addEventListener('change',updateHelp); updateHelp(); card.append(help);
    }
  }
  const actions = document.createElement('div');
  actions.className = 'game-modal-actions';
  if (view.actionLayout) actions.dataset.layout = view.actionLayout;
  const buttons = view.missionButtons?.length ? view.missionButtons : [{ missionId: '', label: view.buttonLabel, primary: true }];
  for (const action of buttons) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.className = action.primary && !view.primaryAction ? 'primary' : '';
    if (action.missionId) button.dataset.missionId = action.missionId;
    if (action.missionId) {
      const stamp = document.createElement('span');
      stamp.className = 'game-mission-stamp';
      stamp.setAttribute('aria-hidden', 'true');
      const index = buttons.indexOf(action);
      stamp.textContent = action.missionId === 'hold-20' ? '20' : action.missionId==='special-delivery' ? '2×' : String(index + 1).padStart(2, '0');
      const name = document.createElement('span');
      name.textContent = action.label;
      button.replaceChildren(stamp, name);
    }
    button.addEventListener('click', event => {
      event.stopPropagation();
      if (action.missionId) onMission(action.missionId);
      else onActivate();
    });
    actions.append(button);
  }
  for (const action of view.actions ?? []) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = action.label;
    if (action.id === view.primaryAction) button.classList.add('primary');
    button.dataset.actionId = action.id; button.disabled = Boolean(action.disabled);
    if (action.description) {
      const name=document.createElement('strong');name.textContent=action.label;
      const detail=document.createElement('span');detail.className='game-action-description';detail.textContent=action.description;
      button.replaceChildren(name,detail);button.classList.add('game-choice');
    }
    button.addEventListener('click', event => { event.stopPropagation(); onAction?.(action.id); });
    actions.append(button);
  }
  card.append(actions);
  const marker = document.createElement('small');
  marker.className = 'game-build-marker';
  marker.textContent = buildLabel;
  marker.title = `Revision ${buildInfo.revision} · Source ${buildInfo.sourceDate}`;
  marker.dataset.buildRevision = buildInfo.revision;
  card.append(marker);
  backdrop.append(card);
  // Phaser listens on the canvas; stop keyboard bubbling as well so a key cannot
  // activate the scene after the focused DOM button has dismissed its modal.
  const onKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation();
    if(event.key==='Escape'&&view.closeLabel){event.preventDefault();onActivate();return;}
    if (event.target instanceof HTMLInputElement && event.key==='Enter' && view.submitAction) {
      event.preventDefault();onAction?.(view.submitAction);return;
    }
    if ((event.code === 'Space' || (event.key === 'Enter' && view.primaryAction)) && !(event.target instanceof HTMLButtonElement) && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement) && !(event.target instanceof HTMLSelectElement)) {
      event.preventDefault();
      if (view.primaryAction) onAction?.(view.primaryAction);
      else onActivate();
    }
    if (event.key === 'Tab') {
      const focusable = [...card.querySelectorAll<HTMLElement>('input:not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled)')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === card)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  };
  backdrop.addEventListener('keydown', onKeyDown);
  // Native select popups can return focus to BODY (including Firefox's option
  // click path). Keep that first stray key inside the modal without activating it.
  const onOutsideKeyDown = (event: KeyboardEvent) => {
    if (!backdrop.isConnected || backdrop.contains(event.target as Node)) return;
    event.preventDefault(); event.stopPropagation();
    const controls = [...card.querySelectorAll<HTMLElement>('input:not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled)')];
    if (event.key === 'Tab') (event.shiftKey ? controls.at(-1) : controls[0])?.focus({ preventScroll: true });
    else card.focus({ preventScroll: true });
  };
  document.addEventListener('keydown', onOutsideKeyDown, true);
  for (const event of ['pointerdown', 'pointerup', 'click', 'wheel']) backdrop.addEventListener(event, e => e.stopPropagation());
  parent.append(backdrop);
  // Focus the card rather than the bottom action, keeping the introduction in view.
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
  return { destroy() { document.removeEventListener('keydown', onOutsideKeyDown, true); backdrop.remove(); previousFocus?.focus({ preventScroll: true }); } };
}
