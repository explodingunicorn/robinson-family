const $=s=>document.querySelector(s);
const all=Object.values(people), records=Object.values(sources);
const scans=records.filter(s=>s.image);
const generation=p=>p.n==='M'?2:p.child==='M'?3:Math.floor(Math.log2(p.n));
const levels=Math.max(...all.map(generation));
const label=p=>p.name+(p.maiden?' · née '+p.maiden:'');
const first=p=>p.name.split(' ')[0];
const initials=p=>first(p)[0]+p.name.split(' ').at(-1)[0];
const role=p=>p.possible?'Possible father':p.likely?(p.n==='MM'||p.n%2?'Likely mother':'Likely father'):({2:'Dad',3:'Mom',4:'Father',5:'Mother',6:'Biological father',7:'Mother',M:'Dad'})[p.n]||(p.n%2?'Mother':'Father');
const relation=p=>people[p.child]?first(people[p.child])+'’s '+role(p).toLowerCase():role(p);
const trail=p=>people[p.child]?[...trail(people[p.child]),p]:[p];
const count=p=>p.parents.reduce((sum,k)=>sum+1+count(people[k]),0);
const ext=s=>s.url?'<a class="external" href="'+s.url+'" target="_blank" rel="noopener">Open '+(s.type==='Census'?'full census sheet':'source')+' ↗</a>':'';
const norwegian=[24,25,26,27,48,49,50,51,52,53,54,55];
const note=p=>p.possible?'Possible father · Directory evidence':p.likely?'Likely parent · Census evidence':p.n===18?'Census evidence':norwegian.includes(p.n)?'Norwegian records':p.n==='M'?'Family & records':p.n>=166?'Published genealogy':generation(p)>=4?'Compiled records':p.n===3?'Family account':'Family & records';
const summary=all.length+' people · '+levels+' generations · '+scans.length+' scanned pages';
$('#stats').textContent=summary;

const paths=[
 ['All branches',[]],['Hyde & Durfee',[2,5,10,20,41,83,167,334,668,1336,2672,5344]],
 ['Roberson',[2,5,10,21,42,84]],['Davenport',[2,5,11,22]],['Slick',[3,7,14,15]],['Gundersen',[3,6,12,24,25,48,49,50,51]],['Olsen',[3,6,13,26,27,52,53,54,55]],['Robinson & McMeel',[2,4,8,9,16,17,18,19]],['Gilbert',[3,'M','MF','MM']]
];
let selected=0;
function node(p,depth,path){
 const root=depth===0;
 const open=path.length?path.includes(p.n):depth<2;
 const more=count(p);
 const end=p.laterName?'Later '+p.laterName:p.dates;
 return '<li><div class="node '+(root?'root':'')+'">'+
 '<button class="identity" data-id="'+p.n+'">'+
 (root?'<span class="seal" aria-hidden="true">'+initials(p)+'</span>':'')+
 '<span><strong>'+p.name+'</strong><small>'+(p.maiden?'née '+p.maiden+' · ':'')+(root?p.dates:role(p)+(end?' · '+end:''))+'</small></span></button>'+
 (more?'<button class="fold" aria-expanded="'+open+'" aria-label="Ancestors of '+p.name+'"><span>'+more+' ancestor'+(more===1?'':'s')+'</span><b aria-hidden="true">⌄</b></button>':'<button class="view" data-id="'+p.n+'" aria-label="View '+p.name+'">›</button>')+
 '</div>'+(more?'<ul '+(open?'':'hidden')+'>'+p.parents.filter(k=>!path.length||path.includes(k)).map(k=>node(people[k],depth+1,path)).join('')+'</ul>':'')+'</li>';
}
function forest(index){
 selected=index;
 const path=paths[index][1];
 $('#routes').innerHTML=paths.map(([title],i)=>'<button data-path="'+i+'" aria-pressed="'+(index===i)+'">'+title+'</button>').join('');
 $('#forest').classList.toggle('line',!!index);
 $('#forest').innerHTML=(index?[path[0]]:[2,3]).map(k=>'<div class="trunk"><ul>'+node(people[k],0,path)+'</ul></div>').join('');
 $('#expand').hidden=!!index;
 syncExpand();
}
function syncExpand(){
 $('#expand').textContent=$('#forest .fold[aria-expanded=false]')?'Expand all':'Collapse all';
}
function fold(button,open){
 button.setAttribute('aria-expanded',open);
 button.parentElement.nextElementSibling.hidden=!open;
}
$('#expand').onclick=()=>{
 const open=$('#expand').textContent==='Expand all';
 document.querySelectorAll('.fold').forEach(b=>fold(b,open||b.closest('.root')!==null));
 syncExpand();
};
forest(0);
const recordType=s=>(s.lead?'Research lead · ':'')+s.type;
function recordCard(s,title=s.title,caption=s.credit){
 return '<button class="record" data-doc="'+s.key+'">'+(s.image?'<img loading="lazy" alt="" src="records/'+s.image+'.jpg">':'')+
 '<span class="text"><span class="kicker">'+recordType(s)+'</span><strong>'+title+'</strong><small>'+caption+'</small></span></button>';
}
$('.features').innerHTML='<div class="tools"><h2>Stories in the records</h2><a href="#records">All records →</a></div><div class="collection">'+
 recordCard(sources.slick2,'The girl on the next page','How four familiar names helped identify Judy in Troy in 1950.')+
 recordCard(sources.judith63,'Three weddings in Troy','Two sisters married four weeks apart. Jim and Brenda married that October.')+
 recordCard(sources.hem,'A ticket for two','Hanna and Astrid leave Brevik to join Isak in New York.')+'</div>';
