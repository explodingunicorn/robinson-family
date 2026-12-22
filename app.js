const $ = s => document.querySelector(s);
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const monogram = p => '<span aria-hidden="true" class="seal">'+p.name.split(' ').map(part=>part[0]).join('')+'</span>';
function card(id, large=false) {
  const p = family[id];
  return '<button class="person '+(large?'large':'')+'" data-id="'+id+'">'+monogram(p)+
    '<span class="info"><strong>'+p.name+'</strong><small>'+(large?p.born:p.role)+'</small>'+
    (large?'<span class="print-note">'+(p.maiden?'née '+p.maiden+' · ':'')+'Troy, NY</span>':'')+'</span></button>';
}
function branch(id) {
  const p = family[id];
  return '<div class="branch '+id+'"><h2><span>'+p.name.split(' ')[0]+'’s family</span></h2>'+
    '<div class="elders">'+p.parents.map(i=>card(i)).join('')+'</div>'+
    '<div class="join" aria-hidden="true"><i></i></div>'+card(id,true)+'</div>';
}
$('.branches').innerHTML=branch('thomas')+'<div class="bond">'+icon('heart')+'</div>'+branch('jewel');

function showProfile(id) {
  const p=family[id];
  const kin=p.child?[p.child]:[...p.parents,p.partner];
  const relation=p.child?family[p.child].name.split(' ')[0]+'’s '+p.role.toLowerCase():p.role;
  $('#profile').innerHTML=monogram(p)+'<h2 id="name" tabindex="-1">'+p.name+'</h2>'+
    '<div class="eyebrow">'+relation+'</div>'+
    (p.born?'<div class="vitals">'+p.born+' · Troy, New York</div>':'')+
    '<p>'+p.story+'</p><blockquote>'+p.question+'</blockquote><h3>Family connections</h3>'+
    kin.map(k=>'<button class="relative" data-id="'+k+'">'+family[k].name+'<small>'+
      (k===p.partner?'Spouse':k===p.child?(k==='thomas'?'Son':'Daughter'):family[k].role)+' <b>›</b></small></button>').join('')+
    '<div class="source">From family recollections</div>';
  if(!$('#detail').open) $('#detail').showModal();
  $('#detail').scrollTop=0;
  $('#name').focus({preventScroll:true});
}
document.addEventListener('click',e=>{
  const card=e.target.closest('[data-id]');
  if(card) showProfile(card.dataset.id);
});
function search() {
  const q=$('#search').value.trim().toLowerCase();
  const results=Object.keys(family).filter(id=>{
    const p=family[id];
    return (p.name+' '+(p.maiden||'')+' '+p.role).toLowerCase().includes(q);
  }).sort((a,b)=>family[a].name.localeCompare(family[b].name));
  $('.results').innerHTML=results.map(id=>{
    const p=family[id];
    return '<button data-id="'+id+'">'+monogram(p)+'<span><strong>'+p.name+'</strong><small>'+
      (p.child?family[p.child].name.split(' ')[0]+'’s '+p.role.toLowerCase():p.role+(p.maiden?' · née '+p.maiden:''))+'</small></span><b>›</b></button>';
  }).join('')||'<p role="status">No family members found. Try a different name.</p>';
}
$('#search').oninput=search;
function route(){
  const id=['#directory','#troy'].includes(location.hash)?location.hash:'#family';
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  document.querySelectorAll('main section').forEach(s=>s.hidden='#'+s.id!==id);
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash===id) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(id==='#directory') search();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
document.querySelectorAll('header a').forEach(a=>a.onclick=e=>{
  e.preventDefault();
  if(location.hash!==a.hash) history.pushState(null,'',a.hash);
  route();
});
window.addEventListener('popstate',route);
route();
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
});
$('.letter').onclick=()=>$('#letter').showModal();
$('#printTree').onclick=()=>window.print();
const frame=$('.mapframe'), zoom=$('.mapframe button');
$('#openMap').onclick=()=>{
  zoom.setAttribute('aria-pressed','false');
  $('#map').showModal();
  frame.scrollTo(0,0);
};
zoom.onclick=e=>{
  const rect=zoom.getBoundingClientRect();
  const x=e.detail?(e.clientX-rect.left)/rect.width:.5;
  const y=e.detail?(e.clientY-rect.top)/rect.height:.5;
  zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')==='false'));
  frame.scrollTo(zoom.offsetWidth*x-frame.clientWidth/2,zoom.offsetHeight*y-frame.clientHeight/2);
};
