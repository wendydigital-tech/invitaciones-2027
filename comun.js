// Funciones que comparten las tres invitaciones
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calmado=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TELEFONO='51952182091'; // número que recibe las confirmaciones: cambiar por el del cliente

function cuentaRegresiva(caja,iso,alLlegar){
  const fin=new Date(iso).getTime(),n=$$('b',caja);
  const pintar=()=>{const s=Math.max(0,Math.floor((fin-Date.now())/1000));
    [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((v,i)=>n[i].textContent=String(v).padStart(2,'0'));
    if(!s){clearInterval(reloj);alLlegar?.()}};
  const reloj=setInterval(pintar,1000);pintar();
}
function aparecer(){
  const o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ya');o.unobserve(e.target)}}),{threshold:.2});
  $$('[data-ver]').forEach(e=>o.observe(e));
}
// El botón es un enlace real a WhatsApp; se actualiza mientras la persona escribe
function confirmar(form,mensaje){
  const a=$('a.wa',form),aviso=$('.aviso',form),nombre=$('[name=nombre]',form);
  const poner=()=>{a.href='https://wa.me/'+TELEFONO+'?text='+encodeURIComponent(mensaje(new FormData(form)))};
  form.addEventListener('input',()=>{aviso.textContent='';poner()});form.addEventListener('submit',e=>{e.preventDefault();a.click()});
  a.addEventListener('click',e=>{poner();if(!nombre.value.trim()){e.preventDefault();aviso.textContent='Escribe tu nombre para confirmar.';nombre.focus()}});poner();return poner;
}
// Música sintetizada: no usa archivos ni canciones con derechos
function musica(boton,{tempo,notas,bajo=[],ritmo=false,timbre='sine',aire=1.6}){
  let ac,vol,sonando=false,reloj,prox=0,i=0;const total=notas.reduce((s,n)=>s+n[1],0);
  const nota=(f,t,d,v,tipo)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.value=440*2**((f-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(vol);o.start(t);o.stop(t+d+.05)};
  const golpe=(t,f,d,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(40,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(vol);o.start(t);o.stop(t+d)};
  const vuelta=()=>{while(prox<ac.currentTime+1.5){const q=60/tempo;let t=prox;for(const[f,d]of notas){if(f){nota(f,t,d*q*aire,.16,timbre);nota(f+12,t,d*q*.8,.035,'sine')}t+=d*q}
    bajo.forEach(([f,p])=>nota(f,prox+p*q,q*2.4,.09,'triangle'));if(ritmo)for(let b=0;b<total;b++){golpe(prox+b*q,130,.16,.3);nota(98,prox+(b+.5)*q,.05,.03,'square')}prox+=total*q}};
  const poner=v=>{sonando=v;boton.setAttribute('aria-pressed',v);boton.setAttribute('aria-label',v?'Pausar música':'Tocar música');
    if(v){ac??=new(window.AudioContext||webkitAudioContext)();if(!vol){vol=ac.createGain();vol.gain.value=.5;vol.connect(ac.destination)}ac.resume().catch(()=>{});prox=Math.max(prox,ac.currentTime+.1);vuelta();reloj=setInterval(vuelta,400)}else{clearInterval(reloj);ac?.suspend()}};
  boton.onclick=()=>poner(!sonando);document.addEventListener('visibilitychange',()=>{if(document.hidden&&sonando)poner(false)});return poner;
}
function confeti(colores,n=90){if(calmado)return;const c=document.createElement('div');c.className='confeti';c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:60';
  for(let i=0;i<n;i++){const p=document.createElement('i'),t=6+Math.random()*9;p.style.cssText=`position:absolute;left:${Math.random()*100}%;top:-20px;width:${t}px;height:${t*1.5}px;background:${colores[i%colores.length]}`;c.append(p);
    p.animate([{transform:'none'},{transform:`translate(${(Math.random()-.5)*160}px,${innerHeight+60}px) rotate(${Math.random()*1400}deg) rotateX(900deg)`}],{duration:2200+Math.random()*2400,delay:Math.random()*700,easing:'cubic-bezier(.2,.5,.6,1)',fill:'both'})}
  document.body.append(c);setTimeout(()=>c.remove(),5600)}
// Escenas ligadas al scroll: cada [data-p] recibe --p de 0 a 1 mientras su contenido queda fijo
const escenas=[];
function animarEscenas(alCambiar={}){
  if(calmado)return;
  $$('[data-p]').forEach(e=>escenas.push({e,p:-1,f:alCambiar[e.dataset.p]}));
  const paso=()=>{for(const s of escenas){const r=s.e.getBoundingClientRect(),fijo=s.e.hasAttribute('data-suelta');
      if(s.p>=0&&(r.top>innerHeight*1.5||r.bottom<-innerHeight*.5))continue;
      const m=fijo?(innerHeight*.75-r.top)/r.height:-r.top/Math.max(1,r.height-innerHeight),q=Math.max(0,Math.min(1,m));
      let p=s.p<0||window.sinSuavizar?q:s.p+(q-s.p)*.22;if(Math.abs(q-p)<.0008)p=q;
      if(p!==s.p){s.p=p;s.e.style.setProperty('--p',p.toFixed(4));s.f?.(p,s.e)}}
    requestAnimationFrame(paso)};
  paso();
}
