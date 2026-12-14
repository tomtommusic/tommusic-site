/* Go Tell It on the Mountain — lecteur d'accompagnement piano (outil temporaire). Mélodie : spiritual traditionnel; accompagnement original. */
(function(){
const P=[1,1,57,1,1,60,1,1,65,3,1,57,3,1,60,3,1,65,0,2,41,2,2,48,5,1,57,5,1,60,5,1,65,7,1,57,7,1,62,7,1,65,4,2,41,6,2,50,9,1,59,9,1,62,9,1,65,11,1,59,11,1,62,11,1,65,8,2,43,10,2,50,13,1,55,13,1,60,13,1,64,15,1,58,15,1,60,15,1,64,12,2,48,14,1,36,15,1,40,17,1,57,17,1,60,17,1,65,19,1,57,19,1,60,19,1,65,16,2,41,18,2,48,21,1,57,21,1,60,21,1,65,23,1,57,23,1,60,23,1,65,20,2,41,22,2,48,25,1,58,25,1,60,25,1,64,27,1,58,27,1,60,27,1,64,24,2,48,26,2,43,29,1,57,29,1,60,29,1,65,31,1,57,31,1,60,31,1,65,28,2,41,30,2,48,33,1,57,33,1,60,33,1,65,35,1,57,35,1,60,35,1,65,32,2,41,34,2,48,37,1,57,37,1,60,37,1,65,39,1,57,39,1,62,39,1,65,36,2,41,38,2,50,41,1,58,41,1,60,41,1,64,43,1,58,43,1,60,43,1,64,40,2,48,42,2,43,45,1,57,45,1,60,45,1,65,47,1,57,47,1,60,47,1,65,44,2,41,46,2,48,49,1,57,49,1,60,49,1,65,51,1,57,51,1,60,51,1,65,48,2,41,50,2,48,53,1,57,53,1,60,53,1,65,55,1,57,55,1,60,55,1,65,52,2,41,54,2,48,57,1,58,57,1,60,57,1,64,59,1,58,59,1,60,59,1,64,56,2,48,58,2,43,61,1,57,61,1,60,61,1,65,63,1,57,63,1,60,63,1,65,60,2,41,62,2,48,65,1,57,65,1,60,65,1,65,67,1,57,67,1,60,67,1,65,64,2,41,66,2,48,69,1,57,69,1,60,69,1,65,71,1,57,71,1,60,71,1,65,68,2,41,70,2,48,73,1,59,73,1,62,73,1,65,75,1,59,75,1,62,75,1,65,72,2,43,74,2,50,77,1,55,77,1,60,77,1,64,79,1,58,79,1,60,79,1,64,76,2,48,78,1,36,79,1,40,81,1,57,81,1,60,81,1,65,83,1,57,83,1,60,83,1,65,80,2,41,82,2,48,85,1,57,85,1,60,85,1,65,87,1,57,87,1,60,87,1,65,84,2,41,86,2,48,89,1,58,89,1,60,89,1,64,91,1,58,91,1,60,91,1,64,88,2,48,90,2,43,93,1,57,93,1,60,93,1,65,95,1,57,95,1,60,95,1,65,92,2,41,94,2,48,97,1,57,97,1,60,97,1,65,99,1,57,99,1,60,99,1,65,96,2,41,98,2,48,101,1,57,101,1,60,101,1,65,103,1,57,103,1,62,103,1,65,100,2,41,102,2,50,105,1,58,105,1,60,105,1,64,107,1,58,107,1,60,107,1,64,104,2,48,106,2,43,109,1,57,109,1,60,109,1,65,111,1,57,111,1,60,111,1,65,108,2,41,110,2,48,113,1,57,113,1,60,113,1,65,115,1,57,115,1,60,115,1,65,112,2,41,114,2,48,117,1,57,117,1,60,117,1,65,119,1,57,119,1,60,119,1,65,116,2,41,118,2,48,121,1,58,121,1,60,121,1,64,123,1,58,123,1,60,123,1,64,120,2,48,122,2,43,125,1,57,125,1,60,125,1,65,127,1,57,127,1,60,127,1,65,124,2,41,126,2,48,129,1,57,129,1,60,129,1,65,131,1,57,131,1,60,131,1,65,128,2,41,130,2,48,133,1,57,133,1,60,133,1,65,135,1,57,135,1,60,135,1,65,132,2,41,134,2,48,137,1,59,137,1,62,137,1,65,139,1,59,139,1,62,139,1,65,136,2,43,138,2,50,141,1,55,141,1,60,141,1,64,143,1,58,143,1,60,143,1,64,140,2,48,142,1,36,143,1,40,145,1,57,145,1,60,145,1,65,147,1,57,147,1,60,147,1,65,144,2,41,146,2,48,149,1,57,149,1,60,149,1,65,151,1,57,151,1,60,151,1,65,148,2,41,150,2,48,153,1,58,153,1,60,153,1,64,155,1,58,155,1,60,155,1,64,152,2,48,154,2,43,157,1,57,157,1,60,157,1,65,159,1,57,159,1,60,159,1,65,156,2,41,158,2,48,161,1,57,161,1,60,161,1,65,163,1,57,163,1,60,163,1,65,160,2,41,162,2,48,165,1,57,165,1,60,165,1,65,167,1,57,167,1,62,167,1,65,164,2,41,166,2,50,169,1,58,169,1,60,169,1,64,171,1,58,171,1,60,171,1,64,168,2,48,170,2,43,173,1,57,173,1,60,173,1,65,175,1,57,175,1,60,175,1,65,172,2,41,174,2,48,177,1,57,177,1,60,177,1,65,179,1,57,179,1,60,179,1,65,176,2,41,178,2,48,181,1,57,181,1,60,181,1,65,183,1,57,183,1,60,183,1,65,180,2,41,182,2,48,185,1,58,185,1,60,185,1,64,187,1,58,187,1,60,187,1,64,184,2,48,186,2,43,189,1,57,189,1,60,189,1,65,191,1,57,191,1,60,191,1,65,188,2,41,190,2,48,193,1,57,193,1,60,193,1,65,195,1,57,195,1,60,195,1,65,192,2,41,194,2,48,197,1,57,197,1,60,197,1,65,199,1,57,199,1,60,199,1,65,196,2,41,198,2,48,201,1,59,201,1,62,201,1,65,203,1,59,203,1,62,203,1,65,200,2,43,202,2,50,205,1,55,205,1,60,205,1,64,207,1,58,207,1,60,207,1,64,204,2,48,206,1,36,207,1,40,209,1,57,209,1,60,209,1,65,211,1,57,211,1,60,211,1,65,208,2,41,210,2,48,213,1,57,213,1,60,213,1,65,215,1,57,215,1,60,215,1,65,212,2,41,214,2,48,217,1,58,217,1,60,217,1,64,219,1,58,219,1,60,219,1,64,216,2,48,218,2,43,221,1,57,221,1,60,221,1,65,223,1,57,223,1,60,223,1,65,220,2,41,222,2,48,225,1,57,225,1,60,225,1,65,227,1,57,227,1,60,227,1,65,224,2,41,226,2,48,229,1,57,229,1,60,229,1,65,231,1,57,231,1,62,231,1,65,228,2,41,230,2,50,233,1,58,233,1,60,233,1,64,235,1,58,235,1,60,235,1,64,232,2,48,234,2,43,236,4,57,236,4,60,236,4,65,236,4,69,236,4,41,236,4,48];
const M=[16,2,69,18,0.5,69,18.5,0.5,67,19,0.5,65,19.5,0.5,62,20,2,60,22,2,65,24,0.5,67,24.5,1,67,25.5,0.5,67,26,1,65,27,1,67,28,1,69,29,1,72,30,1,74,31,1,72,32,2,69,34,0.5,69,34.5,0.5,67,35,0.5,65,35.5,0.5,62,36,2,60,38,1,65,39,1,65,40,1,67,41,1,67,42,0.5,69,42.5,0.5,65,43,1,67,44,3,65,47,1,65,48,1,69,49,1,72,50,1.5,72,51.5,0.5,74,52,1,72,53,2,69,55,1,65,56,1,67,57,1,67,58,1,65,59,1,67,60,3,69,63,1,65,64,1,69,65,1,72,66,1.5,72,67.5,0.5,74,68,1,72,69,2,69,71,1,65,72,1,67,73,1,67,74,1,65,75,1,62,76,4,60,80,2,69,82,0.5,69,82.5,0.5,67,83,0.5,65,83.5,0.5,62,84,2,60,86,2,65,88,0.5,67,88.5,1,67,89.5,0.5,67,90,1,65,91,1,67,92,1,69,93,1,72,94,1,74,95,1,72,96,2,69,98,0.5,69,98.5,0.5,67,99,0.5,65,99.5,0.5,62,100,2,60,102,1,65,103,1,65,104,1,67,105,1,67,106,0.5,69,106.5,0.5,65,107,1,67,108,3,65,111,1,65,112,1,69,113,1,72,114,1.5,72,115.5,0.5,74,116,1,72,117,2,69,119,1,65,120,1,67,121,1,67,122,1,65,123,1,67,124,3,69,127,1,65,128,1,69,129,1,72,130,1.5,72,131.5,0.5,74,132,1,72,133,2,69,135,1,65,136,1,67,137,1,67,138,1,65,139,1,62,140,4,60,144,2,69,146,0.5,69,146.5,0.5,67,147,0.5,65,147.5,0.5,62,148,2,60,150,2,65,152,0.5,67,152.5,1,67,153.5,0.5,67,154,1,65,155,1,67,156,1,69,157,1,72,158,1,74,159,1,72,160,2,69,162,0.5,69,162.5,0.5,67,163,0.5,65,163.5,0.5,62,164,2,60,166,1,65,167,1,65,168,1,67,169,1,67,170,0.5,69,170.5,0.5,65,171,1,67,172,3,65,175,1,65,176,1,69,177,1,72,178,1.5,72,179.5,0.5,74,180,1,72,181,2,69,183,1,65,184,1,67,185,1,67,186,1,65,187,1,67,188,3,69,191,1,65,192,1,69,193,1,72,194,1.5,72,195.5,0.5,74,196,1,72,197,2,69,199,1,65,200,1,67,201,1,67,202,1,65,203,1,62,204,4,60,208,2,69,210,0.5,69,210.5,0.5,67,211,0.5,65,211.5,0.5,62,212,2,60,214,2,65,216,0.5,67,216.5,1,67,217.5,0.5,67,218,1,65,219,1,67,220,1,69,221,1,72,222,1,74,223,1,72,224,2,69,226,0.5,69,226.5,0.5,67,227,0.5,65,227.5,0.5,62,228,2,60,230,1,65,231,1,65,232,1,67,233,1,67,234,0.5,69,234.5,0.5,65,235,1,67,236,4,65];
const SYL=[[16,"Go,",0],[18.0,"tell",0],[18.5,"it",0],[19.0,"on",0],[19.5,"the",0],[20,"moun",1],[22.0,"tain,",0],[24,"O",1],[24.5,"ver",0],[25.5,"the",0],[26.0,"hills",0],[27.0,"and",0],[28,"ev",1],[29.0,"'ry",1],[30.0,"where;",0],[32,"Go,",0],[34.0,"tell",0],[34.5,"it",0],[35.0,"on",0],[35.5,"the",0],[36,"moun",1],[38.0,"tain",0],[39.0,"that",0],[40,"Je",1],[41.0,"sus",0],[42.0,"Christ",0],[43.0,"is",0],[44,"born.",0],[47.0,"While",0],[48,"shep",1],[49.0,"herds",0],[50.0,"kept",0],[51.5,"their",0],[52,"watch",1],[53.0,"ing",0],[55.0,"O'er",0],[56,"si",1],[57.0,"lent",0],[58.0,"flocks",0],[59.0,"by",0],[60,"night,",0],[63.0,"Be",1],[64,"hold,",0],[65.0,"through",1],[66.0,"out",0],[67.5,"the",0],[68,"heav",1],[69.0,"ens",0],[71.0,"There",0],[72,"shone",0],[73.0,"a",0],[74.0,"ho",1],[75.0,"ly",0],[76,"light.",0],[80,"Go,",0],[82.0,"tell",0],[82.5,"it",0],[83.0,"on",0],[83.5,"the",0],[84,"moun",1],[86.0,"tain,",0],[88,"O",1],[88.5,"ver",0],[89.5,"the",0],[90.0,"hills",0],[91.0,"and",0],[92,"ev",1],[93.0,"'ry",1],[94.0,"where;",0],[96,"Go,",0],[98.0,"tell",0],[98.5,"it",0],[99.0,"on",0],[99.5,"the",0],[100,"moun",1],[102.0,"tain",0],[103.0,"that",0],[104,"Je",1],[105.0,"sus",0],[106.0,"Christ",0],[107.0,"is",0],[108,"born.",0],[111.0,"The",0],[112,"shep",1],[113.0,"herds",0],[114.0,"feared",0],[115.5,"and",0],[116,"trem",1],[117.0,"bled",0],[119.0,"When",0],[120,"lo!",0],[121.0,"A",1],[122.0,"bove",0],[123.0,"the",0],[124,"earth,",0],[127.0,"Rang",1],[128,"out",0],[129.0,"the",0],[130.0,"an",1],[131.5,"gel",0],[132,"chor",1],[133.0,"us",0],[135.0,"That",0],[136,"hailed",0],[137.0,"our",0],[138.0,"Sav",1],[139.0,"ior's",0],[140,"birth:",0],[144,"Go,",0],[146.0,"tell",0],[146.5,"it",0],[147.0,"on",0],[147.5,"the",0],[148,"moun",1],[150.0,"tain,",0],[152,"O",1],[152.5,"ver",0],[153.5,"the",0],[154.0,"hills",0],[155.0,"and",0],[156,"ev",1],[157.0,"'ry",1],[158.0,"where;",0],[160,"Go,",0],[162.0,"tell",0],[162.5,"it",0],[163.0,"on",0],[163.5,"the",0],[164,"moun",1],[166.0,"tain",0],[167.0,"that",0],[168,"Je",1],[169.0,"sus",0],[170.0,"Christ",0],[171.0,"is",0],[172,"born.",0],[175.0,"Down",0],[176,"in",0],[177.0,"a",0],[178.0,"low",1],[179.5,"ly",0],[180,"man",1],[181.0,"ger",0],[183.0,"Our",0],[184,"hum",1],[185.0,"ble",0],[186.0,"Christ",0],[187.0,"was",0],[188,"born,",0],[191.0,"And",0],[192,"God",0],[193.0,"sent",0],[194.0,"us",0],[195.5,"sal",1],[196,"va",1],[197.0,"tion,",0],[199.0,"That",0],[200,"bles",1],[201.0,"sed",0],[202.0,"Christ",1],[203.0,"mas",0],[204,"morn:",0],[208,"Go,",0],[210.0,"tell",0],[210.5,"it",0],[211.0,"on",0],[211.5,"the",0],[212,"moun",1],[214.0,"tain,",0],[216,"O",1],[216.5,"ver",0],[217.5,"the",0],[218.0,"hills",0],[219.0,"and",0],[220,"ev",1],[221.0,"'ry",1],[222.0,"where;",0],[224,"Go,",0],[226.0,"tell",0],[226.5,"it",0],[227.0,"on",0],[227.5,"the",0],[228,"moun",1],[230.0,"tain",0],[231.0,"that",0],[232,"Je",1],[233.0,"sus",0],[234.0,"Christ",0],[235.0,"is",0],[236,"born.",0]];
const B=[["Intro","F",""],["Intro","F · Dm",""],["Intro","G7",""],["Intro","C · C7",""],["Refrain","F","Go, tell it on the"],["Refrain","F","mountain,"],["Refrain","C7","Over the hills and"],["Refrain","F","ev'rywhere;"],["Refrain","F","Go, tell it on the"],["Refrain","F · Dm","mountain that"],["Refrain","C7","Jesus Christ is"],["Refrain","F","born. While"],["Couplet 1","F","shepherds kept their"],["Couplet 1","F","watching O'er"],["Couplet 1","C7","silent flocks by"],["Couplet 1","F","night, Be-"],["Couplet 1","F","hold, throughout the"],["Couplet 1","F","heavens There"],["Couplet 1","G7","shone a holy"],["Couplet 1","C · C7","light."],["Refrain","F","Go, tell it on the"],["Refrain","F","mountain,"],["Refrain","C7","Over the hills and"],["Refrain","F","ev'rywhere;"],["Refrain","F","Go, tell it on the"],["Refrain","F · Dm","mountain that"],["Refrain","C7","Jesus Christ is"],["Refrain","F","born. The"],["Couplet 2","F","shepherds feared and"],["Couplet 2","F","trembled When"],["Couplet 2","C7","lo! Above the"],["Couplet 2","F","earth, Rang-"],["Couplet 2","F","out the angel"],["Couplet 2","F","chorus That"],["Couplet 2","G7","hailed our Savior's"],["Couplet 2","C · C7","birth:"],["Refrain","F","Go, tell it on the"],["Refrain","F","mountain,"],["Refrain","C7","Over the hills and"],["Refrain","F","ev'rywhere;"],["Refrain","F","Go, tell it on the"],["Refrain","F · Dm","mountain that"],["Refrain","C7","Jesus Christ is"],["Refrain","F","born. Down"],["Couplet 3","F","in a lowly"],["Couplet 3","F","manger Our"],["Couplet 3","C7","humble Christ was"],["Couplet 3","F","born, And"],["Couplet 3","F","God sent us sal-"],["Couplet 3","F","vation, That"],["Couplet 3","G7","blessed Christmas"],["Couplet 3","C · C7","morn:"],["Refrain final","F","Go, tell it on the"],["Refrain final","F","mountain,"],["Refrain final","C7","Over the hills and"],["Refrain final","F","ev'rywhere;"],["Refrain final","F","Go, tell it on the"],["Refrain final","F · Dm","mountain that"],["Refrain final","C7","Jesus Christ is"],["Refrain final","F","born."]];
const $=id=>document.getElementById(id);
if(!$('gt-play'))return;
let SWR=0.65,SHUF=true,VOX=null,VSND='pur';
const INST={'ah-male':{vib:1,notes:[36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69],dir:'pad/ah3-male',pad:1,buf:null,load:null},'ah-female':{vib:1,notes:[53, 56, 59, 62, 65, 68, 71, 74, 77, 80, 83, 86],dir:'pad/ah3-female',pad:1,buf:null,load:null},'ou-male':{notes:[36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69],dir:'pad/ou-male',pad:1,buf:null,load:null},'ou-female':{notes:[53, 56, 59, 62, 65, 68, 71, 74, 77, 80, 83, 86],dir:'pad/ou-female',pad:1,buf:null,load:null},choeur:{notes:[34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86],cents:{"34":-33,"36":-33,"38":-33,"40":-15,"42":-15,"44":-6,"46":-21,"48":-14,"50":-21,"52":-10,"54":-19,"56":-17,"58":-9,"60":-3,"62":-7,"64":-7,"66":-11,"68":-7,"70":1,"72":4,"74":-11,"76":-7,"78":-11,"80":-17,"82":-15,"84":-15,"86":-15},buf:null,load:null},cordes:{notes:[38, 40, 42, 44, 47, 49, 52, 55, 57, 59, 62, 64, 66, 69, 71, 74, 76, 79, 83],buf:null,load:null}};
const VK=['S','A','T','B'],ROWS=[['P','Piano'],['M','Mélodie (piano)'],['S','Soprano'],['A','Alto'],['T','Ténor'],['B','Basse']];
const MIX={P:{},M:{},S:{},A:{},T:{},B:{}};let BUS={};
try{const j=JSON.parse(localStorage.getItem('gt-satb')||'null');if(j&&j.parts)VOX=j.parts}catch(e){}
if(VOX)MIX.M.mute=true;
function buildEV(){const E=[];
  for(let i=0;i<P.length;i+=3){const b=P[i],d=P[i+1],m=P[i+2];
    if(SHUF&&m>=52&&d===1){E.push([b,0.5,m,0,1]);E.push([b+0.5,0.5,m,0,0.5])}else E.push([b,d,m,0,1])}
  for(let i=0;i<M.length;i+=3)E.push([M[i],M[i+1],M[i+2],1,1]);
  if(VOX)VK.forEach((k,j)=>{const a=VOX[k]||[];for(let i=0;i<a.length;i+=3)if(a[i]>=15.999)E.push([a[i],a[i+1],a[i+2],2+j,1])});
  return E.sort((a,b)=>a[0]-b[0])}
let EV=buildEV();
const sw=b=>{const i=Math.floor(b+1e-9),f=b-i;return f<=0.5?i+f*2*SWR:i+SWR+(f-0.5)*2*(1-SWR)};
const END=240,NN=['Do','Ré♭','Ré','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'],NA=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
let ctx,master,playing=false,beat=0,idx=0,t0=0,b0=0,bpm=100,tr=0,timer=null,lastBar=-1,loop=false,loopA=0,loopB=END;
const spb=()=>60/bpm;
function trc(c){return c.split(' · ').map(x=>{const m=x.match(/^([A-G]b?)(.*)$/);const n=NA.indexOf(m[1]);return NA[(n+tr+120)%12]+m[2]}).join(' · ')}
let vol=1,limIn,SMP=null,smpLoad=null;
const SM=[];for(let m=24;m<=81;m+=3)SM.push(m);
function initA(){if(ctx)return;ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=vol;
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=6;comp.ratio.value=4;comp.attack.value=0.003;comp.release.value=0.2;
  const mk=ctx.createGain();mk.gain.value=2.0;
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-2.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=0.001;lim.release.value=0.08;
  master.connect(comp);comp.connect(mk);mk.connect(lim);lim.connect(ctx.destination);
  const rv=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*2.4),ir=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  rv.buffer=ir;const rvg=ctx.createGain();rvg.gain.value=0.28;rv.connect(rvg);rvg.connect(master);
  ROWS.forEach(([k])=>{const g=ctx.createGain();g.gain.value=gainFor(k);g.connect(master);if(VK.includes(k))g.connect(rv);BUS[k]=g})}
function gainFor(k){const solo=ROWS.some(([r])=>MIX[r].solo);if(MIX[k].mute||(solo&&!MIX[k].solo))return 0;return MIX[k].vol==null?1:MIX[k].vol}
function applyMix(){if(!ctx)return;ROWS.forEach(([k])=>BUS[k].gain.setTargetAtTime(gainFor(k),ctx.currentTime,0.02))}
function loadPiano(){if(smpLoad)return smpLoad;
  smpLoad=Promise.all([1,2].flatMap(L=>SM.map(m=>fetch('go-tell-it/piano/L'+L+'_'+m+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>new Promise((ok,ko)=>ctx.decodeAudioData(ab,ok,ko))).then(buf=>[L,m,buf]))))
    .then(list=>{SMP={1:{},2:{}};list.forEach(([L,m,buf])=>SMP[L][m]=buf)}).catch(()=>{SMP=null});
  return smpLoad}
const hz=m=>440*Math.pow(2,(m+tr-69)/12);
function pno(t,d,m,v,L,dest,cents,noTr){const k=noTr?0:tr;if(!SMP)return synth(t,d,m-tr+k,dest);
  const tg=m+k,m0=SM.reduce((p,c)=>Math.abs(c-tg)<Math.abs(p-tg)?c:p);
  const src=ctx.createBufferSource();src.buffer=SMP[L][m0];src.playbackRate.value=Math.pow(2,(tg-m0+(cents||0)/100)/12);
  const g=ctx.createGain(),end=t+Math.max(d*(noTr?1:spb()),0.12);
  g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,end);g.gain.setTargetAtTime(0,end,0.12);
  src.connect(g);g.connect(dest||master);src.start(t);src.stop(end+1);return src}
