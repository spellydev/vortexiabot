
document.querySelectorAll('.chip').forEach(c=>{c.title='Click to copy';c.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(c.textContent.trim());const o=c.textContent;c.textContent='Copied!';c.classList.add('copied');setTimeout(()=>{c.textContent=o;c.classList.remove('copied')},1200)})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('[data-count]').forEach(el=>{const end=+el.dataset.count;const o=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;o.disconnect();let n=0;const step=Math.max(1,Math.round(end/40));const t=setInterval(()=>{n+=step;if(n>=end){n=end;clearInterval(t)}el.textContent=n+(el.dataset.suffix||'')},28)}),{threshold:.4});o.observe(el)});

// tilt cards + parallax + animated button flying slice + scroll progress
document.querySelectorAll('.card').forEach(card=>{card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(800px) rotateX(${-y*8}deg) rotateY(${x*10}deg) translateY(-4px)`});card.addEventListener('pointerleave',()=>card.style.transform='')});
const prog=document.createElement('div');prog.className='scroll-progress';document.body.appendChild(prog);
addEventListener('scroll',()=>{const h=document.documentElement;prog.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
 document.querySelectorAll('.orbit-chip').forEach((el,i)=>el.style.translate=`0 ${h.scrollTop*(0.02+i*0.012)}px`)},{passive:true});
document.querySelectorAll('.btn-primary').forEach(btn=>btn.addEventListener('click',e=>{
 for(let i=0;i<7;i++){const s=document.createElement('div');s.className='fly-slice';s.textContent=['🍕','🧀','🍅','🌿'][i%4];
  s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';document.body.appendChild(s);
  requestAnimationFrame(()=>{s.style.transform=`translate(${(Math.random()-.5)*340}px,${-120-Math.random()*220}px) rotate(${Math.random()*540-270}deg) scale(1.4)`;s.style.opacity='0'});
  setTimeout(()=>s.remove(),950)}}));
