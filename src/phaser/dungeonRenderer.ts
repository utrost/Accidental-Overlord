import {blueprintFocusView} from '../ui/constructionView';
import {createTacticalLayers} from '../ui/tacticalLayers';
import {quoteBlueprint} from '../simulation/constructionBlueprint';
import {resolveRunUnlockedActions} from '../simulation/missions';
import { movementFactor, isDeliveryTile } from '../simulation/deliveryIncident';
import { createUpgradeImpact } from '../ui/upgradeImpactView';
import { previewEntry } from '../simulation/survivalPlanner';
import { boxPoint, activeEntries, escapeEntry } from '../simulation/board';
import Phaser from 'phaser';
import { placeMapAnnotations, type MapAnnotation } from './mapAnnotations';
import { drawCellarTile, drawCellarWall, drawTurnipCrate, drawVillageEntry, drawLair, drawRoomFloor, drawRoomFurniture, drawDoor, drawTrap, drawGuardNotice, line, cellarPalette } from './ruralArt';
import { createRoomComposition } from './roomComposition';
import { createPreparationPlan } from '../ui/preparationPlan';
import { type GridPoint } from '../gameLogic';
import { findHeroPath } from '../simulation/entityRules';
import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import type { RunInteractionState } from '../ui/runInteraction';
import { tileDepth, tileToScreen, type IsoConfig } from '../iso/coordinates';
import { createTileOverlayRenderPlan } from './tileOverlayRenderer';
import { createCellarTerrainPlan } from './cellarTerrainPlan';
import { storybookAssets } from './storybookAssets';
const TILE_W = 58, TILE_H = 30;