function synth(t,d,m,dest){const f=hz(m),g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(5000,f*6);const v=m<50?0.5:0.3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+0.006);g.gain.exponentialRampToValueAtTime(v*0.35,t+0.35);const end=t+Math.max(d*spb(),0.25);g.gain.exponentialRampToValueAtTime(0.0008,end+0.25);[[1,'triangle',1],[2,'sine',0.35],[3,'sine',0.12]].forEach(([h,ty,a])=>{const o=ctx.createOscillator(),og=ctx.createGain();o.type=ty;o.frequency.value=f*h;og.gain.value=a;o.connect(og);og.connect(lp);o.start(t);o.stop(end+0.3)});lp.connect(g);g.connect(dest||master)}
function mel(t,d,m){pno(t,d,m,1.05,2,BUS.M)}
const FMT={S:[420,1050,0.35,0.55],A:[400,980,0.35,0.6],T:[360,900,0.45,0.8],B:[320,760,0.55,1.0]};
function vox(t,d,m,dest,lvl,k){const f=hz(m),end=t+Math.max(d*spb()*0.97,0.1),g=ctx.createGain(),lp=ctx.createBiquadFilter(),f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter(),mix=ctx.createGain(),[F1,F2,dryL,fundL]=FMT[k];
  lp.type='lowpass';lp.frequency.value=2200;f1.type='bandpass';f1.frequency.value=Math.max(F1,f*1.5);f1.Q.value=2.5;f2.type='bandpass';f2.frequency.value=F2;f2.Q.value=3.5;
  const vb=ctx.createOscillator(),vg=ctx.createGain();vb.frequency.value=5;vg.gain.value=f*0.006;vb.connect(vg);
  [-5,5].forEach(dt=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;vg.connect(o.frequency);o.connect(lp);o.start(t);o.stop(end+0.2)});
  const fo=ctx.createOscillator(),fg=ctx.createGain();fo.type='sine';fo.frequency.value=f;vg.connect(fo.frequency);fg.gain.value=fundL;fo.connect(fg);fg.connect(mix);fo.start(t);fo.stop(end+0.2);
  const dry=ctx.createGain();dry.gain.value=dryL;lp.connect(f1);lp.connect(f2);lp.connect(dry);f1.connect(mix);f2.connect(mix);dry.connect(mix);mix.gain.value=1.3;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lvl,t+0.04);g.gain.setValueAtTime(lvl,Math.max(t+0.05,end-0.06));g.gain.linearRampToValueAtTime(0,end+0.04);
  mix.connect(g);g.connect(dest);vb.start(t);vb.stop(end+0.2)}
