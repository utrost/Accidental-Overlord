import { buildInfo, buildLabel } from '../buildInfo';

/** HTML flow keeps long cards and all mission actions reachable on short screens. */
export type ModalView = {
  title: string;
  subtitle: string;
  body: string[];
  eyebrow?: string;
  buttonLabel: string;
  missionButtons?: { missionId: string; label: string; primary: boolean }[];
  actions?: { id: string; label: string; disabled?: boolean }[];
};

export type ModalHandle = { destroy(): void };

export function mountModal(parent: HTMLElement, view: ModalView, onActivate: () => void, onMission: (id: string) => void, onAction?: (id: string) => void): ModalHandle {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const backdrop = document.createElement('div');
  backdrop.className = 'game-modal-backdrop';
  const card = document.createElement('section');
  card.className = 'game-modal';
  card.role = 'dialog';
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'game-modal-title');
  if (view.eyebrow) {
    const eyebrow = document.createElement('p');
    eyebrow.className = 'game-modal-eyebrow';
    eyebrow.textContent = view.eyebrow;
    card.append(eyebrow);
  }
  const title = document.createElement('h1');
  title.id = 'game-modal-title';
  title.textContent = view.title;
  const subtitle = document.createElement('p');
  subtitle.className = 'game-modal-subtitle';
  subtitle.textContent = view.subtitle;
  card.append(title, subtitle);
  const body = document.createElement('div');
  body.className = 'game-modal-body';
  for (const line of view.body) {
    const paragraph = document.createElement('p');
    paragraph.textContent = line;
    body.append(paragraph);
  }
  card.append(body);
  const actions = document.createElement('div');
  actions.className = 'game-modal-actions';
  const buttons = view.missionButtons?.length ? view.missionButtons : [{ missionId: '', label: view.buttonLabel, primary: true }];
  for (const action of buttons) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.className = action.primary ? 'primary' : '';
    if (action.missionId) button.dataset.missionId = action.missionId;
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
    button.dataset.actionId = action.id; button.disabled = Boolean(action.disabled);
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
    if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault();
      onActivate();
    }
    if (event.key === 'Tab') {
      const focusable = [...actions.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === card)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  };
  backdrop.addEventListener('keydown', onKeyDown);
  parent.append(backdrop);
  // Focus the card rather than the bottom action, keeping the introduction in view.
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
  return { destroy() { backdrop.remove(); previousFocus?.focus({ preventScroll: true }); } };
}
