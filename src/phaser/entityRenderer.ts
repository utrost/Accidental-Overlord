import {preparationRoutine,defeatReaction} from '../ui/entityPersonality';
import { supportBudgetLabel } from '../ui/supportBudgetView';
import { effectiveCreature } from '../simulation/effectiveRules';
import Phaser from 'phaser';
import { storybookAssetFor } from './storybookAssets';
type EntityBody = Phaser.GameObjects.Graphics | Phaser.GameObjects.Image;
import { drawFighter, drawRat, drawThief, drawScout, drawInspector, drawGoblin } from './ruralArt';
import { manhattanDistance, type GridPoint } from '../gameLogic';
import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { createHeroIntentView } from '../ui/heroIntentView';
import { creatureActivity, heroHealthMaximum } from '../ui/entityInspectionView';
import type { CreatureKind, GameState, HeroState } from '../simulation/state';
import { tileDepth, tileToScreen, type IsoConfig } from '../iso/coordinates';
import { createCreaturePresentationSpec, createHeroPresentationSpec, createMovePresentationSpec, type EntitySpriteSpec, type MovePresentationTarget } from './entityPresentation';
import { pickInspectionTile, type InspectionHitTarget } from '../ui/entityHitTesting';
import { SpriteRegistry } from './spriteRegistry';
import { EntityMotion, type MotionAction } from './entityMotion';
import type { SimEvent } from '../simulation/events';

