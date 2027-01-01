
document.querySelectorAll('.chip').forEach(c=>{c.title='Click to copy';c.addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(c.textContent.trim());const o=c.textContent;c.textContent='Copied!';c.classList.add('copied');setTimeout(()=>{c.textContent=o;c.classList.remove('copied')},1200)})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
document.querySelectorAll('[data-count]').forEach(el=>{const end=+el.dataset.count;const o=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;o.disconnect();let n=0;const step=Math.max(1,Math.round(end/40));const t=setInterval(()=>{n+=step;if(n>=end){n=end;clearInterval(t)}el.textContent=n+(el.dataset.suffix||'')},28)}),{threshold:.4});o.observe(el)});
