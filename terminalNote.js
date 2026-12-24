const number=i=>String(i+1).padStart(2,'0')

export function terminalNote(dialog,article,anchor,portrait,note,allStories){
 const {file,message,lang='en',dates=[],photos=[]}=note
 const src=i=>'./memories/'+file.slice(0,-4)+'/'+(i+1)+'.jpg'
 dialog.className='terminal'
 dialog.setAttribute('aria-labelledby','note-title')
 article.innerHTML=`
 <div class="pin" aria-hidden="true"></div>
 <section class="window">
  <div class="bar"><i aria-hidden="true"></i><h1 id="note-title"></h1><button class="exit" aria-label="Close note">[×]</button></div>
  <div class="content">
   ${dates.length?'<div class="dates">'+dates.map(d=>'<time datetime="'+d+'">'+d.split('-').map(Number).join('/')+'</time>').join(' &amp; ')+'</div>':''}
   <p lang="${lang}"></p>
   ${photos.length?`<div class="viewer">
    <button class="photo" aria-label="Enlarge photo"><img draggable="false"><span aria-hidden="true">⛶</span></button>
    <div class="film">
     <button class="prev" aria-label="Previous photo">❮</button>
     ${photos.map((alt,i)=>`<button class="thumb" aria-label="Photo ${i+1}"><img src="${src(i)}" alt=""></button>`).join('')}
     <button class="next" aria-label="Next photo">❯</button>
    </div>
   </div>`: ""}
   <div class="status"><button class="stories">← All stories</button><output></output></div>
  </div>
 </section>`
 const find=s=>article.querySelector(s)
 find('h1').textContent=file
 find('p').textContent=message
 find('.stories').onclick=allStories
 const pin=find('.pin'),photo=find('.photo'),img=find('.photo img')
 const thumbs=article.querySelectorAll('.thumb')
 let current=0,start,swiped=false
 function show(i){
  current=(i+photos.length)%photos.length
  img.src=src(current)
  img.alt=photos[current]
  find('output').textContent=number(current)+' / '+number(photos.length-1)
  thumbs.forEach((b,k)=>b.setAttribute('aria-pressed',k===current))
 }
 function zoom(value){
  article.classList.toggle('zoom',value)
  photo.setAttribute('aria-label',value?'Return to note':'Enlarge photo')
  dialog.scrollTop=0
  if(!value)place()
 }
 find('.exit').onclick=()=>article.classList.contains('zoom')?zoom(false):dialog.close()
 if(photo){
  photo.onclick=e=>{if(!swiped||!e.detail)zoom(!article.classList.contains('zoom'))}
  find('.prev').onclick=()=>show(current-1)
  find('.next').onclick=()=>show(current+1)
  thumbs.forEach((b,i)=>b.onclick=()=>show(i))
  photo.onpointerdown=e=>{swiped=false;start=e.clientX;photo.setPointerCapture(e.pointerId)}
  photo.onpointerup=e=>{
   const dx=e.clientX-start
   if(Math.abs(dx)<35)return
   show(current-Math.sign(dx))
   swiped=true
  }
  dialog.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    show(current+(e.key==='ArrowLeft'?-1:1))
   }
  }
  dialog.oncancel=e=>{
   if(article.classList.contains('zoom')){e.preventDefault();zoom(false)}
  }
  show(0)
 }
 dialog.showModal()
 dialog.scrollTop=0
 let follow=()=>{}
 function place(){
  if(article.classList.contains("zoom"))return
  if(photo)photo.style.height=""
  const box=anchor?.getBoundingClientRect()
  const w=article.offsetWidth
  const x=box?.width?box.left+box.width/2:innerWidth/2
  const y=box?.width?box.top+box.height/2:0
  const left=Math.max(9,Math.min(innerWidth-w-9,x-w/2))
  const available=innerHeight-y+20-article.offsetHeight+(photo?.offsetHeight??0)
  if(box?.width&&available>=138&&available<(photo?.offsetHeight??0))photo.style.height=Math.floor(available)+'px'
  const h=article.offsetHeight
  const top=Math.max(12,Math.min(innerHeight-h-12,y-32))
  const above=box?.width&&top+32<y-4&&y+32-h>=12
  const attached=box?.width&&(above||Math.abs(top+32-y)<4)&&x-left>40&&x-left<w-40
  article.classList.toggle('above',!!(attached&&above))
  const pinWidth=box?.width>80?Math.min(150,box.width):64
  pin.style.width=pinWidth+'px'
  article.style.left=left+'px'
  article.style.top=(attached?(above?y+32-h:top):Math.max(10,(innerHeight-h)/2))+'px'
  article.style.setProperty('--pin',attached?x-left+'px':'50%')
  article.style.setProperty('--tip',attached?x-left-9+'px':'50%')
  pin.replaceChildren()
  pin.style.transform=''
  follow=()=>{}
  if(!attached)pin.append(portrait())
  else follow=()=>{
   if(article.classList.contains('zoom'))return
   // The renderer writes the projected midpoint every frame. Read only
   // inline coordinates so following the ornament needs no layout pass.
   const dx=parseFloat(anchor.style.left)-x
   const dy=parseFloat(anchor.style.top)-y
   pin.style.transform='translate(calc(-50% + '+dx+'px),'+dy+'px)'
   const tip=Math.max(22,Math.min(w-40,x+dx-left-9))
   article.style.setProperty('--tip',tip+'px')
  }
 }
 place()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  find('.window').animate([
   {opacity:0,transform:'scale(.78)'},
   {opacity:1,transform:'scale(1.035)',offset:.55},
   {transform:'scale(.988)',offset:.79},
   {transform:'scale(1)'}
  ],{duration:330,easing:'ease-out'})
 }
 addEventListener('resize',place)
 dialog.querySelector('.exit').focus({preventScroll:true})
 return {follow:()=>follow(),dispose(){
  removeEventListener('resize',place)
  article.removeAttribute('style')
  dialog.className=article.className=''
  dialog.removeAttribute('aria-labelledby')
  dialog.onkeydown=dialog.oncancel=null
 }}
}