/** Owns every world layer and transient tile object; gameplay state stays external. */
export class DungeonRenderer {
  readonly guidanceGraphics:Phaser.GameObjects.Graphics;
  readonly tileGraphics: Phaser.GameObjects.Graphics;
  readonly symbolGraphics: Phaser.GameObjects.Graphics;
  readonly pathGraphics: Phaser.GameObjects.Graphics;
  readonly focusGraphics: Phaser.GameObjects.Graphics;
  readonly upgradeGraphics: Phaser.GameObjects.Graphics;
  private beds = new Map<string, { prop: Phaser.GameObjects.Graphics; occupied: boolean; variation:number }>();
  private routeLabels: Phaser.GameObjects.Text[] = [];
  private annotationLabels = new Map<string,Phaser.GameObjects.Text>();
  private annotations: MapAnnotation[] = [];
  private annotationKey = '';
  private annotationLeaders: Phaser.GameObjects.Graphics;
  private tileSprites: Phaser.GameObjects.GameObject[] = [];
  constructor(private scene: Phaser.Scene, private uiCamera: Phaser.Cameras.Scene2D.Camera,
    private getState: () => GameState, private getContext: () => RunInteractionState,
    private getMission: () => MissionDefinition | null, private iso: IsoConfig) {
    this.guidanceGraphics=scene.add.graphics().setDepth(1950);
    uiCamera.ignore(this.guidanceGraphics);
    this.tileGraphics = scene.add.graphics();
    this.symbolGraphics=scene.add.graphics().setDepth(1490);
    this.pathGraphics = scene.add.graphics().setDepth(1500);
    this.focusGraphics = scene.add.graphics().setDepth(1900);
    this.upgradeGraphics = scene.add.graphics().setDepth(1850);
    uiCamera.ignore([this.tileGraphics,this.symbolGraphics, this.pathGraphics, this.focusGraphics, this.upgradeGraphics]);
    this.annotationLeaders = scene.add.graphics().setDepth(1799);
    uiCamera.ignore(this.annotationLeaders);
  }
  private get state() { return this.getState(); }
  private get context() { return this.getContext(); }
  private tileToScreen(row: number, col: number) { return tileToScreen({ row, col }, this.iso); }
  destroy() {
    this.clearTileSprites();
    this.routeLabels.forEach(label=>label.destroy());this.routeLabels=[];
    this.annotationLabels.clear();
    this.guidanceGraphics.destroy();
    this.tileGraphics.destroy();this.symbolGraphics.destroy(); this.pathGraphics.destroy(); this.focusGraphics.destroy(); this.upgradeGraphics.destroy();
    this.annotationLeaders.destroy();
  }
  redrawTiles() {
    if (!this.tileGraphics) return;
    this.guidanceGraphics.clear().fillStyle(0xb8d49b,.08);
    for(const [index,p]of (this.context.guidanceTiles??[]).entries()){
      const pos=this.tileToScreen(p.row,p.col);this.guidanceGraphics.lineStyle(3,index===0&&this.context.guidanceRejected?0xf3c373:0xb8d49b,.95);this.drawDiamond(this.guidanceGraphics,pos.x,pos.y-2,TILE_W*.9,TILE_H*.9);
      if(index===0&&this.context.guidanceRejected)this.guidanceGraphics.lineBetween(pos.x-5,pos.y-5,pos.x+5,pos.y+5).lineBetween(pos.x+5,pos.y-5,pos.x-5,pos.y+5);
    }
    this.tileGraphics.clear();
    this.symbolGraphics.clear();
    this.focusGraphics.clear();
    this.upgradeGraphics.clear();
    this.clearTileSprites();
    this.annotations = [];
    const overlayPlan = createTileOverlayRenderPlan({
      state: this.state,
      mode: this.context.mode,
      focusedTile: this.context.focusedTile,
      showPrepRiskLabels: (this.state.phase === 'preparing' || this.state.phase === 'wave-complete') && ['inspect', 'trap', 'door', 'guard'].includes(this.context.mode),
      mission: this.getMission(),
    });
    const terrain = createCellarTerrainPlan(this.state.tiles);
    const furnishings = new Map(createRoomComposition(this.state.rooms).map(tile=>[`${tile.row},${tile.col}`,tile]));
    for (const { tile, variation } of terrain) {
      const pos = this.tileToScreen(tile.row, tile.col);
      drawCellarTile(this.tileGraphics, pos.x, pos.y, tile.kind, variation);
    }
    for (const { tile, northWall, westWall, variation } of terrain) {
      const row = tile.row, col = tile.col;
      const pos = this.tileToScreen(row, col);
      if (northWall) drawCellarWall(this.tileGraphics, pos.x, pos.y, 'north', variation);
      if (westWall) drawCellarWall(this.tileGraphics, pos.x, pos.y, 'west', variation);
      if (tile.kind === 'heart' || isDeliveryTile(this.state,tile)) {
        const asset = storybookAssets.crate;
        const prop = this.scene.textures.exists(asset.key)
          ? this.scene.add.image(pos.x, pos.y, asset.key).setOrigin(asset.originX, asset.originY).setDisplaySize(asset.width, asset.height)
          : this.scene.add.graphics();
        if (prop instanceof Phaser.GameObjects.Graphics) drawTurnipCrate(prop, pos.x, pos.y);
        if(isDeliveryTile(this.state,tile)) {
          if(prop instanceof Phaser.GameObjects.Image)prop.setTint(0xd1e8d1);
          this.annotations.push({id:'delivery-crate',x:pos.x,y:pos.y,text:`DELIVERY ${this.state.delivery!.hp}/${this.state.delivery!.maximum} HP · REQUIRED`,color:'#f5dd98',priority:130});
        }
        prop.setDepth(tileDepth({ row, col }, 180));
        this.uiCamera.ignore(prop); this.tileSprites.push(prop);
      }
      if (activeEntries(this.state,Number.MAX_SAFE_INTEGER).some(entry=>row===entry.row&&col===entry.col)) {
        const prop = this.scene.add.graphics().setDepth(tileDepth({ row, col }, 180));
        drawVillageEntry(prop, pos.x, pos.y); this.uiCamera.ignore(prop); this.tileSprites.push(prop);
      }

      const room = this.state.rooms[row]?.[col];
      const door = this.state.doors[row]?.[col];
      const trap = this.state.traps[row]?.[col];
      const guardZone = this.state.guardZones[row]?.[col];
      if (room || door || trap || guardZone) {
        const prop = this.scene.add.graphics().setDepth(tileDepth({ row, col }, 180));
        this.uiCamera.ignore(prop); this.tileSprites.push(prop);
        if (room) {
          const furnishing=furnishings.get(`${row},${col}`)!;
          drawRoomFloor(this.tileGraphics,pos.x,pos.y,room,furnishing.variation);
          this.drawRoomBoundary(prop, row, col, room);
          drawRoomFurniture(prop,pos.x,pos.y,furnishing.feature,furnishing.communal,furnishing.variation);
          if (room === 'lair') {
            const occupied = this.state.creatures.some(c => c.row === row && c.col === col);
            const bed = this.scene.add.graphics().setDepth(tileDepth({ row, col }, 181));
            drawLair(bed, pos.x, pos.y, occupied,furnishing.variation);
            this.uiCamera.ignore(bed); this.tileSprites.push(bed);
            this.beds.set(`${row},${col}`, { prop: bed, occupied,variation:furnishing.variation });
          }
        }
        if (guardZone) {
          drawGuardNotice(prop, pos.x - 13, pos.y - 2);
        }
        if (door) drawDoor(prop, pos.x, pos.y, door.state === 'open');
        if (trap && room) {
          // Shared room/trap tiles keep the bed or valuables visible behind the defense.
          const defense = this.scene.add.graphics({ x: pos.x + 13, y: pos.y + 7 })
            .setScale(.7).setDepth(tileDepth({ row, col }, 182));
          drawTrap(defense, 0, 0, trap.usesRemaining > 0,trap.module);
          this.uiCamera.ignore(defense); this.tileSprites.push(defense);
        } else if (trap) drawTrap(prop, pos.x, pos.y, trap.usesRemaining > 0,trap.module);
      }

      if(tile.kind!=='rock'&&movementFactor(this.state,tile)<1) {
        this.tileGraphics.fillStyle(0x5aa3b5,.55).fillEllipse(pos.x,pos.y+4,35,12);
        this.tileGraphics.lineStyle(1.5,0xc3edf0,.9).strokeEllipse(pos.x-7,pos.y+3,9,4).strokeEllipse(pos.x+7,pos.y+6,9,4);
        line(this.tileGraphics,[[pos.x-20,pos.y+2],[pos.x-13,pos.y+5],[pos.x-8,pos.y+2]],0xd5f4f3,1.5);
        this.annotations.push({id:`wet:${row}:${col}`,x:pos.x,y:pos.y,text:'WET · WALK ½',color:'#c3edf0',priority:85});
      }
      const prepRiskLabel = this.context.tacticalLens === 'off'||!['routes','all'].includes(this.context.tacticalLayer) ? undefined : overlayPlan.prepRiskLabels.get(`${row},${col}`);
      if (prepRiskLabel) {
        this.annotations.push({ id: `risk:${row}:${col}`, x: pos.x, y: pos.y, ...prepRiskLabel,
          priority: prepRiskLabel.text.startsWith('REARM') ? 80 : prepRiskLabel.text.startsWith('RISK') ? 60 : 10 });
      }
    }
    // Bounded vector marks share pure domain reach queries; they create no per-tile objects.
    const layers=createTacticalLayers(this.state,this.getMission(),this.context.tacticalLens,this.context.tacticalLayer);
    for(const p of layers.territory)this.drawTacticalSymbol(p,'territory');
    for(const p of layers.support)this.drawTacticalSymbol(p,p.kind);
    if(this.context.blueprint){
      const mission=this.getMission(),quote=quoteBlueprint(this.state,this.context.blueprint.commands,mission?resolveRunUnlockedActions(mission,this.state):undefined);
      for(const cell of quote.cells){const p=this.tileToScreen(cell.command.row,cell.command.col),g=this.upgradeGraphics,color=cell.ok?0xc7e4ad:0xf0a38e;g.lineStyle(2.5,color,.95).strokeEllipse(p.x,p.y,48,24);if(!cell.ok)g.lineBetween(p.x-7,p.y-5,p.x+7,p.y+5).lineBetween(p.x+7,p.y-5,p.x-7,p.y+5);
        const x=p.x+(cell.command.type==='dig'?-12:8),y=p.y-3;
        const glyph=cell.command.type==='dig'?[[0,4],[0,-4],[4,-4],[7,0],[4,4],[0,4]]:cell.command.room==='lair'?[[0,-4],[0,4],[6,4]]:[[-3,-4],[5,-4],[1,-4],[1,4]];
        line(g,glyph.map(([dx,dy])=>[x+dx,y+dy]),color,1.8);}
    }
    const impact=this.context.upgradePreviewId?createUpgradeImpact(this.state,this.context.upgradePreviewId):null;
    if(impact)for(const point of impact.points) {
      const pos=this.tileToScreen(point.row,point.col),color=point.kind==='benefit'?0xa8d18a:point.kind==='drawback'?0xeab489:0xe9dfb5;
      this.upgradeGraphics.lineStyle(point.kind==='context'?1:3,color,.95).strokeEllipse(pos.x,pos.y,46,24);
      if(point.kind==='context')this.upgradeGraphics.lineStyle(1,color,.95).lineBetween(pos.x-12,pos.y+6,pos.x+12,pos.y-6);
      this.annotations.push({id:`upgrade:${point.row}:${point.col}`,x:pos.x,y:pos.y,text:`PREVIEW: ${point.label}`,color:'#f5eccb',priority:120});
    }
    this.drawPathPreview();
    if (this.context.focusedTile && overlayPlan.focus) {
      const mission=this.getMission(),preview=this.context.blueprint?blueprintFocusView(this.state,this.context.blueprint,this.context.focusedTile,mission?resolveRunUnlockedActions(mission,this.state):undefined):null;
      this.drawTileFocus(this.context.focusedTile,preview?.highlightColor??overlayPlan.focus.highlightColor);
      if (overlayPlan.focus.coveredTiles.length > 0) {
        this.drawGuardZoneCoveragePreview(overlayPlan.focus.coveredTiles);
      }
    }
  }