function instKeys(n){return INST[n]?[n]:(INST[n+'-male']?[n+'-male',n+'-female']:[])}
function instReady(n){const k=instKeys(n);return k.length&&k.every(x=>INST[x].buf)}
function loadInst(n){if(!INST[n]){const k=instKeys(n);return Promise.all(k.map(loadInst1))}return loadInst1(n)}
function loadInst1(n){const I=INST[n];if(!I)return Promise.resolve();if(I.load)return I.load;initA();
  I.load=Promise.all(I.notes.map(m=>fetch('go-tell-it/'+(I.dir||n)+'/'+m+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(ab=>new Promise((ok,ko)=>ctx.decodeAudioData(ab,ok,ko))).then(b=>[m,b])))
    .then(l=>{I.buf={};l.forEach(([m,b])=>I.buf[m]=b)}).catch(()=>{I.buf=null});return I.load}
function inst(t,d,m,dest,lvl,I){const tg=m+tr,m0=I.notes.reduce((p,c)=>Math.abs(c-tg)<Math.abs(p-tg)?c:p);
  const src=ctx.createBufferSource();src.buffer=I.buf[m0];src.playbackRate.value=Math.pow(2,(tg-m0-((I.cents&&I.cents[m0])||0)/100)/12);
  const g=ctx.createGain(),end=t+Math.max(d*spb()*0.96,0.1);const at=I.pad?0.07:0.025,rl=I.pad?0.09:0.06;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lvl,t+at);g.gain.setValueAtTime(lvl,end);g.gain.setTargetAtTime(0,end,rl);
  if(I.vib){const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=5.1+Math.random()*0.4;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+0.25);lg.gain.linearRampToValueAtTime(16,t+0.7);lfo.connect(lg);lg.connect(src.detune);lfo.start(t);lfo.stop(end+0.5)}
  src.connect(g);g.connect(dest);src.start(t);src.stop(end+0.5)}
