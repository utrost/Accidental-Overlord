import { expect,it } from 'vitest';
import { placeMapAnnotations, type MapAnnotation } from './mapAnnotations';

it('culls, prioritizes and separates dense labels using a screen-space budget at any zoom',()=>{
  const candidates:MapAnnotation[]=Array.from({length:24},(_,i)=>({id:`bed-${i}`,x:140+i*8,y:260+i*4,text:'RAT BED',color:'#fff',priority:10}));
  candidates.push({id:'maintenance',x:200,y:300,text:'REARM 1M',color:'#fff',priority:80});
  candidates.push({id:'offscreen',x:-900,y:-900,text:'OFFSCREEN',color:'#fff',priority:1000});
  for(const zoom of [.3,.55,1,2]) {
    const camera={x:0,y:100,width:390,height:400,scrollX:0,scrollY:80,zoom};
    const plan=placeMapAnnotations(candidates,camera);
    expect(plan.length).toBeLessThanOrEqual(5);
    expect(plan.some(a=>a.id==='offscreen')).toBe(false);
    if(plan.length)expect(plan[0].id).toBe('maintenance');
    for(let i=0;i<plan.length;i++)for(let j=i+1;j<plan.length;j++){
      const a=plan[i],b=plan[j];
      const dx=Math.abs(a.labelX-b.labelX)*zoom,dy=Math.abs(a.labelY-b.labelY)*zoom;
      expect(dx>=(a.width+b.width)/2||dy>=Math.min(a.height,b.height)).toBe(true);
    }
    expect(placeMapAnnotations([...candidates].reverse(),camera)).toEqual(plan);
  }
});

it('keeps a high-priority target visible near the tool strip by using free space beside it',()=>{
  const target={id:'target',x:90,y:92,text:'INSPECTOR → evidence',color:'#fff',priority:100};
  const camera={x:0,y:0,width:320,height:240,scrollX:0,scrollY:0,zoom:1};
  const placed=placeMapAnnotations([target],camera);
  expect(placed.map(a=>a.id)).toEqual(['target']);
  expect(placed[0].labelY).toBeGreaterThanOrEqual(56);
});