  private drawRoomBoundary(g: Phaser.GameObjects.Graphics, row: number, col: number, room: string) {
    const { x, y } = this.tileToScreen(row, col);
    const edges = [
      { r: row - 1, c: col, a: [x, y - 14], b: [x + 28, y] },
      { r: row, c: col + 1, a: [x + 28, y], b: [x, y + 14] },
      { r: row + 1, c: col, a: [x, y + 14], b: [x - 28, y] },
      { r: row, c: col - 1, a: [x - 28, y], b: [x, y - 14] },
    ];
    for (const edge of edges) {
      if (this.state.rooms[edge.r]?.[edge.c] === room) continue;
      const [ax, ay] = edge.a, [bx, by] = edge.b;
      const passage = this.state.tiles[edge.r]?.[edge.c] && this.state.tiles[edge.r][edge.c].kind !== 'rock';
      if (passage) {
        line(g, [[ax, ay], [ax + (bx - ax) * .28, ay + (by - ay) * .28]], cellarPalette.woodLight, 3);
        line(g, [[ax + (bx - ax) * .72, ay + (by - ay) * .72], [bx, by]], cellarPalette.woodLight, 3);
      } else line(g, [[ax, ay], [bx, by]], cellarPalette.woodLight, 3);
    }
  }
  /** Beds reflect actual occupants, independently of expensive terrain redraws. */
  syncBeds() {
    const occupiedTiles = new Set(this.state.creatures.map(c => `${c.row},${c.col}`));
    for (const [key, bed] of this.beds) {
      const occupied = occupiedTiles.has(key);
      if (occupied === bed.occupied) continue;
      const [row, col] = key.split(',').map(Number);
      const pos = this.tileToScreen(row, col);
      drawLair(bed.prop.clear(), pos.x, pos.y, occupied,bed.variation);
      bed.occupied = occupied;
    }
  }