function pure(t,d,m,dest,lvl){const f=hz(m),end=t+Math.max(d*spb()*0.96,0.1),o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;
  const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=5.1+Math.random()*0.4;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+0.25);lg.gain.linearRampToValueAtTime(14,t+0.7);lfo.connect(lg);lg.connect(o.detune);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lvl,t+0.06);g.gain.setValueAtTime(lvl,end);g.gain.setTargetAtTime(0,end,0.08);
  o.connect(g);g.connect(dest);o.start(t);lfo.start(t);o.stop(end+0.6);lfo.stop(end+0.6)}
function voice(t,d,m,k){if(VSND==='pur')return pure(t,d,m,BUS[k],k==='B'?0.75:0.55);const I=INST[VSND]||INST[VSND+'-'+(k==='S'||k==='A'?'female':'male')];if(VSND==='piano')pno(t,d,m,0.75,1,BUS[k]);else if(I&&I.buf)inst(t,d,m,BUS[k],I.pad?0.7:VSND==='choeur'?0.75:0.6,I);else vox(t,d,m,BUS[k],k==='B'?0.5:0.4,k)}
const b2t=b=>t0+(b-b0)*spb(),nowBeat=()=>b0+(ctx.currentTime-t0)/spb();
function findIdx(b){const i=EV.findIndex(e=>e[0]>=b-0.001);return i<0?EV.length:i}
function tick(){const ahead=ctx.currentTime+0.15;
  while(true){const lim=loop?loopB:Infinity;
    if(idx<EV.length&&EV[idx][0]<lim&&b2t(sw(EV[idx][0]))<ahead){const e=EV[idx];const s0=sw(e[0]),t=Math.max(b2t(s0),ctx.currentTime);const d=sw(loop?Math.min(e[0]+e[1],loopB):e[0]+e[1])-s0;if(e[3]===0){const bass=e[2]<52;pno(t,d,e[2],bass?0.9:0.6*e[4],bass?2:1,BUS.P)}else if(e[3]===1)mel(t,d,e[2]);else voice(t,d,e[2],VK[e[3]-2]);idx++;continue}
    if(loop&&b2t(loopB)<ahead){t0=b2t(loopB);b0=loopA;idx=findIdx(loopA);continue}
    break}
  beat=nowBeat();if(loop&&beat<loopA)beat+=loopB-loopA;ui();if(!loop&&beat>=END+1){stop();beat=0;idx=0;lastBar=-1;ui()}}
