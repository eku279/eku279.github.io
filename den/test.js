const fs=require('fs');const s=fs.readFileSync(__dirname+'/index.html','utf8');eval(s.slice(s.indexOf('/*PLAN*/'),s.indexOf('/*END*/')).replace(/const (hm|len)=/g,'var $1='));
let n=0,bad={},R=()=>Math.random();const pick=(a,p)=>a.filter(()=>R()<p);
const fail=(m,S,o,e)=>{bad[m]=(bad[m]||0)+1;if(bad[m]===1)console.log('FAIL',m,JSON.stringify(S),o.map(x=>x?1:0).join(''),JSON.stringify(e))};
for(let t=0;t<60000;t++){let off=[],c=R()<.5;while(off.length<48){const l=1+Math.floor(R()*14);for(let i=0;i<l;i++)off.push(c);c=!c}off.length=48;
const out=R()<.5?0:12+Math.floor(R()*20),S={home:pick(['pump','heat','lift','kids','med'],.5),todo:pick(['wash','boil','pc','bath','iron'],.7),stove:R()<.5?'el':'gas',wake:10+Math.floor(R()*11),bed:40+Math.floor(R()*9),out,back:out?Math.min(46,out+1+Math.floor(R()*20)):0};
const sun=[15,32],P=makePlan(S,off,sun);n++;const home=i=>i>=S.wake&&i<S.bed&&!(S.out<S.back&&i>=S.out&&i<S.back);const use=Array(48).fill(0);
for(const e of P.ev){if(!(e.t>=0&&e.t<48)||(e.e&&(e.e<=e.t||e.e>48)))fail('range '+e.k,S,off,e);
if(/undefined|NaN/.test(JSON.stringify(e)))fail('undef',S,off,e);
if(e.k!=='eve'&&!home(e.t))fail('not home '+e.k,S,off,e);
const hv=['wash','boil','iron'].includes(e.k)||(S.stove==='el'&&['br','lu','di'].includes(e.k)&&e.e);
if(hv)for(let i=e.t;i<e.e;i++){if(off[i])fail('heavy off '+e.k,S,off,e);if(i&&off[i-1])fail('heavy <30min '+e.k,S,off,e);if(!home(i))fail('heavy away '+e.k,S,off,e);if(use[i]++)fail('two heavy '+e.k,S,off,e)}
if(e.k==='wash'&&e.e<48&&off[e.e])fail('wash no gap',S,off,e);
if(e.k==='pc')for(let i=e.t;i<e.e;i++)if(off[i])fail('pc off',S,off,e);
if(e.k==='bath'&&S.home.includes('pump')&&(off[e.t]||e.t&&off[e.t-1]))fail('bath dry',S,off,e);
if(e.k==='iron'&&(e.t<16||e.e>44))fail('noise',S,off,e);
if(e.k==='bath'&&P.ev.some(f=>f!==e&&['br','lu','di','pc'].includes(f.k)&&f.t<=e.t&&e.t<(f.e||f.t+1)))fail('bath clash',S,off,e);
if(e.k==='prep'&&off[e.t])fail('prep off',S,off,e);
if(['day','dark'].includes(e.k))for(let i=e.t;i<e.e;i++)if(!off[i])fail('off text in on',S,off,e);
if(e.k==='day')for(let i=e.t;i<e.e;i++)if(!home(i)){fail('day spans away',S,off,e);break}}
for(const k of['wash','boil','iron','pc','bath'])if(S.todo.includes(k)&&P.ev.filter(e=>e.k===k).length+0===0&&!P.no.length)fail('lost '+k,S,off,null)}
console.log(n,'days',bad)
