import Phaser from 'phaser';

type Body=Phaser.GameObjects.Image|Phaser.GameObjects.Graphics;
export type MotionAction='attack'|'hurt'|'steal'|'disarm'|'file'|'flee'|'mend'|'honk';
type Motion={ baseScaleX:number;baseScaleY:number;originX:number;originY:number;movingUntil:number;action?:{kind:MotionAction;started:number;duration:number};role:string };

/** Transform existing painted poses; logical ground coordinates and rule clocks stay untouched. */
export class EntityMotion {
  private bodies=new Map<Body,Motion>();
  constructor(private reduced:boolean) {}
  setReduced(reduced:boolean) { this.reduced=reduced; }
  get count() { return this.bodies.size; }
  register(body:Body,role:string) {
    this.bodies.set(body,{baseScaleX:body.scaleX,baseScaleY:body.scaleY,originX:body instanceof Phaser.GameObjects.Image?body.originX:.5,originY:body instanceof Phaser.GameObjects.Image?body.originY:1,movingUntil:0,role});
    body.once(Phaser.GameObjects.Events.DESTROY,()=>this.bodies.delete(body));
  }
  clear() { this.bodies.clear(); }
  move(body:Body,now:number) { const motion=this.bodies.get(body);if(motion)motion.movingUntil=now+180; }
  play(body:Body,kind:MotionAction,now:number) {
    const motion=this.bodies.get(body);if(motion)motion.action={kind,started:now,duration:kind==='hurt'?180:kind==='attack'?220:420};
  }
  update(now:number) {
    for(const [body,m] of this.bodies) {
      if(m.action&&now-m.action.started>=m.action.duration)m.action=undefined;
      const moving=now<m.movingUntil;
      const phase=now/(m.role==='rat'?45:m.role==='goblin'?62:82);
      const readiness=Number(body.getData('attackReadiness')??0);
      let angle=0,hop=0,stretch=1;
      if(!this.reduced) {
        stretch=1+Math.sin(now/420)*.006;
        if(moving) { hop=Math.abs(Math.sin(phase))*(m.role==='rat'?1.4:2.2);angle=Math.sin(phase)*(m.role==='rat'?2:3); }
        else if(readiness>.8)angle=-3*(readiness-.8)/.2;
        if(m.action) {
          const t=(now-m.action.started)/m.action.duration,pulse=Math.sin(Math.PI*t);
          if(m.action.kind==='hurt') {angle=-8*pulse;stretch=1-.06*pulse;}
          else if(m.action.kind==='attack') {angle=9*pulse;hop=2*pulse;stretch=1+.035*pulse;}
          else if(m.action.kind==='disarm') {angle=7*pulse;hop=-3*pulse;}
          else if(m.action.kind==='honk') {angle=-6*pulse;stretch=1+.06*pulse;}
          else if(m.action.kind==='mend') {stretch=1+.045*pulse;hop=1.5*pulse;}
          else if(m.action.kind==='file')angle=Math.sin(t*Math.PI*4)*4;
          else if(m.action.kind==='steal') {angle=-9*pulse;hop=-2*pulse;}
          else {angle=-5*pulse;hop=2*pulse;}
        }
      }
      body.setAngle(angle).setScale(m.baseScaleX*stretch,m.baseScaleY);
      if(body instanceof Phaser.GameObjects.Image)body.setOrigin(m.originX,m.originY+hop/(body.height*m.baseScaleY));
      body.setData('motion',m.action?.kind??(moving?'moving':readiness>.8?'brace':'idle'));
    }
  }
}
