const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const zones = [
  ['Подмышки',990],['Глубокое бикини',2190],['Голени',2390],
  ['Ноги полностью',3690],['Руки полностью',1990],['Верхняя губа',790]
]
const tariffs = [[1,0],[5,20],[8,30]]
function calculate(ids,plan) {
  const [visits,discount] = tariffs[plan]
  const full = ids.reduce((n,id)=>n+zones[id][1],0)*visits
  const saving = full*discount/100
  const total = full-saving
  const part = Math.floor(total/3)
  const payments = visits===8 ? [0,1,2].map(i=>part+Number(i<total%3)) : []
  return {visits,discount,full,saving,total,payments}
}
const money = n=>n.toLocaleString('ru-RU').replace(/^(\d)(\d{3})$/,'$1 $2')+' ₽'
const selected = new Set([0,1])
let plan=2, quote='', lenis
const vk='https://vk.me/aksenova_cosmetology'
const link='<a class="btn rose" target="_blank" rel="noopener" href="'+vk+'">Открыть диалог в&nbsp;ВК ↗</a>'
const dialog=$('dialog')
function show(html,zoom=false){
  dialog.classList.toggle('zoom',zoom)
  $('#content').innerHTML=html
  dialog.showModal()
  lenis?.stop()
}
dialog.onclose=()=>lenis?.start()
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog || dialog.classList.contains('zoom'))dialog.close()}
function group(selector,action){
  const buttons=all(selector+' button')
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(x=>x.setAttribute('aria-pressed',x===b))
    action(i)
  })
}
group('.plans',i=>{plan=i;render()})
zones.forEach(([name,price],i)=>{
  const button=document.createElement('button')
  button.innerHTML='<div class="zoneName">'+name+'</div><span>'+money(price)+'</span>'
  button.onclick=()=>{
    if(selected.has(i)) selected.delete(i)
    else{
      if(i===2 || i===3) selected.delete(5-i)
      selected.add(i)
    }
    render()
  }
  $('.zones').append(button)
})
function render(){
  const ids=[...selected].sort()
  const {visits,discount,full,total,payments,saving}=calculate(ids,plan)
  const row=(label,n,cls='')=>'<div class="row '+cls+'">'+label+'<b>'+money(n)+'</b></div>'
  const monthly=payments.map(money).join(' / ')
  all('.zones button').forEach((b,i)=>b.setAttribute('aria-pressed',selected.has(i)))
  $('#estimate').disabled=!ids.length
  $('#result').innerHTML=ids.length?
    row('Без скидки',full)+row('Экономия ('+discount+'%)',saving)+row(visits===1?'За&nbsp;визит':'За&nbsp;курс',total,'total')+
    (payments.length?'<p>Рассрочка от&nbsp;студии · 0%</p>'+row('В&nbsp;месяц',payments[0])+(total%3?'<p style="font-family:var(--mono)">'+monthly+'</p>':''):'<p>Оплата частями доступна для курса из&nbsp;8&nbsp;сеансов.</p>'):
    '<p>Выберите хотя бы одну зону для расчёта.</p>'
  quote=['Лилия, здравствуйте! Хочу записаться на эпиляцию.',...ids.map(i=>zones[i][0]+' — '+money(zones[i][1])), 'Визитов — '+visits,'Скидка — '+discount+'% ('+money(saving)+')','Итого — '+money(total),payments.length?'Платежи по месяцам — '+monthly:'','Когда можно прийти?'].filter(Boolean).join('\n')
}
render()
$('#estimate').onclick=()=>{
  show('<h2>Ваше комбо</h2><pre></pre><p>Скопируйте расчёт и&nbsp;отправьте его Лилии в&nbsp;ВК для подтверждения условий.</p><button class="btn outline" id="copy">Скопировать расчёт</button>'+link)
  $('pre').textContent=quote
  $('#copy').onclick=async e=>{
    const button=e.currentTarget
    try{await navigator.clipboard.writeText(quote);button.textContent='Расчёт скопирован'}
    catch{const range=document.createRange();range.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(range);button.textContent='Скопируйте выделенный текст'}
  }
}
all('.card').forEach((card,i)=>card.onclick=()=>{
  show(card.querySelector('img').outerHTML+'<h2>'+card.querySelector('strong').innerHTML+'</h2><b>'+card.querySelector('.price').innerHTML+'</b><p>'+card.dataset.details+'</p>'+(i?link:'<a class="btn rose" href="#combo">Собрать комбо</a>'))
  if(!i) $('#content a').onclick=()=>{dialog.close();lenis?.start()}
})
const stages=[
  'Начинаем с консультации. Уточняем противопоказания, выбираем зоны и настройки лазера. После процедуры договариваемся, когда лучше прийти снова.',
  'Сравниваем, как быстро отрастают волосы на каждой зоне и как кожа отреагировала на прошлые сеансы. По этим наблюдениям уточняем интервал до следующего визита.',
  'Оцениваем результат по зонам. Обсуждаем, где стоит продолжить курс и где уже можно сделать паузу. Число визитов индивидуально.'
]
$('#stage').textContent=stages[0]
group('.stages',i=>$('#stage').textContent=stages[i])
all('article button').forEach(b=>b.onclick=()=>{
  b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')
})
const menu=$('.menu')
function toggle(open){$('nav').classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
let current=0,start=null,dragged=false
const slides=all('.photo img'), photo=$('.photo')
function move(delta){
  current=(current+delta+slides.length)%slides.length
  slides.forEach((im,i)=>im.classList.toggle('active',i===current))
  $('.count span').textContent='0'+(current+1)
}
all('.arrows button').forEach((b,i)=>b.onclick=()=>move(i?1:-1))
photo.onpointerdown=e=>{start=e.clientX;dragged=false;photo.setPointerCapture(e.pointerId)}
photo.onpointercancel=()=>start=null
photo.onpointerup=e=>{
  if(start!==null && Math.abs(e.clientX-start)>35){dragged=true;move(start>e.clientX?1:-1)}
  start=null
}
photo.onclick=e=>{if(!dragged||!e.detail)show('<img src="'+slides[current].src+'" alt="'+slides[current].alt+'">',true)}
photo.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches
const canvas=$('canvas'), ctx=canvas.getContext('2d')
canvas.width=900;canvas.height=900
function glow(x,y){
  ctx.clearRect(0,0,900,900)
  const g=ctx.createRadialGradient(x,y,0,x,y,420)
  g.addColorStop(0,'rgba(233,163,165,.23)');g.addColorStop(1,'rgba(250,220,210,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,900,900)
}
glow(310,600)
if(!reduced && window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger)
  if(window.Lenis){
    lenis=new Lenis({lerp:.09,anchors:true,autoRaf:false})
    lenis.on('scroll',ScrollTrigger.update)
    gsap.ticker.add(t=>lenis.raf(t*1000))
    gsap.ticker.lagSmoothing(0)
  }
  gsap.from('.intro > *',{opacity:0,y:18,duration:.85,stagger:.07,ease:'power3.out'})
  all('.block').forEach(block=>{
    gsap.from(block.querySelectorAll('.index,h2,.calc,.card,article'),{
      y:28,opacity:0,stagger:.09,duration:.95,ease:'power3.out',clearProps:'transform,opacity',
      scrollTrigger:{trigger:block,start:'top 94%',once:true}
    })
  })
  all('.motion').forEach(el=>gsap.fromTo(el,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:el.parentNode,start:'top bottom',end:'bottom top',scrub:.6}}))
  document.fonts.ready.then(()=>ScrollTrigger.refresh())
}
if(fine&&!reduced){
  const aura=$('.aura')
  let x=0,y=0,tx=0,ty=0,running=false
  function loop(){
    x+=(tx-x)*.15;y+=(ty-y)*.15
    aura.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
    if(y<innerHeight && scrollY<innerHeight)glow(240+x/innerWidth*380,430+y/innerHeight*220)
    running=Math.abs(x-tx)+Math.abs(y-ty)>.3
    if(running)requestAnimationFrame(loop)
  }
  document.addEventListener('pointermove',e=>{
    tx=e.clientX;ty=e.clientY
    if(!aura.style.display){x=tx;y=ty}
    aura.style.display='grid'
    const label=e.target.closest('[data-cursor]')?.dataset.cursor||''
    if(label!==aura.textContent)aura.textContent=label
    if(!running)loop()
  })
  document.documentElement.onmouseleave=()=>aura.style.display=''
  all('.magnetic,.card').forEach(el=>{
    const card=el.classList.contains('card')
    el.onpointermove=e=>{
      const r=el.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5
      if(card)el.style.transform='perspective(900px) rotateY('+u*7+'deg) rotateX('+(-v*7)+'deg)'
      else window.gsap?.to(el,{x:u*18,y:v*16,duration:.32,overwrite:true})
    }
    el.onpointerleave=()=>{
      if(card)el.style.transform=''
      else window.gsap?.to(el,{x:0,y:0,duration:.75,ease:'elastic.out(1,.45)',overwrite:true})
    }
  })
}
const titleLine=$('h1 span')
function fitTitle(){
  titleLine.style.transform=''
  if(innerWidth>=365){
    titleLine.style.width='max-content'
    titleLine.style.transform='scaleX('+Math.min(1,$('h1').clientWidth/titleLine.offsetWidth)+')'
  }else titleLine.style.width=''
}
fitTitle()
document.fonts.ready.then(fitTitle)
window.addEventListener('resize',fitTitle)