  clearTileSprites() {
    this.beds.clear();
    for (const sprite of this.tileSprites) sprite.destroy();
    this.tileSprites = [];
  }

  drawPathPreview() {
    this.pathGraphics.clear();
    this.annotations = this.annotations.filter(a => !a.id.startsWith('route:'));
    const mission=this.getMission();
    if(mission&&['routes','all'].includes(this.context.tacticalLayer)&&this.context.tacticalLens!=='off'&&this.context.mode==='inspect'&&(this.state.phase==='preparing'||this.state.phase==='wave-complete')) {
      const colors={shieldbearer:0x6ebdd0,priest:0xf4d5a3,fighter:0x8ac9e1,thief:0xf3d27e,scout:0xb4d892,inspector:0xcbb0e3};
      const endpoints=new Map<string,{row:number;col:number;roles:string[];objective:string}>();
      for(const route of createPreparationPlan(this.state,mission).routes) {
        if(this.context.tacticalLens!=='all'&&route.kind!==this.context.tacticalLens)continue;
        if(route.path.length>1)this.drawPathLine(route.path,colors[route.kind],.7,-3-Object.keys(colors).indexOf(route.kind)*3,1.5+Object.keys(colors).indexOf(route.kind)*.5);
        for(const [index,point] of route.path.entries())if(index%3===0){const pos=this.tileToScreen(point.row,point.col);this.drawRoleGlyph(pos.x,pos.y-12,route.kind,colors[route.kind]);}
        if(route.firstGap){const gap=this.tileToScreen(route.firstGap.row,route.firstGap.col);this.pathGraphics.lineStyle(2.5,colors[route.kind],.9).strokeEllipse(gap.x,gap.y,24,12).lineBetween(gap.x-7,gap.y+6,gap.x+7,gap.y-6);}
        const key=`${route.target.row},${route.target.col}`,endpoint=endpoints.get(key)??{...route.target,roles:[],objective:route.objective};
        endpoint.roles.push(route.kind.toUpperCase());endpoints.set(key,endpoint);
      }
      for(const endpoint of endpoints.values()) {
        const pos=this.tileToScreen(endpoint.row,endpoint.col);
        this.annotations.push({id:`route:${endpoint.row}:${endpoint.col}`,x:pos.x,y:pos.y,text:`${endpoint.roles.join(' + ')} → ${endpoint.objective}`,color:'#f4e6c9',priority:100});
      }
    }
    const path = findHeroPath({ ...this.state, wave: this.state.phase === 'wave-active' ? this.state.wave : this.state.wave + 1 }, { kind: 'fighter' }, previewEntry(this.state), boxPoint(this.state));
    if (['routes','all'].includes(this.context.tacticalLayer)&&path.length >= 2 && this.context.tacticalLens !== 'off' && (this.context.mode !== 'inspect' || this.context.tacticalLens === 'all' || this.context.tacticalLens === 'fighter')) {
      this.drawPathLine(path, 0x6db7ff, 0.44, -3);
    }

    const escapingHeroes = this.state.heroes.filter(hero => hero.escaping);
    for (const hero of this.context.tacticalLens!=='off'&&['routes','all'].includes(this.context.tacticalLayer)?escapingHeroes:[]) {
      const escapePath = findHeroPath(this.state, hero, hero, escapeEntry(this.state,hero));
      if (escapePath.length >= 2){this.drawPathLine(escapePath,0xffc857,.62,-7,3.2);for(const [index,point] of escapePath.entries())if(index%3===0){const p=this.tileToScreen(point.row,point.col);line(this.pathGraphics,[[p.x-4,p.y-13],[p.x+2,p.y-9],[p.x-4,p.y-5]],0xffdb8c,2);}}
    }
    this.annotationKey = '';
    this.refreshAnnotations();
  }