/** Bounded unit, movement, label and effect lifetime, independent of run ownership. */
export class EntityRenderer {
  readonly heroSprites = new SpriteRegistry<EntityBody>();
  readonly ratSprites = new SpriteRegistry<EntityBody>();
  readonly heroLabels = new Map<string, Phaser.GameObjects.Text>();
  private bars = new Map<string, Phaser.GameObjects.Graphics>();
  private activityLabels = new Map<string, Phaser.GameObjects.Text>();
  private routines=new Map<string,Phaser.GameObjects.Graphics>();
  private facings=new Map<string,Phaser.GameObjects.Graphics>();
  private effects = new Set<Phaser.GameObjects.GameObject>();
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly motion = new EntityMotion(this.reducedMotion);
  private motionTime = 0;
  private motionUpdatedAt?: number;
  private owned = new Set<Phaser.GameObjects.GameObject>();
  constructor(private scene: Phaser.Scene, private uiCamera: Phaser.Cameras.Scene2D.Camera,
    private getState: () => GameState, private iso: IsoConfig) {}
  private get state() { return this.getState(); }
  private tileToScreen(row: number, col: number) { return tileToScreen({ row, col }, this.iso); }
  private track<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.owned.add(object);
    object.once(Phaser.GameObjects.Events.DESTROY, () => this.owned.delete(object));
    return object;
  }
  get objectCount() { return this.owned.size; }
  /** Rebuild presentation at current logical positions; never mutate the run. */
  setReducedMotion(reduced: boolean, focused?: GridPoint, paused = false, speed = 1) {
    if(this.reducedMotion===reduced)return;
    this.clear();this.reducedMotion=reduced;this.motion.setReduced(reduced);
    for(const hero of this.state.heroes)this.createHeroPresentation(hero);
    for(const creature of this.state.creatures)this.createCreaturePresentation(creature.id,creature.kind,creature.row,creature.col);
    this.sync(focused,paused,speed);
  }
  /** Inspect visible bodies before falling back to floor picking. Use display positions during movement. */
  pickEntityTile(point: { x: number; y: number }, touchZoom?: number): GridPoint | undefined {
    const targets: InspectionHitTarget[] = [];
    for (const hero of this.state.heroes) {
      const sprite = this.heroSprites.get(hero.id);
      if (sprite) targets.push({ tile: { row: hero.row, col: hero.col }, x: sprite.x, y: sprite.y,
        halfWidth: sprite instanceof Phaser.GameObjects.Image ? 24 : 18,
        height: sprite instanceof Phaser.GameObjects.Image ? sprite.displayHeight * sprite.originY : 48, depth: sprite.depth });
    }
    for (const creature of this.state.creatures) {
      const sprite = this.ratSprites.get(creature.id);
      if (sprite) targets.push({ tile: { row: creature.row, col: creature.col }, x: sprite.x, y: sprite.y,
        halfWidth: 20, height: sprite instanceof Phaser.GameObjects.Image ? sprite.displayHeight * sprite.originY : creature.kind === 'rat' ? 24 : 40, depth: sprite.depth });
    }
    return pickInspectionTile(point, targets, touchZoom ? 44 / touchZoom : 0);
  }
  clear() {
    this.motion.clear();
    for (const tween of this.scene.tweens.getTweensOf([...this.owned])) {
      this.scene.tweens.remove(tween);
      tween.destroy();
    }
    this.heroSprites.destroyAll(); this.ratSprites.destroyAll();
    this.heroLabels.forEach(label => label.destroy()); this.heroLabels.clear();
    for (const object of [...this.owned]) object.destroy();
    this.bars.clear(); this.activityLabels.clear(); this.effects.clear();this.routines.clear();this.facings.clear();
  }
  destroyCreature(id: string) {
    const sprite = this.ratSprites.get(id);
    if (sprite) { this.deathRemnant(sprite, false); this.scene.tweens.killTweensOf(sprite); }
    this.ratSprites.destroy(id);
  }
  createHeroPresentation(hero: HeroState) {
    if (this.heroSprites.get(hero.id)) return;
    const presentation = createHeroPresentationSpec(hero);
    const pos = this.tileToScreen(hero.row, hero.col);
    const sprite = this.createEntitySprite(pos.x, pos.y + presentation.sprite.yOffset, presentation.sprite);
    sprite.setData('role',hero.kind);this.motion.register(sprite,hero.kind);
    sprite.setDepth(tileDepth(hero, presentation.sprite.depthOffset));
    this.uiCamera.ignore(sprite);
    const label = this.scene.add.text(pos.x, pos.y + presentation.label.yOffset, presentation.label.text, {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: presentation.label.color,
      stroke: '#120f16',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(tileDepth(hero, presentation.label.depthOffset));
    this.track(label);
    this.uiCamera.ignore(label);
    this.heroSprites.set(hero.id, sprite);
    this.heroLabels.set(hero.id, label);
  }

  createCreaturePresentation(creatureId: string, kind: CreatureKind, row: number, col: number) {
    const presentation = createCreaturePresentationSpec(kind);
    const pos = this.tileToScreen(row, col);
    const sprite = this.createEntitySprite(pos.x, pos.y + presentation.yOffset, presentation);
    sprite.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    sprite.setData('role',kind);this.motion.register(sprite,kind);
    this.uiCamera.ignore(sprite);
    this.ratSprites.set(creatureId, sprite);
  }

  createEntitySprite(x: number, y: number, spec: EntitySpriteSpec): EntityBody {
    const asset = storybookAssetFor(spec.silhouette);
    if (asset && this.scene.textures.exists(asset.key)) {
      return this.track(this.scene.add.image(x, y, asset.key).setOrigin(asset.originX, asset.originY).setDisplaySize(asset.width, asset.height));
    }
    const sprite = this.track(this.scene.add.graphics({ x, y }));
    this.drawEntitySprite(sprite, spec);
    return sprite;
  }

  drawEntitySprite(sprite: Phaser.GameObjects.Graphics, spec: EntitySpriteSpec) {
    sprite.clear();
    if (spec.silhouette === 'round-fungus') { sprite.fillStyle(0xf0d6a0); sprite.fillRoundedRect(-10,-27,20,27,6); sprite.fillStyle(0xac6a3f); sprite.fillEllipse(0,-28,46,25); sprite.fillStyle(0xf5deab); sprite.fillCircle(-8,-30,3); sprite.fillCircle(9,-34,4); sprite.fillStyle(0x30201d); sprite.fillCircle(-4,-15,2); sprite.fillCircle(4,-15,2); return; }
    if(spec.silhouette==='shield-wall'){drawFighter(sprite);sprite.fillStyle(0x526d75).fillRoundedRect(-17,-36,25,36,3);sprite.lineStyle(3,0xd5c5a1).strokeRoundedRect(-17,-36,25,36,3);return;}
    if (spec.silhouette === 'shield-kite') { drawFighter(sprite); return; }
    if (spec.silhouette === 'low-slung-rat') { drawRat(sprite); return; }
    if (spec.silhouette === 'hooded-diamond') { drawThief(sprite); return; }
    if (spec.silhouette === 'scout-triangle') { drawScout(sprite); return; }
    if (spec.silhouette === 'inspector-square') { drawInspector(sprite); return; }
    if (spec.silhouette === 'pointed-goblin') { drawGoblin(sprite); return; }
  }

  tweenEntityToTile(sprite: EntityBody, row: number, col: number, target: MovePresentationTarget) {
    this.motion.move(sprite,this.motionTime);
    const presentation = createMovePresentationSpec(target);
    const pos = this.tileToScreen(row, col);
    sprite.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    this.scene.tweens.killTweensOf(sprite);
    this.scene.tweens.add({ targets: sprite, x: pos.x, y: pos.y + presentation.yOffset, duration: this.reducedMotion ? 0 : presentation.durationMs, ease: 'Sine.easeOut' });
  }

  tweenHeroLabelToTile(label: Phaser.GameObjects.Text, row: number, col: number) {
    const presentation = createMovePresentationSpec('hero-label');
    const pos = this.tileToScreen(row, col);
    label.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    this.scene.tweens.killTweensOf(label);
    this.scene.tweens.add({ targets: label, x: pos.x, y: pos.y + presentation.yOffset, duration: this.reducedMotion ? 0 : presentation.durationMs, ease: 'Sine.easeOut' });
  }

  destroyHeroPresentation(heroId: string, reason: 'death' | 'escape' = 'death') {
    const sprite = this.heroSprites.get(heroId);
    if (sprite) { if (reason === 'death') this.deathRemnant(sprite, true); this.scene.tweens.killTweensOf(sprite); }
    const label = this.heroLabels.get(heroId);
    if (label) this.scene.tweens.killTweensOf(label);
    this.heroSprites.destroy(heroId);
    this.heroLabels.get(heroId)?.destroy();
    this.heroLabels.delete(heroId);
  }

  private trackEffect<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.track(object); this.effects.add(object);
    object.once(Phaser.GameObjects.Events.DESTROY, () => this.effects.delete(object));
    return object;
  }
  private deathRemnant(sprite: EntityBody, hero: boolean) {
    if (this.effects.size >= 12) return;
    const g = this.trackEffect(this.scene.add.graphics({ x: sprite.x, y: sprite.y }).setDepth(sprite.depth - 1));
    const reaction=defeatReaction(String(sprite.getData('role')),this.reducedMotion);
    g.setData('defeatProp',reaction.prop);
    g.fillStyle(hero ? 0x74b9d1 : 0xa98ac4, .6).fillEllipse(0, 0, 23, 7);
    g.lineStyle(2, 0xe3d7bb, .8).lineBetween(-6, -3, 6, 3);
    if(reaction.prop==='shield'){g.fillStyle(0x587a82,.9).fillEllipse(0,-9,23,26);g.lineStyle(2,0xdac8a2,.95).strokeEllipse(0,-9,23,26).lineBetween(-4,-10,4,-4).lineBetween(-4,-4,4,-10);}
    else if(reaction.prop==='sack'){g.fillStyle(0x97774b,.9).fillEllipse(0,-5,25,18);g.lineStyle(2,0xdcc49b).lineBetween(-4,-12,4,-12).lineBetween(-3,-8,3,-2).lineBetween(-3,-2,3,-8);}
    else if(reaction.prop==='forms'){for(let i=0;i<3;i++){g.fillStyle(0xf1dfb8,.9).fillRect(-12+i*8,-9+(i%2)*4,9,7);g.lineStyle(1,0x715b55).lineBetween(-10+i*8,-6+(i%2)*4,-5+i*8,-6+(i%2)*4);}g.lineStyle(2,0xa45f55).lineBetween(-3,-8,4,0).lineBetween(-3,0,4,-8);}
    this.uiCamera.ignore(g);
    this.scene.tweens.add({ targets: g, alpha: 0,x:g.x+reaction.travel,angle:reaction.angle, duration: reaction.duration, onComplete: () => g.destroy() });
    if(sprite instanceof Phaser.GameObjects.Image && this.effects.size<12) {
      const ghost=this.trackEffect(this.scene.add.image(sprite.x,sprite.y,sprite.texture.key)
        .setOrigin(sprite.originX,sprite.originY).setDisplaySize(sprite.displayWidth,sprite.displayHeight).setDepth(sprite.depth).setAlpha(.65));
      this.uiCamera.ignore(ghost);
      this.scene.tweens.add({targets:ghost,alpha:0,angle:this.reducedMotion?0:25,duration:this.reducedMotion?160:280,onComplete:()=>ghost.destroy()});
    }
  }
  act(id:string,action:MotionAction) {
    const body=this.heroSprites.get(id)??this.ratSprites.get(id);
    if(body)this.motion.play(body,action,this.motionTime);
  }
  damage(event:Extract<SimEvent,{type:'hero-damaged'|'creature-damaged'}>) {
    const victim='heroId' in event?this.heroSprites.get(event.heroId):this.ratSprites.get(event.creatureId);
    const attacker=event.attackerId?(this.heroSprites.get(event.attackerId)??this.ratSprites.get(event.attackerId)):undefined;
    if(victim)this.motion.play(victim,'hurt',this.motionTime);
    if(attacker) {
      this.motion.play(attacker,'attack',this.motionTime);
      if(this.effects.size<8) {
        const to=victim??this.tileToScreen(event.at.row,event.at.col),role=attacker.getData('role');
        const g=this.trackEffect(this.scene.add.graphics().setDepth(5500));this.uiCamera.ignore(g);
        const x=(attacker.x+to.x)/2,y=(attacker.y+to.y)/2-15;
        g.lineStyle(2,role==='rat'||role==='goblin'?0xd7bce9:0xffe3aa,.9);
        if(role==='rat') {g.strokeEllipse(to.x,to.y-8,11,7);g.lineBetween(to.x-3,to.y-11,to.x-2,to.y-7);g.lineBetween(to.x+3,to.y-11,to.x+2,to.y-7);}
        else if(role==='goblin') {g.lineBetween(attacker.x,attacker.y-12,to.x,to.y-12);g.strokeEllipse(to.x,to.y-12,8,5);}
        else {g.beginPath().arc(x,y,13,-1.2,1.2,false).strokePath();g.lineBetween(x-7,y+6,x+8,y-8);}
        this.scene.tweens.add({targets:g,alpha:0,duration:this.reducedMotion?90:180,onComplete:()=>g.destroy()});
      }
    }
    this.hit(event.at.row,event.at.col,event.amount);
  }
  hit(row: number, col: number, amount: number) {
    if (this.effects.size >= 10) return;
    const pos = this.tileToScreen(row, col);
    const g = this.trackEffect(this.scene.add.graphics({ x: pos.x, y: pos.y - 8 }).setDepth(6000));
    g.lineStyle(2, 0xffe3aa, .85).strokeEllipse(0, 0, 29, 15);
    this.uiCamera.ignore(g);
    this.scene.tweens.add({ targets: g, alpha: 0, duration: 180, onComplete: () => g.destroy() });
    this.showAlert(row, col, `−${amount}`);
  }
  /** Refresh live HP and intent without recreating sprites or touching simulation state. */
  sync(focused?: GridPoint, paused = false, speed = 1) {
    const now=this.scene.time.now;
    if(!paused)this.motionTime+=Math.max(0,now-(this.motionUpdatedAt??now))*speed;
    this.motionUpdatedAt=now;
    const alive = new Set<string>();
    for (const hero of this.state.heroes) {
      const sprite = this.heroSprites.get(hero.id);
      if (!sprite) continue;
      this.drawShieldFacing(hero,sprite);
      const marker = createHeroIntentView(hero);
      const label = this.heroLabels.get(hero.id);
      label?.setText(hero.kind==='shieldbearer'?`B SHIELD ${hero.facing?.row===1?'S':hero.facing?.row===-1?'N':hero.facing?.col===-1?'W':'E'}`:hero.kind==='priest'?`P ${hero.supportRemaining??0}/6 MEND`:(hero.slowRemaining??0)>0?`${marker.label} SLOWED`:hero.escaping ? `${marker.label} ↩` : marker.label);
      const combat = this.state.creatures.some(c => manhattanDistance(c, hero) <= 1);
      sprite.setData('attackReadiness',combat&&!hero.escaping?Math.min(1,hero.progress/heroDefinitions[hero.kind].attackInterval):0);
      this.healthBar(`hero:${hero.id}`, sprite, hero.hp, heroHealthMaximum(this.state, hero), -57, combat || Boolean(focused && manhattanDistance(focused, hero) === 0));
      alive.add(`hero:${hero.id}`);
    }
    const livingHeroes=new Set(this.state.heroes.map(h=>h.id));for(const [id,g] of this.facings)if(!livingHeroes.has(id)){g.destroy();this.facings.delete(id);}
    const livingCreatures = new Set(this.state.creatures.map(c => c.id));
    for (const creature of this.state.creatures) {
      const sprite = this.ratSprites.get(creature.id);
      if (!sprite) continue;
      this.drawPreparationRoutine(creature,sprite,paused);
      const activity = creatureActivity(this.state, creature);
      sprite.setData('activity', activity);
      sprite.setData('attackReadiness',creature.kind!=='fungus'&&this.state.heroes.some(hero=>manhattanDistance(hero,creature)<=1)?Math.max(0,1-creature.cooldown/creatureDefinitions[creature.kind].attackCooldown):0);
      this.healthBar(`creature:${creature.id}`, sprite, creature.hp, effectiveCreature(this.state,creature.kind).hp,
        creature.kind === 'rat' ? -27 : -43, activity === 'engaged' || Boolean(focused && manhattanDistance(focused, creature) === 0));
      alive.add(`creature:${creature.id}`);
      let label = this.activityLabels.get(creature.id);
      if ((creature.kind === 'fungus' || creature.kind==='goose' || activity === 'returning' || activity === 'blocked') && !label) {
        label = this.track(this.scene.add.text(0, 0, 'HOME', { fontFamily: 'monospace', fontSize: '9px', color: '#e4d3ef', stroke: '#241a20', strokeThickness: 2 }).setOrigin(.5));
        this.activityLabels.set(creature.id, label); this.uiCamera.ignore(label);
      }
      const support=creature.kind==='fungus'||creature.kind==='goose';
      const showSupport=support&&(this.state.phase==='wave-active'||Boolean(focused&&manhattanDistance(focused,creature)===0));
      label?.setText(support?supportBudgetLabel(this.state,creature,true) : activity === 'blocked' ? 'WAIT' : 'HOME').setPosition(sprite.x, sprite.y - (creature.kind === 'rat' ? 36 : 52)).setDepth(sprite.depth + 1).setVisible(showSupport || !support&&(activity === 'returning' || activity === 'blocked'));
    }
    for(const [id,g] of this.routines)if(!livingCreatures.has(id)){g.destroy();this.routines.delete(id);}
    for (const [key, bar] of this.bars) if (!alive.has(key)) { bar.destroy(); this.bars.delete(key); }
    for (const [key, label] of this.activityLabels) if (!livingCreatures.has(key)) { label.destroy(); this.activityLabels.delete(key); }
    if(!paused)this.motion.update(this.motionTime);
  }
  private drawShieldFacing(hero:HeroState,sprite:EntityBody){
    if(hero.kind!=='shieldbearer')return;
    let g=this.facings.get(hero.id);if(!g){g=this.track(this.scene.add.graphics());this.facings.set(hero.id,g);this.uiCamera.ignore(g);}
    const f=hero.facing??{row:0,col:1},origin=this.tileToScreen(hero.row,hero.col),to=this.tileToScreen(hero.row+f.row,hero.col+f.col),dx=(to.x-origin.x)*.32,dy=(to.y-origin.y)*.32;
    g.clear().setPosition(sprite.x,sprite.y).setDepth(sprite.depth+2);g.lineStyle(3,0xb8e1eb,.95).lineBetween(-dy*.5+dx,dx*.5+dy,-(-dy*.5)+dx,-dx*.5+dy);g.lineStyle(2,0x243f50,1).lineBetween(0,0,dx,dy);g.fillStyle(0xb8e1eb,1).fillCircle(dx,dy,3);g.setData('shieldFacing',`${f.row},${f.col}`);
  }
  private drawPreparationRoutine(c:GameState['creatures'][number],sprite:EntityBody,paused:boolean){
    const routine=preparationRoutine(this.state,c,paused,this.reducedMotion);sprite.setData('preparationRoutine',routine);
    let g=this.routines.get(c.id);if(!routine){if(g){g.destroy();this.routines.delete(c.id);}return;}
    if(!g){if(this.routines.size>=24)return;g=this.track(this.scene.add.graphics());this.routines.set(c.id,g);this.uiCamera.ignore(g);}
    const t=(this.motionTime+(c.row*17+c.col)*83)%4000,pulse=t<700?Math.sin(t/700*Math.PI):0;
    g.clear().setPosition(sprite.x+9,sprite.y-4).setDepth(sprite.depth+1).setData('routine',routine);
    if(routine==='spoon'){g.lineStyle(2,0xe9d9ab).lineBetween(-2,-8,6,-14-pulse*2);g.strokeEllipse(7,-16-pulse*2,6,4);g.lineStyle(1,0xf6ebcb,.7).lineBetween(10,-20,13,-22);}
    else if(routine==='bedding'){g.fillStyle(0x977855,.85).fillEllipse(2,0,14,5);g.lineStyle(1,0xe5ce91).lineBetween(-3-pulse,0,7,0).lineBetween(-2,-2,6,-1-pulse);}
    else{g.fillStyle(0xd3b986).fillRect(0,-12,9,12);g.lineStyle(1,0x66584e).strokeRect(0,-12,9,12).lineBetween(2,-8,7,-8).lineBetween(2,-5,7,-5-pulse);g.fillStyle(0x837668).fillRect(3,-14,4,3);}
  }
  private healthBar(key: string, sprite: EntityBody, hp: number, max: number, offset: number, highlighted: boolean) {
    let bar = this.bars.get(key);
    if (!bar && hp >= max && !highlighted) return;
    if (!bar) {
      bar = this.track(this.scene.add.graphics()); this.uiCamera.ignore(bar); this.bars.set(key, bar);
    }
    bar.clear().setPosition(sprite.x, sprite.y + offset).setDepth(sprite.depth + 1).setVisible(hp < max || highlighted);
    bar.fillStyle(0x211c22, .95).fillRect(-13, -1, 26, 5);
    bar.fillStyle(key.startsWith('hero:') ? 0x9bd5e2 : 0xd2b0e6).fillRect(-12, 0, Math.round(24 * Math.max(0, Math.min(1, hp / max))), 3);
  }

  showAlert(row: number, col: number, text: string) {
    if (this.effects.size >= 12) return;
    const pos = this.tileToScreen(row, col);
    const alert = this.scene.add.text(pos.x + 6, pos.y - 49, text, {
      fontFamily: 'monospace', fontSize: '13px', color: '#ffe27a',
      stroke: '#241a20', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(tileDepth({ row, col }, 2600));
    this.trackEffect(alert);
    this.uiCamera.ignore(alert);
    this.scene.tweens.add({
      targets: alert,
      y: alert.y - (this.reducedMotion ? 0 : 12),
      alpha: 0,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => alert.destroy(),
    });
  }
}