function library(){
 const choice=$('#filter').value;
 $('#records .method').hidden=choice==='leads';
 $('#leadIntro').hidden=choice!=='leads';
 const visible=records.filter(s=>choice==='all'||choice===s.type||(choice==='leads'&&s.lead)||(choice==='scan'&&s.image)||(choice==='norwegian'&&['Norwegian index','Parish register','Emigration'].includes(s.type))||(choice==='other'&&['Obituary','Biography','Birth index','Burial index','Death index','County index'].includes(s.type)));
 $('#library').innerHTML=visible.sort((a,b)=>Number(!!b.image)-Number(!!a.image)).map(s=>recordCard(s)).join('');
}
const chapters=[
 ['1710','A will in Portsmouth','will','A will printed two centuries later helps distinguish the first two men named Thomas Durfee.'],
 ['1814','From Newport to Easton','wagon','Rebecca and Jordan married in Newport. Their family later traveled by wagon to Washington County, New York.'],
 ['1910','A name in the birth index','birth','Mabel’s entry gives a day in March and the same birthplace as Thomas and Jewel.'],
 ['1912','The crossing','hem','Hanna and eight-year-old Astrid left for New York aboard Hellig Olav.'],
 ['1920','Alice at five','mc20','The census lists a little girl in Troy whose father and both paternal grandparents were born in Scotland.'],
 ['1930','From Henry to Harry','robinson30','A father and son on Ninth Street shared a name. Two city directories show how both came to be listed as Harry.'],
 ['1947','Upstairs on Eighth Street','slick47','Two entries in the Troy directory link Maxwell and Dorothy to the building where Judy grew up.'],
 ['1947','A brick worker on Hill Street','gilbert47','A line in the city directory helps us find six-year-old Martin on the next census page.'],
 ['1950','One flight of stairs','jim50','Jim was six when the census taker visited. The neighbors downstairs shared his mother’s maiden name.'],
 ['1950','Two girls in Troy','slick2','Brenda and Judith were both four. The last line of one household sits on the next sheet.'],
 ['1954','Dorothy becomes a Bloomfield','dorothy54','A wedding indexed under “Dorthy” leads back to the surname downstairs on Eighth Street.'],
 ['1960','Rolf takes flight','county','Rolf earned his pilot’s license and went on to help develop the airport in Poestenkill.'],
 ['1963','Three Troy weddings','judith63','Judy and Marty married in February, Judy’s sister in March and Jim and Brenda in October.'],
 ['1966','Three records, one address','aliceRest','Sixteen years after the census, Alice’s cemetery entry still gives the same Tenth Street address as John’s and Margaret’s.'],
 ['2012–24','The brothers from Troy','jimob','The family remembered Jack. His obituary and Jim’s both name Harry Robinson and Alyce McMeel as their parents.']
];
$('#timeline').innerHTML='<h2>Through the years</h2><div class="epochs">'+chapters.map(([year,title,key,body])=>
 '<button data-doc="'+key+'"><span>'+year+'</span><strong>'+title+'</strong><small>'+body+'</small></button>').join('')+'</div>';