function seek(b){beat=Math.max(0,Math.min(END-0.01,b));idx=findIdx(beat);if(playing){t0=ctx.currentTime+0.05;b0=beat}lastBar=-1;ui()}
const ICP='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',ICS='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
let unlockEl=null;
function iosUnlock(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
  if(!unlockEl){const n=4410,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,44100,true);v.setUint32(28,88200,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    unlockEl=document.createElement('audio');unlockEl.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));unlockEl.loop=true;unlockEl.setAttribute('playsinline','');unlockEl.setAttribute('x-webkit-airplay','deny')}
  const pr=unlockEl.play();if(pr&&pr.catch)pr.catch(()=>{})}
async function start(){iosUnlock();initA();if(ctx.state!=='running')ctx.resume();if(SMP&&VOX&&instKeys(VSND).length&&!instReady(VSND)){$('gt-play').disabled=true;await loadInst(VSND);$('gt-play').disabled=false}if(!SMP){$('gt-play').innerHTML=ICS+'Chargement…';$('gt-play').disabled=true;await Promise.all([loadPiano(),VOX?loadInst(VSND):0]);$('gt-play').disabled=false}if(loop&&(beat<loopA||beat>=loopB))beat=loopA;t0=ctx.currentTime+0.08;b0=beat;idx=findIdx(beat);playing=true;timer=setInterval(tick,25);$('gt-play').innerHTML=ICS+'Pause'}
function stop(){if(playing&&ctx)beat=nowBeat();playing=false;clearInterval(timer);$('gt-play').innerHTML=ICP+'Jouer'}
window.GT_stop=()=>{if(playing)stop()};
const grid=$('gt-bars');
B.forEach((b,i)=>{const el=document.createElement('button');el.type='button';el.className='gtbar';el.dataset.i=i;el.innerHTML='<span class="n">'+(i+1)+'</span><span class="c"></span>';el.title=b[0]+' · mesure '+(i+1);el.onclick=()=>{if(loopPick!==null){setLoop(loopPick,i);return}seek(i*4)};grid.appendChild(el)});
const cells=[...grid.children];
let loopPick=null;
function setLoop(a,b){if(b<a)[a,b]=[b,a];loopA=a*4;loopB=(b+1)*4;loop=true;loopPick=null;$('gt-loop').setAttribute('aria-pressed','true');$('gt-loop-t').textContent='Boucle : mesures '+(a+1)+' à '+(b+1)+' (touche « Boucle » pour l’enlever)';markLoop();seek(loopA)}
function markLoop(){cells.forEach((c,i)=>{const on=loop&&i*4>=loopA&&i*4<loopB;c.classList.toggle('inloop',on);c.classList.toggle('pick',loopPick===i)})}
$('gt-loop').onclick=()=>{if(loop||loopPick!==null){loop=false;loopPick=null;$('gt-loop').setAttribute('aria-pressed','false');$('gt-loop-t').textContent='';markLoop();return}
  const cur=Math.min(59,Math.floor(beat/4));loopPick=cur;$('gt-loop').setAttribute('aria-pressed','true');$('gt-loop-t').textContent='Boucle : début à la mesure '+(cur+1)+'. Touche la dernière mesure de la boucle.';markLoop()};