  refreshAnnotations() {
    const camera = this.scene.cameras.main;
    const key = JSON.stringify([camera.x,camera.y,camera.width,camera.height,camera.scrollX,camera.scrollY,camera.zoom]);
    if(key===this.annotationKey)return;
    this.annotationKey=key;
    const leaders=this.annotationLeaders.clear();
    const visible=new Set<string>();
    const viewport={x:camera.x,y:camera.y,width:camera.width,height:camera.height,scrollX:camera.scrollX,scrollY:camera.scrollY,zoom:camera.zoom,topInset:this.scene.scale.width<356?76:56};
    for(const annotation of placeMapAnnotations(this.annotations,viewport)) {
      let label=this.annotationLabels.get(annotation.id);
      if(!label){
        label=this.scene.add.text(0,0,'',{fontFamily:'Arial',fontSize:'11px',backgroundColor:'#203427ed',align:'center',wordWrap:{width:122,useAdvancedWrap:true},padding:{x:5,y:2}}).setOrigin(.5,0).setDepth(1800);
        this.uiCamera.ignore(label);this.annotationLabels.set(annotation.id,label);
      }
      if(label.text!==annotation.text)label.setText(annotation.text);
      if(label.style.color!==annotation.color)label.setColor(annotation.color);
      label.setPosition(annotation.labelX,annotation.labelY).setScale(1/camera.zoom);visible.add(annotation.id);
      leaders.lineStyle(1/camera.zoom,0xd4b476,.65).lineBetween(annotation.x,annotation.y-5/camera.zoom,annotation.labelX,annotation.labelY+annotation.height/camera.zoom);
    }
    for(const [id,label]of this.annotationLabels)if(!visible.has(id)){label.destroy();this.annotationLabels.delete(id);}
    this.routeLabels=[...this.annotationLabels.values()];
  }