$('#filter').onchange=()=>{
 history.replaceState(null,'',({norwegian:'#norway',leads:'#leads'})[$('#filter').value]||'#records');
 library();
};
function search(){
 const q=$('#search').value.trim().toLowerCase();
 const siblingMatches=q.length>=3?people[7].siblings.flatMap(group=>group.names).filter(n=>n.toLowerCase().replace('…','').includes(q)||n.startsWith('Angeli')&&'angeli hansen'.includes(q)):[];
 const results=all.filter(p=>[p.name,p.laterName,...(p.aliases||[]),p.maiden,p.place,p.dates,p.n===7?'Judith A. Slick Judith Slick':p.n==='M'?'Martin Gilbert Martin J. Gilbert Martin J Gilbert':p.n===4?'Jim James J. Robinson Sr.':p.n===9?'Alyce McMeel Alyce Mc Meel Alice R. Robinson Alice Robinson Alice McMeel':p.n===17?'Mary M. Dorgan Mary Dorgan':p.n===16?'Harry Robinson Sr. Henry Robinson Harry J. Robinson Sr.':p.n===19?'Margaret A. McMeel Margaret Hoffman':p.n===18?'John J. McMeel':p.n===6?'Gunderson':p.n===10?'Franklyn':''].join(' ').toLowerCase().includes(q));
 $('.results').innerHTML=(siblingMatches.length?'<button data-id="7"><span class="seal" aria-hidden="true">JS</span><span><strong>Judy’s siblings</strong><small>'+siblingMatches.join(' · ')+'</small></span><b>›</b></button>':'')+results.sort((a,b)=>a.name.localeCompare(b.name)).map(p=>
 '<button data-id="'+p.n+'"><span class="seal" aria-hidden="true">'+initials(p)+'</span><span><strong>'+p.name+'</strong><small>'+(p.maiden?'née '+p.maiden+' · ':'')+(p.laterName?'Later '+p.laterName:p.possible||p.likely?relation(p):p.dates||relation(p))+'</small></span><b>›</b></button>').join('')||'<p role="status">No matches. Try another name or town.</p>';
}
$('#search').oninput=search;
const relative=(p,how)=>'<button class="relative" data-id="'+p.n+'"><span>'+p.name+'</span><small>'+how+' <b>›</b></small></button>';
const cite=s=>'<button class="cite" data-doc="'+s.key+'">'+(s.image?'<img src="records/'+s.image+'.jpg" alt="">':'')+'<span>'+s.title+'<small>'+s.credit+'</small></span><b>›</b></button>';
function profile(p){
 const line=trail(p);
 const lead=p.lead?'<aside class="research"><h3>Research lead</h3><strong>'+p.lead.title+'</strong><p>'+p.lead.text+'</p>'+p.lead.refs.map(k=>cite(sources[k])).join('')+'</aside>':'';
 const kin=p.parents.map(k=>relative(people[k],role(people[k]))).join('')+
 (people[p.child]?relative(people[p.child],'Child'):relative(people[5-p.n],'Spouse'));
 return '<div class="eyebrow">Generation '+generation(p)+' · '+note(p)+'</div>'+
 '<h2 id="name" tabindex="-1">'+p.name+'</h2>'+
 '<div class="vitals">'+[p.laterName?'Later '+p.laterName:'',p.maiden?'née '+p.maiden:'',p.dates,p.place].filter(Boolean).join(' · ')+'</div>'+
 (line.length>1?'<div class="chain">'+line.map(q=>'<button data-id="'+q.n+'">'+first(q)+'</button>').join(' › ')+'</div>':'')+
 '<p>'+p.story+'</p>'+
 (p.siblings?'<section class="siblings"><h3>Judy’s eleven known siblings</h3>'+p.siblings.map(g=>'<strong>'+g.title+'</strong><p>'+g.text+'</p>').join('')+'</section>':'')+
 '<h3>Family connections</h3>'+kin+
 lead+'<h3>Supporting records</h3>'+p.refs.filter(k=>!sources[k].lead).map(k=>cite(sources[k])).join('');
}
const dorothyLinks={
 dorothy54:['wishartName'],patrick54:['wishartName'],wishartName:['dorothy54','eighth47','wishart19'],
 wishart19:['wishartName','slick1'],eighth47:['wishartName']
};
const leadLinks={
 wishart17:['wishartCounty','maude24'],horton17:['wishartCounty','maude24'],
 wishartCounty:['wishart17','horton17'],maude24:['horton17','maude50'],
 maude50:['slick1','wishart17','maude84'],maude84:['maude50'],maxwell90:['slick47'],
 angeliHansen:['slick1','judith63'],thomasHansen:['martin63'],judith63:['angeliHansen'],
 slick1:['maude50','angeliHansen'],slick47:['maxwell90']
};
function documentPage(s){
 const related=leadLinks[s.key];
 const heading=s.lead||dorothyLinks[s.key]||['slick47','slick1','slick2'].includes(s.key)?'Related profiles':'In this record';
 return '<div class="eyebrow">'+recordType(s)+'</div><h2 id="name" tabindex="-1">'+s.title+'</h2><div class="vitals">'+s.credit+'</div>'+
 (s.image?'<div class="scan"><button aria-pressed="false" aria-label="Zoom document"><img src="records/'+s.image+'.jpg" alt="'+s.title+'"></button></div><small>Select the scan to zoom. Scroll to read the enlarged image.'+(s.type==='Marriage index'&&!s.lead?' The heading and entry are shown together. Open the source for the complete page.':'')+'</small>':'')+
 (s.key==='jim50'?'<h3>Line 13 · Where were Alice’s parents born?</h3><div class="scan"><button aria-pressed="false" aria-label="Zoom Alice’s answers"><img src="records/alice-answer.jpg" alt="Father, Scotland. Mother, U.S."></button></div>':'')+
 '<p>'+s.note+'</p>'+ext(s)+(s.index?' <a class="external" href="'+s.index+'" target="_blank" rel="noopener">Read index ↗</a>':'')+(s.pair?'<h3>'+(s.type==='Obituary'?'His brother’s obituary':'Matching page')+'</h3>'+cite(sources[s.pair]):'')+(['aliceRest','johnRest','margaretRest'].includes(s.key)?'<h3>At the same address</h3>'+['aliceRest','johnRest','margaretRest','jim50'].filter(k=>k!==s.key).map(k=>cite(sources[k])).join(''):'')+(['robinson30','robinson32','robinson47'].includes(s.key)?'<h3>Follow the addresses</h3>'+['robinson30','robinson32','robinson47','jim50'].filter(k=>k!==s.key).map(k=>cite(sources[k])).join(''):'')+(['slick47','eighth47'].includes(s.key)?'<h3>At number 456 in 1950</h3>'+cite(sources.slick1):s.key==='slick1'?'<h3>Three years earlier</h3>'+cite(sources.slick47):'')+(dorothyLinks[s.key]?'<h3>Following Dorothy’s names</h3>'+dorothyLinks[s.key].map(key=>cite(sources[key])).join(''):'')+(s.key==='jim50'?cite(sources.mc20):s.key==='mc20'?cite(sources.jim50):'')+(s.key.endsWith('63')&&s.type==='Marriage index'?'<h3>Another 1963 wedding</h3>'+cite(sources[['judith63','martin63'].includes(s.key)?'james63':'judith63']):'')+(related?'<h3>Compare the records</h3>'+related.map(k=>cite(sources[k])).join(''):'')+'<h3>'+heading+'</h3>'+all.filter(p=>p.refs.includes(s.key)).map(p=>relative(p,p.possible?relation(p):p.dates||role(p))).join('');
}
const modal=$('#detail'),historyStack=[];
function inspect(item,back=false){
 if(!modal.open)historyStack.length=0;
 if(!back&&historyStack.at(-1)!==item)historyStack.push(item);
 modal.classList.toggle('wide',!!item.image);
 $('#profile').innerHTML=(historyStack.length>1?'<button class="back">← Back</button>':'')+(item.key?documentPage(item):profile(item));
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('#name').focus({preventScroll:true});
}
function magnify(btn,e){
 const r=btn.getBoundingClientRect(), frame=btn.parentElement;
 const x=e.detail?(e.clientX-r.left)/r.width:.5,y=e.detail?(e.clientY-r.top)/r.height:.5;
 btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));
 frame.scrollTo(btn.offsetWidth*x-frame.clientWidth/2,btn.offsetHeight*y-frame.clientHeight/2);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.id)inspect(people[b.dataset.id]);
 else if(b.dataset.doc)inspect(sources[b.dataset.doc]);
 else if(b.dataset.path){
  if(location.hash==='#robinson')history.replaceState(null,'','#family');
  forest(+b.dataset.path);
 }
 else if(b.matches('.back')){historyStack.pop();inspect(historyStack.at(-1),true)}
 else if(b.matches('.fold')){fold(b,b.getAttribute('aria-expanded')!=='true');syncExpand()}
 else if(b.matches('.scan button'))magnify(b,e);
});
function route(){
 const id=['#norway','#leads'].includes(location.hash)?'#records':['#directory','#records','#troy'].includes(location.hash)?location.hash:'#family';
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 document.querySelectorAll('main section').forEach(s=>s.hidden='#'+s.id!==id);
 document.querySelectorAll('nav a').forEach(a=>{
   if(a.hash===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 if(id==='#directory')search();
 if(id==='#records'){
  $('#filter').value=({'#norway':'norwegian','#leads':'leads'})[location.hash]||'all';
  library();
 }
 if(location.hash==='#robinson')forest(paths.findIndex(([,ids])=>ids.includes(8)));
 if(location.hash==='#ninth')inspect(sources.robinson30);
 if(location.hash==='#stmarys')inspect(sources.aliceRest);
 if(location.hash==='#scotland')inspect(sources.mc20);
 if(location.hash==='#tenth')inspect(sources.jim50);
 if(location.hash==='#marty'){forest(paths.findIndex(([,ids])=>ids.includes('M')));inspect(people.M)}
 if(location.hash==='#jim')inspect(people[4]);
 if(location.hash==='#slick'){forest(paths.findIndex(([,ids])=>ids.includes(14)));inspect(people[14])}
 if(location.hash==='#dorothy'){forest(paths.findIndex(([,ids])=>ids.includes(15)));inspect(people[15])}
 if(location.hash==='#siblings'){forest(paths.findIndex(([,ids])=>ids.includes(7)));inspect(people[7])}
 if(location.hash==='#judy')inspect(sources.judith63);
 if(location.hash==='#wedding')inspect(sources.james63);
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
document.querySelectorAll('header a,.features a').forEach(a=>a.onclick=e=>{
 e.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 route();
});
window.addEventListener('popstate',route);
route();
document.querySelectorAll('dialog').forEach(d=>{
 d.addEventListener('close',()=>{
   if(['#ninth','#stmarys','#scotland','#tenth','#marty','#jim','#slick','#dorothy','#wedding','#judy','#siblings'].includes(location.hash)&&!d.open)history.replaceState(null,'','#family');
  });
  d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 });
});
$('.letter').onclick=()=>$('#letter').showModal();
$('#printTree').onclick=()=>window.print();
$('#openMap').onclick=()=>{
 $('.mapframe button').setAttribute('aria-pressed','false');
 $('#map').showModal();
 $('.mapframe').scrollTo(0,0);
};
$('.mapframe button').onclick=e=>magnify(e.currentTarget,e);
const order=all.filter(p=>p.child!=='M'&&!norwegian.includes(p.n)&&![14,16,17,18,19].includes(p.n)).sort((a,b)=>generation(a)-generation(b)).map(p=>p.n);
function printGroup(ids,title){
 return '<article><h2>'+title+'</h2>'+ids.map(n=>{
  const p=people[n];
  return '<div class="printrow"><strong>'+label(p)+'</strong><span>'+p.dates+'</span><span>'+p.place+'</span><span>'+ (people[p.child]?role(p)+' of '+people[p.child].name:role(p))+'</span></div>';
 }).join('')+'</article>';
}
$('#paper').innerHTML=printGroup(order.slice(0,14),'The families of Thomas & Jewel')+
 '<div class="printscans"><figure><img src="records/hyde.jpg" alt=""><figcaption>Brenda on line 22, below Herbert. Troy, 1950, district 72-6, sheet 13.</figcaption></figure><figure><img src="records/slick1.jpg" alt=""><img src="records/slick2.jpg" alt=""><figcaption>Dorothy and Judith in Troy, 1950, district 72-64, sheets 4–5.</figcaption></figure></div>'+
 '<article class="printpage weddings"><h2>Judy’s home on Eighth Street</h2><p>Judy was four when the census taker visited her family in Troy. The 1947 city directory tells us who lived in her building three years earlier.</p>'+
 printGroup([14,15],'The Slick family')+
 '<h3>Two ways to find the same home</h3><figure><img src="records/slick47.jpg" style="width:68%" alt=""><figcaption>Page 305 · The alphabetical listing pairs Maxwell with Dorothy at 456 Eighth Street.</figcaption></figure>'+
 '<figure><img src="records/eighth47.jpg" style="width:39%" alt=""><figcaption>Page 463 · The street listing puts Maxwell Slick and Charles Wishart in the same building.</figcaption></figure>'+
 '<h3>Upstairs in 1950</h3><figure><img src="records/slick1.jpg" alt=""><figcaption>District 72-64, sheet 4, line 27 · Dorothy was separated. The full page lists Charles Wishart downstairs.</figcaption></figure>'+
 '<figure><img src="records/slick2.jpg" alt=""><figcaption>Sheet 5, lines 1–4 · Judith is the last child. Maxwell on line 3 is her five-year-old brother.</figcaption></figure>'+
 '<p>The address connects Dorothy to the adult Maxwell Slick. He is a possible father for Judy. Neither the directory nor the census names her father.</p></article>'+
 '<article class="printpage weddings"><h2>Judy’s eleven known siblings</h2><p>'+people[7].story+'</p>'+
 '<h3>'+people[7].siblings[0].title+'</h3><p>'+people[7].siblings[0].text+'</p>'+
 '<h3>March 16, 1963 · Four weeks after Judy’s wedding</h3><figure><img src="records/angeliHansen.jpg" alt=""><figcaption>Angeli… D. Slick · page 2260 · certificate 7797. The index shortens her first name.</figcaption></figure>'+
 '<figure><img src="records/thomasHansen.jpg" alt=""><figcaption>Thomas R. Hansen · page 1100 · certificate 7797. Neither entry names parents.</figcaption></figure>'+
 '<h3>'+people[7].siblings[1].title+'</h3><p>'+people[7].siblings[1].text+'</p><p>Source · John J. Sanvidge Funeral Home, Patrick F. Bloomfield, 2019. Family recollections, December 2026.</p></article>'+
 '<article class="printpage weddings"><h2>Dorothy Slick, later Dorothy Bloomfield</h2><p>The family remembers Judy’s mother as Dorothy Bloomfield. Her name in the 1950 census was Dorothy Slick. A pair of New York marriage index entries connects those two names.</p>'+
 '<h3>March 7, 1954</h3><figure><img src="records/dorothy54.jpg" alt=""><figcaption>Brides, no. 671 · Find SLICK, DORTHY. The letters BLOO begin the groom’s surname.</figcaption></figure>'+
 '<figure><img src="records/patrick54.jpg" alt=""><figcaption>Grooms, no. 73 · BLOOMFIELD, PATRIC. Both lines give Troy and certificate 7170.</figcaption></figure>'+
 '<h3>The name downstairs</h3><p>A 2019 obituary published by John J. Sanvidge Funeral Home names the couple as “Patrick Francis and Dorothy Grace Wishart Bloomfield.” Wishart is Dorothy’s likely maiden name.</p>'+
 '<p>Look back at the building on Eighth Street. Charles Wishart lived downstairs from Dorothy and her children. The census gives no relationship between the two households.</p>'+
 '<h3>A possible birth in Syracuse</h3><figure><img style="width:66%" src="records/wishart19.jpg" alt=""><figcaption>New York birth index, 1919, p. 1649 · Read the second entry under Wishart.</figcaption></figure>'+
 '<p>A Dorothy Wishart born on December 29, 1919 would have been 30 in April 1950, just as Judy’s mother was. This index gives no parents. We still need a record tying this child to the woman on Eighth Street.</p></article>'+
 '<article class="printpage weddings"><h2>Research leads on Eighth Street</h2><p>'+people[15].lead.text+'</p>'+
 '<figure><img src="records/maude50.jpg" alt=""><figcaption>Troy, 1950 · District 72-64, lines 24–25. Charles and Maude lived on the first floor.</figcaption></figure>'+
 '<h3>Two dates for the same couple</h3><div class="indexPair"><figure><img src="records/wishart17.jpg" alt=""><figcaption>Samuel B. Wishart · Image 1724</figcaption></figure><figure><img src="records/horton17.jpg" alt=""><figcaption>Maude G. Horton · Image 727, two excerpts</figcaption></figure></div>'+
 '<p>Both state marriage entries give January 11, 1917 and number 5032. The county transcription pairs Samuel and Maud on March 8, 1917. The original license and certificate could explain the discrepancy.</p>'+
 '<h3>Following Maude’s name</h3><figure><img style="width:65%" src="records/maude24.jpg" alt=""><figcaption>Troy directory, 1924 · Page 337. The ditto mark repeats the surname Wishart.</figcaption></figure>'+
 '<p>A Maude G. Wishart lived at 274 Earl Street. A later death record names Maude Wishart, 88, who died in Troy on October 3, 1984. Her age fits the woman downstairs, but we cannot yet connect all three entries.</p>'+
 '<h3>A second city for Maxwell?</h3><p>Maxwell K. Slick died in Syracuse on November 28, 1990, aged 76. The 1947 directory gives no age or middle initial for the man in Troy. His identity and his relationship to Judy are separate questions.</p>'+
 '<p>New York State Death Index · Maude, file 074457 · Maxwell, file 086368</p></article>'+
 '<article class="printpage weddings"><h2>Marty and the family on Hill Street</h2><p>Jewel knows Marty as her dad. Her parents’ wedding appears in the Troy marriage index under Martin Gilbert and Judith A. Slick. A little boy on Hill Street is our best match for Marty thirteen years earlier.</p>'+
 printGroup(['MF','MM'],'Marty’s likely parents')+
 '<h3>One line in the 1947 directory</h3><figure><img style="width:63%" src="records/gilbert47.jpg" alt=""><figcaption>Under Gilbert on page 143, Oscar’s line names Emma and gives his trade and their address.</figcaption></figure>'+
 '<h3>Turn the census page</h3><figure><img src="records/oscar50.jpg" alt=""><figcaption>Troy, 1950 · District 72-68, sheet 3, line 30. Oscar is the head of the household at 123 Hill.</figcaption></figure>'+
 '<figure><img src="records/martin50.jpg" alt=""><figcaption>Sheet 4, lines 1–2. Emma is listed as wife and Martin J., six, as son. The household numbers differ, but the address and the directory connect the pages.</figcaption></figure>'+
 '<h3>A likely match at St. Mary’s</h3><p>PeopleLegacy lists Martin J. Gilbert, September 18, 1943 to January 23, 1991, in Saint Joseph’s Shrine, Plot I. The age fits the boy on Hill Street. A record naming both Judy and his parents could tie the records together.</p></article>'+
 '<article class="printpage weddings"><h2>Two Harrys in Troy</h2><p>Jim’s father was Harry J. Robinson. His likely parents turn up in three records that connect Ninth Street to the family’s home on Tenth.</p>'+
 printGroup([16,17],'The couple on Ninth Street')+
 '<h3>1930 · Father and son</h3><figure><img src="records/robinson30.jpg" alt=""><figcaption>District 42-86, sheet 18B. Line 79 gives Henry J. Robinson, 37. Mary M. is his wife. Below her is a son, Henry J., 17. Twenty years later Jim’s father was 37.</figcaption></figure>'+
 '<h3>1932 · One address</h3><figure><img src="records/robinson32.jpg" alt=""><figcaption>Troy directory, page 304. Two entries at 381 Ninth Street, shown together. The younger man appears as Harry. Henry lives with Mary and works as a railroad foreman.</figcaption></figure>'+
 '<h3>1947 · Two addresses</h3><figure><img src="records/robinson47.jpg" alt=""><figcaption>Troy directory, page 283. Both men now appear as Harry J. The foreman lives with Mary at 5 West Sunnyside. The mechanic lives with Alice at 234 Tenth Street.</figcaption></figure>'+
 '<p>Mary reported marrying at fifteen. Her age fits the 1912 Troy marriage of Mary M. Dorgan and Harry Robinson in the county index. The state index calls the groom Henry R. A certificate naming the younger man’s parents could settle these questions.</p></article>'+
 '<article class="printpage weddings"><h2>One flight of stairs on Tenth Street</h2><p>In 1950, Jim was six and Jack was twelve. They lived one floor above John and Margaret McMeel. A census taken thirty years earlier tells us how the two households were connected.</p>'+
 printGroup([18,19],'Alyce’s childhood household')+
 '<h3>Two households, one building</h3><figure><img src="records/jim50.jpg" alt=""><figcaption>Troy, 1950 · District 72-42, sheet 6. The McMeels start on line 8 and the Robinsons on line 12.</figcaption></figure>'+
 '<figure><img src="records/alice-answer.jpg" alt=""><figcaption>The circle beside Alice’s line 13 leads to these answers. Her father was born in Scotland and her mother in the United States.</figcaption></figure>'+
 '<figure><img src="records/mc20.jpg" alt=""><figcaption>Troy, 1920 · District 65, sheet 7B. On line 87 Alice is listed as John’s daughter. Margaret is his wife and Alice’s likely mother.</figcaption></figure>'+
 '<figure><img src="records/mc30.jpg" alt=""><figcaption>Troy, 1930 · District 42-79, sheet 11A. Line 38 gives Scotland for John and both parents. His arrival year appears to be 1889 here and 1890 in 1920.</figcaption></figure>'+
 '<p>The state index points to a Troy wedding on October 16, 1908 for John J. McMeel and Margaret Hoffman. Conflicting entries in the county transcription leave her birth surname uncertain.</p></article>'+
 '<article class="printpage weddings"><h2>Two weddings in Troy</h2><p>The weddings of Thomas’s and Jewel’s parents appear on four pages of the 1963 state marriage index. Find Troy in each strip, then follow the line to the right. The four letters are the start of the other person’s surname. The final number is the one both spouses share. These extracts pair each entry with its page heading.</p>'+
 '<h3>February 16, 1963 · Judy and Marty</h3><figure><img src="records/judith63.jpg" alt=""><figcaption>Judith A. Slick · page 2261 · GILB · certificate 4730</figcaption></figure><figure><img src="records/martin63.jpg" alt=""><figcaption>Martin Gilbert · page 884 · SLIC · certificate 4730</figcaption></figure>'+
 '<h3>October 28, 1963 · Jim and Brenda</h3><figure><img src="records/james63.jpg" alt=""><figcaption>James J. Robinson · page 1991 · HYDE · certificate 58215</figcaption></figure><figure><img src="records/brenda63.jpg" alt=""><figcaption>Brenda M. Hyde · page 1036 · ROBI · certificate 58215</figcaption></figure>'+
 '<p>New York State Marriage Index, 1963 · Scans courtesy of Reclaim The Records via Internet Archive.</p></article>'+
 '<div class="printpage">'+printGroup(norwegian.slice(0,4),'The families of Isak and Hanna')+
 printGroup(norwegian.slice(4),'Their grandparents in Norway')+
 '<div class="voyage"><h2>Two crossings, three years apart</h2><figure><img src="records/iem.jpg" alt=""><figcaption>March 12, 1909 · The second line records Isak, a married baker bound for New York. His November 10 birthday matches the Porsgrunn register.</figcaption></figure><figure><img src="records/hem.jpg" alt=""><figcaption>May 17, 1912 · Hanna and Astrid are together on lines 8 and 9. At the far right, “til manden” means “to join her husband.” The next year Rolf was born in the Bronx.</figcaption></figure><p>National Archives of Norway · Oslo police emigration registers 27, page 47, and 30, page 81.</p></div></div>'+
 '<div class="printpage">'+printGroup(order.slice(14,26),'Hyde, Davenport, Brewer & Roberson')+
 printGroup(order.slice(26),'The Rhode Island line')+'<p>Older links follow compiled sources, including William F. Reed’s Durfee genealogy. Explore the scans and evidence at explodingunicorn.github.io/robinson-family/</p></div>';