function paintChords(){cells.forEach((c,i)=>{c.querySelector('.c').textContent=trc(B[i][1]).replace(' · ','/')})}
const LINES=[];{let key=null;SYL.forEach((x,i)=>{const k=Math.floor((x[0]-15)/8);if(k!==key){LINES.push([]);key=k}LINES[LINES.length-1].push(i)})}
const LINE_OF=[];LINES.forEach((l,li)=>l.forEach(i=>LINE_OF[i]=li));
let kLine=-2,kCur=-2;
function lineEl(li,el,next){el.textContent='';if(li<0||li>=LINES.length){el.innerHTML='&nbsp;';return}
  LINES[li].forEach(i=>{const sp=document.createElement('span');sp.className='sy';sp.dataset.i=i;sp.textContent=SYL[i][1];el.appendChild(sp);el.appendChild(document.createTextNode(SYL[i][2]?'-':' '))})}
function karaoke(){let cur=-1;for(let i=0;i<SYL.length;i++){if(sw(SYL[i][0])<=beat+0.03)cur=i;else break}
  let li=cur<0?-1:LINE_OF[cur];
  if(cur>=0&&cur+1<SYL.length&&LINE_OF[cur+1]!==li&&sw(SYL[cur+1][0])-beat<0.6)li=LINE_OF[cur+1];
  if(li!==kLine){kLine=li;lineEl(li,$('gt-ly'));lineEl(li<0?0:li+1,$('gt-ly2'));kCur=-2}
  if(cur!==kCur){kCur=cur;$('gt-ly').querySelectorAll('.sy').forEach(sp=>{const i=+sp.dataset.i;sp.classList.toggle('k-done',i<cur);sp.classList.toggle('k-cur',i===cur)})}}
