'use strict';
document.documentElement.classList.add('js');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); reveal.unobserve(entry.target); }
  }), { threshold: 0.08 });
  revealElements.forEach(el => reveal.observe(el));
} else { revealElements.forEach(el => el.classList.add('visible')); }

const toggle = document.querySelector('.menu-toggle'), nav = document.getElementById('navlinks');
function closeMenu() {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Open navigation');
}
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click',closeMenu));
document.addEventListener('keydown',e => { if(e.key==='Escape') closeMenu(); });
window.addEventListener('resize',() => { if(window.innerWidth>620) closeMenu(); });
const navLinks = [...nav.querySelectorAll('a')];
if('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('active', active);
          if(active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
        });
      }
    }
  }, {rootMargin:'-25% 0px -55% 0px'});
  document.querySelectorAll('main section[id]').forEach(s => sectionObserver.observe(s));
}

const projects = {
  story:{
    type:'FULL-STACK WEB PLATFORM',
    title:'StoryVerse',
    summary:'A Django reading platform with separate reader and admin sections.',
    sections:[
      ['Product challenge','Readers need to find and read stories, and admins need a way to manage content, orders and users.'],
      ['Core work',['Separate reader and admin interfaces with role-based access.','CRUD operations for stories, categories and chapters using Django models.','Bookmarks, reading progress and a personal library.','Order and payment workflows with Razorpay integration.']],
      ['Engineering focus','Django ORM, authentication, permissions, relational database design and reusable templates.'],
      ['Status','In development. The illustration is a portfolio representation of the admin interface, not a live screenshot.']
    ]
  },
  hostel:{
    type:'DISCOVERY PLATFORM',
    title:'HostelFinder',
    summary:'A developing Django application for finding hostels and comparing available accommodation.',
    sections:[
      ['Product challenge','Help students and professionals find hostel information in one place.'],
      ['Planned scope',['Search and filter by location and relevant accommodation details.','Create database models for hostels and listing details.','Build listing pages and individual hostel detail pages.']],
      ['Engineering focus','Python, Django, SQL, HTML, CSS and responsive layouts.'],
      ['Status','Early development. The interface displayed in this portfolio is a design concept; search and listing features are planned, not represented as finished features.']
    ]
  }
};
const dialog=document.getElementById('caseDialog');
let activeCaseButton=null;
document.querySelectorAll('[data-project]').forEach(btn => btn.addEventListener('click',()=>{
  const item=projects[btn.dataset.project]; if(!item)return;
  activeCaseButton=btn;
  document.getElementById('dialogTitle').textContent=item.title;
  document.getElementById('dialogType').textContent=item.type;
  document.getElementById('dialogSummary').textContent=item.summary;
  const content=document.getElementById('dialogContent'); content.replaceChildren();
  item.sections.forEach(([title,body])=>{
    const heading=document.createElement('h3'); heading.textContent=title;content.append(heading);
    if(Array.isArray(body)) {
      const ul=document.createElement('ul');
      body.forEach(line=>{const li=document.createElement('li');li.textContent=line;ul.append(li);});
      content.append(ul);
    } else { const p=document.createElement('p');p.textContent=body;content.append(p); }
  });
  dialog.showModal(); document.body.style.overflow='hidden';
}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
document.querySelector('.dialog-done').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
dialog.addEventListener('close',()=>{document.body.style.overflow='';activeCaseButton?.focus();});

const copyButton=document.getElementById('copyEmail');
const copyStatus=document.getElementById('copyStatus');
copyButton.addEventListener('click',async()=>{
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText('hole1078@gmail.com');
    else {
      const area=document.createElement('textarea');area.value='hole1078@gmail.com';area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();const result=document.execCommand('copy');area.remove();if(!result)throw new Error('Copy unavailable');
    }
    copyStatus.textContent='Email copied to clipboard.';
    copyButton.lastElementChild.textContent='Copied!';
    setTimeout(()=>{copyButton.lastElementChild.textContent='Copy email address';},2500);
  } catch {
    copyStatus.textContent='Please select and copy the email address above.';
  }
});
document.getElementById('year').textContent=new Date().getFullYear();

// A responsive, hand-built network sphere: actual 3D point distribution projected onto Canvas 2D.
const canvas=document.getElementById('network'), ctx=canvas.getContext('2d');
const motionToggle=document.getElementById('motionToggle');
let paused=reduced.matches, visible=true, frame=null, width=0,height=0,dpr=1,angle=.25,lastTime=0;
let pointer={x:0,y:0},smoothPointer={x:0,y:0};
const pointCount=178, phi=Math.PI*(3-Math.sqrt(5)), points=[], edges=[];
let seed=169;
function random(){seed=(seed*48271)%2147483647;return seed/2147483647;}
for(let i=0;i<pointCount;i++){
  const y=1-(i/(pointCount-1))*2,r=Math.sqrt(1-y*y),theta=phi*i;
  points.push({x:Math.cos(theta)*r,y,z:Math.sin(theta)*r,size:.8+random()*1.5,phase:random()*Math.PI*2});
}
for(let i=0;i<pointCount;i++) {
  const near=[];
  for(let j=0;j<pointCount;j++) if(i!==j) {
    const a=points[i],b=points[j],dist=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;
    if(dist<.16) near.push([j,dist]);
  }
  near.sort((a,b)=>a[1]-b[1]);
  near.slice(0,4).forEach(([j])=>{if(i<j)edges.push([i,j]);});
}
const stars=Array.from({length:55},()=>({x:random(),y:random(),size:random()*.75+.3,alpha:random()*.33+.1}));
function setMotion(next) {
  paused=next;
  motionToggle.setAttribute('aria-pressed',String(paused));
  motionToggle.setAttribute('aria-label',paused?'Resume network animation':'Pause network animation');
  motionToggle.innerHTML='<span class="pause-icon"></span> '+(paused?'Resume motion':'Pause motion');
  document.body.classList.toggle('paused',paused);
  if(paused&&frame){cancelAnimationFrame(frame);frame=null;}
  if(!paused) { lastTime=0; schedule(); } else draw(0);
}
motionToggle.addEventListener('click',()=>setMotion(!paused));
reduced.addEventListener?.('change',e=>setMotion(e.matches));
canvas.parentElement.addEventListener('pointermove',e=>{
  if(paused)return;const rect=canvas.getBoundingClientRect();
  pointer.x=((e.clientX-rect.left)/rect.width-.5)*.7;
  pointer.y=((e.clientY-rect.top)/rect.height-.5)*.65;
});
canvas.parentElement.addEventListener('pointerleave',()=>{pointer.x=0;pointer.y=0;});
function resizeCanvas(){
  if(!ctx)return; const rect=canvas.getBoundingClientRect(); 
  width=rect.width;height=rect.height;dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);draw(0);
}
function project(p,r,cx,cy) {
  const ya=angle+smoothPointer.x,xa=.15+smoothPointer.y;
  let x=p.x*Math.cos(ya)-p.z*Math.sin(ya);
  let z=p.x*Math.sin(ya)+p.z*Math.cos(ya);
  let y=p.y*Math.cos(xa)-z*Math.sin(xa);
  z=p.y*Math.sin(xa)+z*Math.cos(xa);
  const scale=3.7/(3.7-z),depth=(z+1)/2;
  return {x:cx+x*r*scale,y:cy+y*r*scale,z,depth,size:p.size*scale,phase:p.phase};
}
function draw(time) {
  if(!ctx||!width||!height) return;
  ctx.clearRect(0,0,width,height);
  const cx=width/2,cy=height/2-4,r=Math.min(width,height)*.365;
  let glow=ctx.createRadialGradient(cx,cy,r*.10,cx,cy,r*1.45);
  glow.addColorStop(0,'rgba(101,207,186,.10)');glow.addColorStop(.6,'rgba(72,125,195,.07)');glow.addColorStop(1,'rgba(62,121,186,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
  for(const s of stars){ctx.fillStyle='rgba(154,195,217,'+s.alpha+')';ctx.beginPath();ctx.arc(s.x*width,s.y*height,s.size,0,Math.PI*2);ctx.fill();}
  const ps=points.map(p=>project(p,r,cx,cy));
  // Draw rear edges first with depth-faded cyan and front edges brighter.
  const ordered=edges.map(edge=>({edge,depth:(ps[edge[0]].depth+ps[edge[1]].depth)/2})).sort((a,b)=>a.depth-b.depth);
  for(const {edge,depth} of ordered) {
    const a=ps[edge[0]],b=ps[edge[1]];
    ctx.strokeStyle='rgba('+ (depth>.65?'137,236,217':'105,152,204') +','+(.05+depth*.43)+')';
    ctx.lineWidth=.42+depth*.57;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  const orderedPoints=[...ps].sort((a,b)=>a.depth-b.depth);
  for(const p of orderedPoints) {
    const twinkle=paused?1:.85+.15*Math.sin(time*.0017+p.phase);
    ctx.fillStyle='rgba('+ (p.depth>.66?'179,249,222':'137,173,221') +','+(.24+p.depth*.76)*twinkle+')';
    if(p.depth>.72){ctx.shadowBlur=7;ctx.shadowColor='#88f0d9';}
    ctx.beginPath();ctx.arc(p.x,p.y,p.size*(.63+p.depth*.43),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  // Elliptical orbital paths lend depth without obscuring the network.
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-Math.PI/6);
  ctx.strokeStyle='rgba(126,216,201,.19)';ctx.lineWidth=.75;ctx.beginPath();ctx.ellipse(0,0,r*1.35,r*.42,0,0,Math.PI*2);ctx.stroke();
  const theta=angle*.85;const ox=Math.cos(theta)*r*1.35,oy=Math.sin(theta)*r*.42;
  ctx.fillStyle='#b8ffe7';ctx.shadowBlur=14;ctx.shadowColor='#8fffe0';ctx.beginPath();ctx.arc(ox,oy,2.5,0,Math.PI*2);ctx.fill();ctx.restore();ctx.shadowBlur=0;
}
function schedule(){if(!paused&&visible&&!document.hidden&&frame===null)frame=requestAnimationFrame(animate);}
function animate(t){frame=null;const dt=lastTime?Math.min((t-lastTime)/1000,.045):0;lastTime=t;angle+=dt*.24;
  smoothPointer.x+=(pointer.x-smoothPointer.x)*.04;smoothPointer.y+=(pointer.y-smoothPointer.y)*.04;
  draw(t);schedule();
}
if(ctx){
  resizeCanvas();
  if('ResizeObserver' in window)new ResizeObserver(resizeCanvas).observe(canvas);
  else window.addEventListener('resize',resizeCanvas);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible&&frame!==null){cancelAnimationFrame(frame);frame=null;}else{lastTime=0;schedule();}},{threshold:.05}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame!==null){cancelAnimationFrame(frame);frame=null;}else{lastTime=0;schedule();}});
  setMotion(paused);
}else{motionToggle.hidden=true;}
