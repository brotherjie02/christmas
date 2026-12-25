const number=i=>String(i+1).padStart(2,'0')

export function terminalNote(dialog,article,anchor,note,allStories){
 const {file,message,lang='en',dates=[],photos=[]}=note
 const src=(i,thumb=false)=>'./memories/'+file.slice(0,-4)+'/'+(note.photoIds?.[i]??i+1)+(thumb&&note.thumbnails?'-thumb':'')+'.jpg'
 dialog.className='terminal'
 dialog.setAttribute('aria-labelledby','note-title')
 article.innerHTML=`
 <div class="pin" aria-hidden="true"></div>
 <section class="window">
  <div class="bar"><i aria-hidden="true"></i><h1 id="note-title"></h1><button class="exit" aria-label="Close note">[×]</button></div>
  <div class="content">
   ${dates.length?'<div class="dates">'+dates.map(d=>'<time datetime="'+d+'">'+d.split('-').map(Number).join('/')+'</time>').join(note.dateRange?' ~ ':' &amp; ')+'</div>':''}
   <p lang="${lang}"></p>
   ${photos.length?`<div class="viewer">
    <button class="photo" aria-label="Enlarge photo"><img draggable="false"><span aria-hidden="true">⛶</span></button>
    <div class="film">
     <button class="prev" aria-label="Previous photo">❮</button>
     <div class="strip">${photos.map((alt,i)=>`<button class="thumb" aria-label="Photo ${i+1}"><img src="${src(i,true)}" alt=""></button>`).join('')}</div>
     <button class="next" aria-label="Next photo">❯</button>
    </div>
   </div>`: ""}
   <div class="status"><button class="stories">← All stories</button><output></output></div>
  </div>
 </section>`
 const find=s=>article.querySelector(s)
 find('h1').textContent=note.showTitle?note.title:file
 find('p').textContent=message
 find('.stories').onclick=allStories
 const pin=find('.pin'),photo=find('.photo'),img=find('.photo img')
 const thumbs=article.querySelectorAll('.thumb')
 const strip=find('.strip')
 function centerThumb(){
  if(!strip)return
  const selected=thumbs[current]
  strip.scrollLeft=selected.offsetLeft+(selected.offsetWidth-strip.clientWidth)/2
 }
 let current=0,start,swiped=false
 function show(i){
  current=(i+photos.length)%photos.length
  img.src=src(current)
  img.alt=photos[current]
  img.style.setProperty('--focus-y',(note.focusY?.[current]??42)+'%')
  find('output').textContent=number(current)+' / '+number(photos.length-1)
  thumbs.forEach((b,k)=>b.setAttribute('aria-pressed',k===current))
  centerThumb()
 }
 function zoom(value){
  article.classList.toggle('zoom',value)
  photo.setAttribute('aria-label',value?'Return to note':'Enlarge photo')
  dialog.scrollTop=0
  if(!value)place()
  else centerThumb()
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
  const box=anchor.getBoundingClientRect()
  const x=box.left+box.width/2,y=box.top+box.height/2
  const w=article.offsetWidth
  const left=Math.max(9,Math.min(innerWidth-w-9,x-w/2))
  const below=innerHeight-y-70,above=y-70
  const panel=find('.window')
  article.classList.remove('compact')
  article.style.removeProperty('--room')
  if(photo)photo.style.height=''
  // Reserve space for the real ornament and pointer. Only the body of
  // the note scrolls, keeping the title and close button accessible.
  const flip=panel.offsetHeight>below&&above>below
  const room=Math.floor(flip?above:below)
  article.classList.toggle('above',flip)
  article.classList.toggle('compact',panel.offsetHeight>room)
  if(photo){
   const available=room-panel.offsetHeight+photo.offsetHeight
   photo.style.height=Math.max(125,Math.min(photo.offsetHeight,available))+'px'
  }
  article.style.setProperty('--room',Math.max(56,room-find('.bar').offsetHeight-4)+'px')
  const top=flip?y+32-article.offsetHeight:y-32
  article.style.left=left+'px'
  article.style.top=top+'px'
  article.style.setProperty('--pin',x-left+'px')
  follow=()=>{
   if(article.classList.contains('zoom'))return
   // The renderer writes the projected midpoint every frame. Read only
   // inline coordinates so following the ornament needs no layout pass.
   pin.style.width=Math.max(64,Math.min(150,parseFloat(anchor.style.width)))+'px'
   const dx=parseFloat(anchor.style.left)-x
   const dy=parseFloat(anchor.style.top)-y
   pin.style.transform='translate(calc(-50% + '+dx+'px),'+dy+'px)'
   const tip=Math.max(22,Math.min(w-40,x+dx-left-9))
   article.style.setProperty('--tip',tip+'px')
  }
  follow()
  centerThumb()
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