function ui(){const bi=Math.min(59,Math.floor(Math.max(0,beat)/4));if(!dragging){const pc=(Math.min(beat,END)/END*100).toFixed(1)+'%';$('gt-pf').style.width=pc;$('gt-th').style.left=pc}karaoke();if(bi===lastBar)return;
  cells.forEach(c=>c.removeAttribute('aria-current'));lastBar=bi;scr.setAttribute('aria-valuenow',bi+1);cells[bi].setAttribute('aria-current','true');
  const b=B[bi];$('gt-sec').textContent=b[0];$('gt-bar').textContent='Mesure '+(bi+1)+' / 60';$('gt-ch').textContent=trc(b[1]);$('gt-nx').textContent=bi<59?'Ensuite : '+trc(B[bi+1][1]):''}
$('gt-play').onclick=()=>{playing?stop():start()};
$('gt-rst').onclick=()=>seek(loop?loopA:0);
let dragging=false;const scr=$('gt-prog');
function barAt(x){const r=scr.getBoundingClientRect();return Math.max(0,Math.min(59,Math.floor((x-r.left)/r.width*60)))}
function showAt(bi){const pc=(bi*4/END*100).toFixed(2)+'%';$('gt-pf').style.width=pc;$('gt-th').style.left=pc;const tip=$('gt-tip');tip.hidden=false;tip.style.left=pc;tip.textContent='Mesure '+(bi+1)+' · '+B[bi][0]}
scr.addEventListener('pointerdown',e=>{dragging=true;scr.classList.add('drag');scr.setPointerCapture(e.pointerId);showAt(barAt(e.clientX));e.preventDefault()});
scr.addEventListener('pointermove',e=>{if(dragging)showAt(barAt(e.clientX))});
const endDrag=e=>{if(!dragging)return;dragging=false;scr.classList.remove('drag');$('gt-tip').hidden=true;seek(barAt(e.clientX)*4)};
scr.addEventListener('pointerup',endDrag);scr.addEventListener('pointercancel',e=>{dragging=false;scr.classList.remove('drag');$('gt-tip').hidden=true;lastBar=-1;ui()});
scr.addEventListener('keydown',e=>{const bi=Math.min(59,Math.floor(beat/4));if(e.key==='ArrowRight'){e.preventDefault();seek(Math.min(59,bi+1)*4)}else if(e.key==='ArrowLeft'){e.preventDefault();seek(Math.max(0,bi-1)*4)}});
$('gt-sw').onchange=e=>{SWR=+e.target.value};
$('gt-sh').onchange=e=>{SHUF=e.target.checked;EV=buildEV();idx=findIdx(playing?nowBeat():beat)};
$('gt-vol').oninput=e=>{vol=+e.target.value/100;$('gt-volo').textContent=e.target.value+' %';if(master)master.gain.setTargetAtTime(vol,ctx.currentTime,0.02)};
$('gt-tp').oninput=e=>{if(playing){b0=nowBeat();t0=ctx.currentTime}bpm=+e.target.value;$('gt-tpo').textContent=bpm};
const trLbl=()=>{$('gt-tro').textContent=(tr>0?'+':tr<0?'−':'')+Math.abs(tr)+' · '+NN[(5+tr+12)%12]+' majeur'};
$('gt-tr').oninput=e=>{tr=+e.target.value;trLbl();paintChords();lastBar=-1;ui()};
document.addEventListener('keydown',e=>{if($('v-gt').hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();$('gt-play').click()}});
function renderMix(){const box=$('gt-mix');box.textContent='';
  ROWS.forEach(([k,label])=>{const row=document.createElement('div');row.className='gv-row'+(k==='S'?' gv-sep':'');
    const n=document.createElement('b');n.textContent=label;row.appendChild(n);
    if(VK.includes(k)&&!VOX){const m=document.createElement('span');m.className='gv-miss';m.textContent='charge le fichier des voix';row.appendChild(m);box.appendChild(row);return}
    const mk=(txt,key)=>{const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent=txt;b.setAttribute('aria-label',txt+' '+label);b.setAttribute('aria-pressed',MIX[k][key]?'true':'false');
      b.onclick=()=>{MIX[k][key]=!MIX[k][key];b.setAttribute('aria-pressed',MIX[k][key]?'true':'false');applyMix()};return b};
    row.appendChild(mk('Solo','solo'));row.appendChild(mk('Muet','mute'));
    const r=document.createElement('input');r.type='range';r.min=0;r.max=150;r.step=5;r.value=Math.round((MIX[k].vol==null?1:MIX[k].vol)*100);r.setAttribute('aria-label','Volume '+label);
    r.oninput=()=>{MIX[k].vol=r.value/100;applyMix()};row.appendChild(r);box.appendChild(row)});
  $('gv-forget').hidden=!VOX;$('gv-snd-row').hidden=!VOX;$('gv-share').hidden=!VOX}