  drawPathLine(path: GridPoint[], color: number, alpha: number, yOffset: number, dotRadius = 2.4) {
    this.pathGraphics.lineStyle(2, color, alpha);
    this.pathGraphics.beginPath();
    path.forEach((point, index) => {
      const pos = this.tileToScreen(point.row, point.col);
      if (index === 0) this.pathGraphics.moveTo(pos.x, pos.y + yOffset);
      else this.pathGraphics.lineTo(pos.x, pos.y + yOffset);
    });
    this.pathGraphics.strokePath();
    for (const point of path) {
      const pos = this.tileToScreen(point.row, point.col);
      this.pathGraphics.fillStyle(color, alpha * 0.78).fillCircle(pos.x, pos.y + yOffset, dotRadius);
    }
  }

  private drawTacticalSymbol(point:GridPoint,kind:'territory'|'heal'|'slow') {
    const {x,y}=this.tileToScreen(point.row,point.col),g=this.symbolGraphics;
    const ink=kind==='territory'?0xc3aad7:kind==='heal'?0xb5d49a:0xf0d18d;
    // A dark rim keeps the shape readable on both parchment-colored beds and dark earth, including grayscale.
    for(const [color,width]of [[0x15251d,3.8],[ink,1.6]]) {
      g.lineStyle(width,color,.95);
      if(kind==='territory'){
        line(g,[[x-18,y],[x-18,y-5],[x-10,y-9]],color,width);line(g,[[x+18,y],[x+18,y+5],[x+10,y+9]],color,width);
        g.lineBetween(x-3,y,x+3,y).lineBetween(x,y-3,x,y+3);
      }else{
        g.strokeEllipse(x,y,22,12);
        if(kind==='heal')g.lineBetween(x-3,y,x+3,y).lineBetween(x,y-3,x,y+3);
        else g.strokeEllipse(x,y,30,18);
      }
    }
  }

  private drawRoleGlyph(x:number,y:number,role:string,color:number) {
    const strokes:Record<string,number[][][]>={fighter:[[[0,4],[0,-4],[6,-4]],[[0,0],[4,0]]],thief:[[[-3,-4],[5,-4]],[[1,-4],[1,4]]],scout:[[[5,-4],[-1,-4],[-1,0],[5,0],[5,4],[-1,4]]],inspector:[[[-2,-4],[4,-4]],[[1,-4],[1,4]],[[-2,4],[4,4]]],shieldbearer:[[[0,-4],[0,4],[5,4],[5,0],[0,0]],[[0,-4],[5,-4],[5,0]]],priest:[[[0,4],[0,-4],[5,-4],[5,0],[0,0]]]};
    for(const stroke of strokes[role]??[])line(this.pathGraphics,stroke.map(([dx,dy])=>[x+dx,y+dy]),color,1.7);
  }

  drawTileFocus(tile: GridPoint, color: number) {
    this.focusGraphics.clear();
    const pos = this.tileToScreen(tile.row, tile.col);
    this.focusGraphics.lineStyle(3, color, 0.95).fillStyle(color, 0);
    this.drawDiamond(this.focusGraphics, pos.x, pos.y - 1, TILE_W * 1.08, TILE_H * 1.08);
    this.focusGraphics.lineStyle(1, 0xffffff, 0.55);
    this.drawDiamond(this.focusGraphics, pos.x, pos.y - 1, TILE_W * 0.82, TILE_H * 0.82);
  }

  drawGuardZoneCoveragePreview(coveredTiles: GridPoint[]) {
    this.focusGraphics.lineStyle(1, 0xb8b1ff, 0.3).fillStyle(0x6d5dff, 0.08);
    for (const point of coveredTiles) {
      const pos = this.tileToScreen(point.row, point.col);
      this.drawDiamond(this.focusGraphics, pos.x, pos.y - 1, TILE_W * 0.58, TILE_H * 0.58);
    }
  }

  drawDiamond(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) {
    g.beginPath();
    g.moveTo(x, y - h / 2);
    g.lineTo(x + w / 2, y);
    g.lineTo(x, y + h / 2);
    g.lineTo(x - w / 2, y);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

}
