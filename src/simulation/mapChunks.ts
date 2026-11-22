import {createScenarioTiles} from './scenarioLayouts';
import type {SurvivalLayout} from './survivalTypes';
import {seedHash,seededNumber} from './seededRandom';
import {findGridPath} from './pathfinding';
import type {Tile,GridPoint} from '../gameLogic';
export type MapChunk={id:string;cells:readonly(readonly[number,number])[]};
/** 3×3 sockets attach to the vertical spine through their near-edge ports. */
export const mapChunkLibrary:readonly MapChunk[]=[
 {id:'alcove',cells:[[0,0],[1,0],[1,1]]},
 {id:'elbow',cells:[[0,0],[1,0],[1,1],[1,2],[0,2]]},
 {id:'junction',cells:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,1]]},
];
export function validateAssembledMap(tiles:Tile[][]):boolean{
 if(tiles.length!==20||tiles.some(r=>r.length!==20))return false;
 const open=tiles.flat().filter(t=>t.kind!=='rock'),hearts=open.filter(t=>t.kind==='heart');
 if(hearts.length!==1||hearts[0].row!==10||hearts[0].col!==10||tiles[0][0].kind!=='dug'||tiles[0][10].kind==='rock'||tiles[11][10].kind==='rock'||open.length<25)return false;
 const reached=new Set(['0,0']),queue:GridPoint[]=[{row:0,col:0}];for(let i=0;i<queue.length;i++){const p=queue[i];for(const d of [[-1,0],[1,0],[0,-1],[0,1]]){const row=p.row+d[0],col=p.col+d[1],key=`${row},${col}`;if(tiles[row]?.[col]&&tiles[row][col].kind!=='rock'&&!reached.has(key)){reached.add(key);queue.push({row,col});}}}
 return open.every(p=>reached.has(`${p.row},${p.col}`))&&findGridPath({start:{row:0,col:0},goal:{row:10,col:10},rows:20,cols:20,isPassable:p=>tiles[p.row][p.col].kind!=='rock'}).length>0;
}
export function assembleSurvivalMap(layout:SurvivalLayout,seed:string,library:readonly MapChunk[]=mapChunkLibrary){
 const baseline=createScenarioTiles(layout),stream=seedHash(`rumor-economy-v5:${seed}:chunks`);
 for(let attempt=0;attempt<4&&library.length;attempt++){
  const tiles=structuredClone(baseline),chunks:string[]=[];let valid=true;
  for(const [index,row] of [3,7].entries()){
   const chunk=library[Math.floor(seededNumber(stream,attempt*8+index*2)*library.length)],mirror=seededNumber(stream,attempt*8+index*2+1)<.5;
   if(!chunk||!mapChunkLibrary.some(c=>c.id===chunk.id)||!chunk.cells.length||chunk.cells.length>9||new Set(chunk.cells.map(p=>p.join(','))).size!==chunk.cells.length||chunk.cells.some(([r,c])=>!Number.isInteger(r)||!Number.isInteger(c)||r<0||r>2||c<0||c>2)){valid=false;break;}
   for(const [r,c] of chunk.cells)tiles[row+(mirror?2-r:r)][index===0?11+c:9-c].kind='dug';chunks.push(`${chunk.id}:${mirror?'mirror':'identity'}`);
  }
  if(valid&&validateAssembledMap(tiles))return{tiles,chunks,fallback:false};
 }
 return{tiles:baseline,chunks:[],fallback:true};
}