function setVox(parts,msg){VOX=parts;if(parts){MIX.M.mute=true}EV=buildEV();idx=findIdx(playing?nowBeat():beat);renderMix();applyMix();const st=$('gv-status');st.textContent=msg;st.className='status ok'}
$('gv-pick').onclick=()=>$('gv-file').click();
$('gv-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const st=$('gv-status');
  try{const j=JSON.parse(await f.text());if(!j||j.format!=='tonality-go-tell-it-satb'||!validParts(j.parts))throw 0;
    try{localStorage.setItem('gt-satb',JSON.stringify({parts:j.parts}))}catch(_){}
    setVox(j.parts,'Voix SATB chargées et gardées dans ce navigateur.')}
  catch(_){st.textContent='Ce fichier n’est pas un fichier de voix pour cette pièce.';st.className='status'}};
$('gv-forget').onclick=()=>{try{localStorage.removeItem('gt-satb')}catch(_){};MIX.M.mute=false;setVox(null,'Voix retirées de ce navigateur.')};
$('gv-snd').onchange=async e=>{VSND=e.target.value;if(instKeys(VSND).length&&!instReady(VSND)){const st=$('gv-status');st.textContent='Chargement du son…';st.className='status';await loadInst(VSND);const ok=instReady(VSND);st.textContent=ok?'Son prêt.':'Ce son n’a pas pu être chargé.';st.className='status'+(ok?' ok':'')}};
const b64u={enc:u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  dec:t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}};
async function pipe(bytes,stream){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())}
function validParts(p){return p&&VK.every(k=>Array.isArray(p[k])&&p[k].length%3===0&&p[k].every(x=>typeof x==='number'&&isFinite(x)))}
async function fromLink(){const m=location.hash.match(/[#&]voix=([A-Za-z0-9_-]+)/);if(!m)return;
  try{const raw=await pipe(b64u.dec(m[1]),new DecompressionStream('deflate-raw'));const j=JSON.parse(new TextDecoder().decode(raw));if(!validParts(j.parts))throw 0;
    try{localStorage.setItem('gt-satb',JSON.stringify({parts:j.parts}))}catch(_){}
    setVox(j.parts,'Voix SATB chargées depuis le lien et gardées dans ce navigateur.')}
  catch(_){const st=$('gv-status');st.textContent='Le lien des voix est incomplet ou abîmé.';st.className='status'}
  try{history.replaceState(null,'','#go-tell-it')}catch(_){}}
$('gv-share').onclick=async()=>{if(!VOX)return;const st=$('gv-status');
  try{const z=await pipe(new TextEncoder().encode(JSON.stringify({parts:VOX})),new CompressionStream('deflate-raw'));
    const url=location.origin+location.pathname+'#go-tell-it&voix='+b64u.enc(z);
    await navigator.clipboard.writeText(url);st.textContent='Lien copié. Les élèves qui l’ouvrent ont les voix déjà chargées.';st.className='status ok'}
  catch(_){st.textContent='La copie n’a pas fonctionné dans ce navigateur.';st.className='status'}};
renderMix();if(VOX){$('gv-status').textContent='Voix SATB prêtes.';$('gv-status').className='status ok'}
fromLink().then(()=>{if(VOX)return;fetch('go-tell-it/voix.json').then(r=>r.ok?r.json():null).then(j=>{if(!VOX&&j&&validParts(j.parts))setVox(j.parts,'Voix SATB prêtes.')}).catch(()=>{})});
paintChords();trLbl();ui();
})();
