import Phaser from 'phaser';
import { HEART, HERO_ENTRY } from '../gameLogic';
import { tileToScreen, type IsoConfig } from '../iso/coordinates';
import type { RunInteractionState } from '../ui/runInteraction';

/** Fixed 44px controls; one owner, explicit teardown, no simulation responsibilities. */
export class WorldTools {
  readonly plan: Phaser.GameObjects.Text;
  readonly view: Phaser.GameObjects.Text;
  constructor(scene: Phaser.Scene, onPlan: () => void, onView: () => void,
    consume: (event: Phaser.Types.Input.EventData) => void) {
    const button = (label: string, width: number, action: () => void) => {
      const text = scene.add.text(0,0,label,{ fontFamily:'Arial',fontStyle:'bold',fontSize:'11px',color:'#f4e6c9',backgroundColor:'#24392bf2',align:'center',fixedWidth:width,fixedHeight:44,padding:{x:5,y:14} })
        .setScrollFactor(0).setDepth(10_002).setInteractive({ useHandCursor:true });
      text.on('pointerdown',(_p: Phaser.Input.Pointer,_x: number,_y: number,event: Phaser.Types.Input.EventData)=>{ consume(event);action(); });
      scene.cameras.main.ignore(text);return text;
    };
    this.plan=button('PLAN',70,onPlan);this.view=button('VIEW',148,onView);
  }
  private fits=true;
  update(camera: Phaser.Cameras.Scene2D.Camera, interaction: RunInteractionState, iso: IsoConfig, blockedBottom=0) {
    const y=Math.max(camera.y+5,blockedBottom+6);
    this.fits=y+44<=camera.y+camera.height-5;
    this.plan.setPosition(camera.x+8,y);
    this.view.setPosition(camera.x+camera.width-156,y);
    const tl=camera.getWorldPoint(camera.x,camera.y),br=camera.getWorldPoint(camera.x+camera.width,camera.y+camera.height);
    const outside = (point: {row:number;col:number}) => {
      const p=tileToScreen(point,iso);
      if(p.x>=tl.x+20&&p.x<=br.x-20&&p.y>=tl.y+55&&p.y<=br.y-20)return '';
      const dx=p.x-(tl.x+br.x)/2,dy=p.y-(tl.y+br.y)/2;
      return Math.abs(dx)>Math.abs(dy) ? dx>0?'→':'←' : dy>0?'↓':'↑';
    };
    const box=outside(HEART),entry=outside(HERO_ENTRY);
    this.view.setText(`VIEW${box?` · BOX ${box}`:entry?` · ENTRY ${entry}`:interaction.cameraMode==='follow'?' · FOLLOW':' · MAP'}`);
    this.setVisible(!interaction.titleOverlayVisible);
  }
  setVisible(visible: boolean) { this.plan.setVisible(visible&&this.fits);this.view.setVisible(visible&&this.fits); }
  destroy() { this.plan.destroy();this.view.destroy(); }
}
