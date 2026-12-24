const app=document.querySelector('main'), stack=[]
let page=0, modal=0, liked=false, saved=false, read=false, option=28, editing=0
let scrollYLocal=0, reply='', folded=false
const items=[{opt:28,q:1},{opt:31,q:1},{q:1}]
const selected=[true,true], comments=[2,17,18], homes=[1,15,16,19,20,21]
const money=n=>n.toLocaleString('ko-KR')+'원'
const price=i=>items[i].q*(i===2?17100:items[i].opt>=30?49000:53100)
const subtotal=()=>price(0)+price(1)
const total=()=>subtotal()*selected[0]+price(2)*selected[1]
const discount=()=>items.reduce((s,it,i)=>s+it.q*(i===2?1900:it.opt<30?5900:0)*selected[+(i===2)],0)

function box(parent,tag,x,y,w,h,css=''){
 const el=document.createElement(tag)
 el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'+css
 parent.append(el)
 return el
}
function flash(el){
 el.classList.add('flash')
 clearTimeout(el.timer)
 el.timer=setTimeout(()=>el.classList.remove('flash'),500)
}
function hit(p,name,x,y,w,h,fn){
 const b=box(p,'button',x,y,w,h)
 b.setAttribute('aria-label',name)
 b.onclick=()=>fn?fn(b):flash(b)
 return b
}
function label(p,t,x,y,w,h,css=''){
 const s=box(p,'span',x,y,w,h,css)
 s.textContent=t
 return s
}
function sprite(p,id,x,y,w,h,sx=x,sy=y){
 return box(p,'div',x,y,w,h,'background:url(assets/'+id+'.png) '+(-sx)+'px '+(-sy)+'px no-repeat')
}
function draw(p,id,a,dy=0){
 let [x,y,w,h,type,v,size,weight,color,align,line,dec]=a
 if(type==='i')return sprite(p,id,x,y+dy,w,h,x,y)
 if(type==='b')return box(p,'div',x,y+dy,w,h,'border-radius:'+size+'px;background:'+(v||'transparent')+';'+(weight?(w===360?'border-top:':'border:')+'1px solid '+weight:''))
 if(id===26||id===27){
  const prices={'102,100원':selected[0]*subtotal(),'17,100원':selected[1]*price(2),'127,000원':total()+discount(),'-7,800원':-discount(),'119,200원':total()}
  if(v in prices){v=money(prices[v]);if(x>180){w+=100;x-=100;align='RIGHT'}}
  if(v.endsWith('주문하기')){v=money(total())+' 주문하기';x=16;w=328;align='CENTER'}
 }
 if((id===7||id===22)&&y<56){
  x=60;w=240;align='CENTER'
 }
 if(v==='24'&&liked)v='25'
 let s=label(p,v,x,y+dy,w,h,'font-size:'+size+'px;font-weight:'+weight+';color:'+color+';justify-content:'+({CENTER:'center',RIGHT:'end'}[align]||'start'))
 if(line)s.style.lineHeight=line>60?line+'%':line+'px'
 if(h>size*1.7&&!v.includes('\n'))s.style.whiteSpace='normal'
 if(dec==='STRIKETHROUGH')s.style.textDecoration='line-through'
 if(dec==='UNDERLINE')s.style.textDecoration='underline'
}
function scroller(p,y,h){
 const el=box(p,'div',0,y,360,h)
 el.className='scroll'
 el.onscroll=()=>{if(el.isConnected)scrollYLocal=el.scrollTop}
 return el
}
function go(id,transition){
 if(id===22){
  if(transition!=='LEFT')stack.push([page,scrollYLocal])
  shopState={query:'',category:0,slide:0}
 }
 if(page===22&&(id===1||id===7))stack.length=0
 if(id==='checkout')quantity=1
 if(id>=27){modal=id;return sheet(transition)}
 if(id===9&&read)id=13
 if(transition==='LEFT')stack.push([page,scrollYLocal])
 if(id===13)read=true
 if(id===26)modal=0
 page=id;scrollYLocal=0;render(transition)
}
function back(){
 if(modal){modal=0;return render()}
 ;[page,scrollYLocal]=stack.pop()||[1,0]
 render('RIGHT')
}
function connect(p,id,filter=()=>true,dy=0){
 for(const [name,x,y,w,h,...ops] of links[id]){
  if(!filter(name,y))continue
  const [dest,ani]=ops.find(Array.isArray)||[]
  if(id===23&&name==='장바구니 이동'){
   hit(p,'장바구니',x,y,w,h)
   continue
  }
  if(name==='좋아요'||name==='스크랩'){
   const like=name==='좋아요'
   if(like?liked:saved)sprite(p,like?15:16,x,y+dy,like?21:w,h,x,471)
   hit(p,name,x,y+dy,w,h,()=>{if(like)liked=!liked;else saved=!saved;render()})
   continue
  }
  hit(p,name==='헤더 균형 공간'?'장바구니':name,x,y+dy,w,h,()=>{
   if(name.includes('뒤로')||ops.includes('BACK'))return back()
   if(ops.includes('CLOSE')){
    if(name.includes('변경하기')){
     if(page===23)option=modal
     else items[editing].opt=modal
    }
    return back()
   }
   if(id===23&&dest===3)return go('checkout','LEFT')
   if(dest===3||dest===4){if(page===3||page===4){selected.fill(dest===3);return render()}}
   go(dest,ani)
  })
 }
}
function sheet(ani){
 app.querySelector('.shade')?.remove()
 const shade=document.createElement('div');shade.className='shade';app.append(shade)
 shade.onclick=e=>{if(e.target===shade)back()}
 const s=document.createElement('section');shade.append(s);s.className='sheet'
 s.style.height=(modal===27?342:414)+'px'
 for(const a of layers[modal])draw(s,modal,a)
 connect(s,modal)
 if(ani)s.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:300,easing:'ease-out'})
 s.querySelector('button')?.focus({preventScroll:true})
}
function profile(p){
 const sc=scroller(p,56,548)
 // Keep the 44px row spacing where the two profile frames meet.
 const offset=562-56+44-93
 for(const a of layers[7]){
  if(a[1]<56||a[1]>=604)draw(p,7,a)
  else if(a[1]<600)draw(sc,7,a,-56)
 }
 for(const a of layers[8])if(a[1]>=80&&a[1]<604)draw(sc,8,a,offset)
 box(sc,'div',0,offset+603,1,1)
 connect(p,7,(_,y)=>y>=604)
 connect(sc,8,(_,y)=>y<604,offset)
 hit(p,'설정',300,6,44,44)
 for(const [i,name] of ['작성한 글','받은 좋아요','스크랩'].entries())hit(sc,name,16+109*i,102,109,68,()=>go(i===2?16:24,'LEFT'))
 for(let i=0;i<3;i++)hit(sc,'환경 설정 '+(i+1),16+109*i,221,109,85)
 ;[24,2,15,16].forEach((id,i)=>hit(sc,['내가 작성한 글','댓글 단 글','좋아요 누른 글','스크랩한 글'][i],16,360+i*44,328,44,()=>go(id,'LEFT')))
 for(const a of layers[8])if(a[4]==='t'&&[189,233,321,365,461,505,549].includes(a[1])){
  const dest={233:23,321:'orderDetail'}[a[1]]
  hit(sc,a[5],16,a[1]+offset-13,328,44,dest?()=>go(dest,'LEFT'):null)
 }
 sc.scrollTop=scrollYLocal
}

function cart(p){
 const sc=scroller(p,121,427), count=selected.filter(Boolean).length
 const id=count?3:4
 for(const a of layers[id]){
  const [x,y,w,h,t,v]=a
  if(y<121){
   if(y===60)draw(p,count===2?3:4,a)
   else if(x===44)draw(p,id,[x,y,115,h,t,'전체 선택 ('+count+'/2)',14,500,'#14121b'])
   else draw(p,id,a)
  }else if(y<213)draw(sc,selected[0]?3:4,a,-121)
  else if(y>=548&&!(y===565||v==='0원'||v==='119,200원')&&(x===0||y===569||y===563||y===605||y===620))draw(p,id,a)
 }
 label(p,money(total()),110,565,202,24,'font-size:20px;font-weight:700;justify-content:end')
 hit(p,'뒤로가기',16,6,44,44,back)
 hit(p,'전체 선택',16,60,220,44,()=>{selected.fill(count!==2);render()})
 hit(p,'선택 삭제',280,60,64,44)
 hit(sc,'상품 상세',48,18,260,64,()=>go(23,'LEFT'))
 hit(sc,'상품 삭제',316,28,28,44)
 sprite(sc,26,48,435,64,64,16,170)
 label(sc,'LAYSHIFT',120,449,150,14,'font-size:12px;color:#6b6f7c')
 label(sc,'케이블 정리 모듈',120,467,200,19,'font-size:16px;font-weight:500')
 sprite(sc,selected[1]?3:4,16,445,24,44,16,149)
 selected.forEach((_,i)=>hit(sc,['받침대 선택','케이블 선택'][i],8,28+i*417,36,44,()=>{selected[i]=!selected[i];render()}))
 items.forEach(({opt,q},i)=>{
  const y=[92,232,509][i]
  box(sc,'div',16,y,328,84,'background:#f0f2f6;border-radius:8px')
  label(sc,i===2?'블랙 / 기본형':(opt%2?'블랙':'월넛')+' / '+(opt>=30?'오픈형':'서랍형')+' 모듈',28,y+14,230,17,'font-weight:500')
  sprite(sc,3,312,y+12,20,20,312,225)
  hit(sc,'옵션 삭제',300,y,44,44)
  box(sc,'div',28,y+40,104,32,'background:white;border-radius:6px;border:1px solid #dce1eb')
  label(sc,String(q),64,y+40,32,32,'justify-content:center')
  for(const delta of [-1,1]){
   const x=delta===1?97:29
   sprite(sc,3,x,y+40,36,32,x,253)
   hit(sc,delta===1?'수량 증가':'수량 감소',x,y+40,36,32,b=>{
    if(q+delta<1||q+delta>99)return flash(b)
    items[i].q+=delta;render()
   })
  }
  if(opt<30&&q===1)label(sc,'59,000원',213,y+49,49,14,'font-size:12px;text-decoration:line-through;color:#6b6f7c')
  label(sc,money(price(i)),145,y+47,187,19,'justify-content:end;font-size:16px;font-weight:500')
  if(i<2){
   label(sc,'옵션 변경',28,y+98,90,17,'text-decoration:underline;color:#6b6f7c')
   hit(sc,'옵션 변경',16,y+84,328,44,()=>{editing=i;go(opt,'TOP')})
  }
 })
 label(sc,'상품 합계',16,378,100,17,'color:#6b6f7c')
 label(sc,money(subtotal()),144,377,200,19,'font-size:16px;justify-content:end;font-weight:500')
 box(sc,'div',16,416,328,1,'background:#dce1eb')
 box(sc,'div',0,616,1,1)
 sc.scrollTop=scrollYLocal
 for(const [n,y] of [['결제 금액 상세',557],['주문하기',605]])hit(p,n,16,y,328,44,count?()=>go(27,'TOP'):null)
}
function commentPage(p){
 const sc=scroller(p,104,488)
 for(const a of layers[page]){
  const y=a[1]
  if(y<104||y>=592&&!(y===603||y===657))draw(p,page,a)
  else if(!folded||y<220||y>=526)draw(sc,page,a,-104-(folded&&y>=526?300:0))
 }
 connect(p,page)
 const y=folded?110:410
 box(sc,'div',48,y,200,40,'background:white')
 hit(sc,folded?'답글 펼치기':'답글 접기',48,y,102,40,()=>{folded=!folded;render()}).textContent=folded?'답글 3개 보기':'답글 3개 접기'
 const field=box(p,'input',16,605,280,44)
 field.placeholder='댓글을 입력하세요'
 hit(sc,'답글 달기',48,82,96,32,()=>field.focus())
 if(!folded)for(const top of [160,251,342]){
  hit(sc,'답글 달기',88,top+20,88,32,()=>field.focus())
  const heart=hit(sc,'답글 좋아요',296,top-18,40,40,b=>{
   b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))
  })
  heart.className='reply-like'
  heart.setAttribute('aria-pressed','false')
 }
 if(reply)label(sc,reply,16,y+180,328,68,'white-space:normal;overflow-wrap:anywhere;background:#f0f2f6;border-radius:8px;padding:12px;overflow:auto')
 function send(b){
  if(!field.value.trim())return flash(b)
  reply=field.value.trim();render()
  app.querySelector('.scroll').scrollTop=999
 }
 hit(p,'댓글 전송',304,605,40,44,send)
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)send(field)}
 sc.scrollTop=scrollYLocal
}

function feed(p){
 const sc=scroller(p,162,442)
 for(const el of [...p.children]){
  if(el===sc)continue
  const y=parseInt(el.style.top)
  if(y===540){el.style.zIndex=el.tagName==='BUTTON'?4:3;continue}
  if(y>=162&&y<604){
   el.style.top=y-162+'px'
   sc.append(el)
  }
 }
 for(const a of layers[20])if(a[1]>=175&&a[1]<300)draw(sc,20,a,304)
 hit(sc,'Q&A 게시글',16,476,328,80)
 hit(sc,'게시글 메뉴',310,476,34,40)
 box(sc,'div',0,580,1,1)
 sc.scrollTop=scrollYLocal
}
let query=''
function search(p){
 const field=box(p,'input',54,66,282,40,'border:none;padding-left:3px')
 field.className='post-search'
 field.placeholder='게시물 검색'
 field.value=query
 const content=[...p.children].filter(el=>parseInt(el.style.top)>110)
 const message=label(p,'검색 결과가 없습니다',0,180,360,44,'justify-content:center;color:#6b6f7c')
 const update=()=>{
  query=field.value
  const terms=query.trim().toLowerCase().split(/\s+/)
  const match=from=>terms.every(term=>from.toLowerCase().includes(term))
  const first=match('책상정리러 데스크 셋업 우드톤 데스크 테리어 해봤어요 이번에 T1이랑 콜라보한 제품이 나왔더라고요')
  const second=match('모시모시대전 데스크 테리어 팁 오늘은 와이어 프레임에 대해 알아보아요')
  for(const el of content){
   const lower=parseInt(el.style.top)>475
   el.style.visibility=(lower?second:first)?'visible':'hidden'
   el.style.transform=lower&&!first?'translateY(-350px)':''
  }
  message.style.visibility=first||second?'hidden':'visible'
 }
 field.oninput=update
 update()
}
let quantity=1, order, orderNumber=0
function confirmOrder(direct){
 const stand=direct||selected[0], cable=!direct&&selected[1]
 const title=stand?'모듈형 모니터 받침대'+(cable?' 외 1종':''):'케이블 정리 모듈'
 const details=direct
  ? (option%2?'블랙':'월넛')+' / '+(option>=30?'오픈형':'서랍형')+' 모듈 · '+quantity+'개'
  : [stand&&'받침대 '+(items[0].q+items[1].q)+'개',cable&&'케이블 정리 모듈 '+items[2].q+'개'].filter(Boolean).join(' · ')
 order={title,details,stand,amount:money(direct?quantity*(option>=30?49000:53100):total())}
 go('payment','LEFT')
}
function payment(p,done){
 const {title,details,stand,amount}=order
 const center='justify-content:center;',right='justify-content:end;',muted='color:#6b6f7c;'
 const heading='font-size:16px;font-weight:700;'
 label(p,done?'결제 완료':'결제 확인',60,0,240,56,center+'font-size:18px;font-weight:700')
 if(!done){
  sprite(p,26,16,6,44,44)
  hit(p,'뒤로가기',16,6,44,44,back)
  label(p,'배송지',16,80,328,20,heading)
  label(p,'이주원   010-****-1234',16,116,328,20,'font-size:15px;font-weight:500')
  label(p,'서울특별시 중구 세종대로 110',16,144,328,18,muted)
  hit(p,'배송지',16,68,328,108)
  box(p,'div',16,188,328,1,'background:#dce1eb')
  label(p,'주문 상품',16,212,328,20,heading)
  sprite(p,26,16,250,64,64,16,stand?82:170)
  label(p,title,92,258,252,20,'font-size:16px;font-weight:500')
  label(p,details,92,286,252,18,muted)
  label(p,'결제 수단',16,350,328,20,heading)
  box(p,'div',16,386,328,64,'background:#d6f8eb;border-radius:10px')
  label(p,'신용카드',32,386,142,64,'font-size:16px;font-weight:500')
  label(p,'••••  0428',184,386,144,64,right+'font-size:15px')
  const method=hit(p,'결제 수단',16,386,328,64)
  hit(p,'결제 수단 제목',16,342,328,44,()=>flash(method))
  label(p,'최종 결제 금액',16,486,150,30,'font-size:16px;font-weight:500')
  label(p,amount,166,486,178,30,right+'font-size:22px;font-weight:700')
  label(p,'결제 시 주문 내용 확인 및 구매에 동의합니다.',16,550,328,18,center+muted+'font-size:13px')
 }else{
  label(p,'✓',144,96,72,72,center+'border-radius:50%;background:#00e693;font:bold 40px Arial')
  label(p,'결제가 완료되었어요',16,192,328,28,center+'font-size:22px;font-weight:700')
  label(p,'주문하신 상품을 준비할게요.',16,232,328,20,center+muted+'font-size:15px')
  const card=box(p,'div',16,304,328,212,'background:#f0f2f6;border-radius:10px')
  label(card,'주문번호',16,20,296,16,muted+'font-size:13px')
  label(card,order.number,16,44,296,20,'font-size:16px;font-weight:500')
  box(card,'div',16,84,296,1,'background:#dce1eb')
  ;[['주문 상품',title],['결제 수단','신용카드  •••• 0428'],['결제 금액',amount]].forEach(([key,value],i)=>{
   label(card,key,16,104+i*34,80,18,muted)
   label(card,value,96,104+i*34,216,18,right+'font-weight:500')
  })
 }
 const action=done?'홈으로 돌아가기':amount+' 결제하기'
 const button=hit(p,action,16,588,328,48,()=>{
  if(done)return go(1,'DISSOLVE')
  const date=new Date().toLocaleDateString('sv-SE').replaceAll('-','')
  order.number='LS-'+date+'-'+String(++orderNumber).padStart(3,'0')
  stack.length=0
  go('complete','DISSOLVE')
 })
 button.textContent=action
 button.style.cssText+=';background:#00e693;font-weight:600;font-size:16px'
}
function checkout(p){
 const unit=option>=30?49000:53100
 const discountPerItem=option>=30?0:5900
 sprite(p,26,16,6,44,44)
 hit(p,'뒤로가기',16,6,44,44,back)
 label(p,'주문서',60,0,240,56,'justify-content:center;font-size:18px;font-weight:700')
 label(p,'주문 상품',16,76,328,24,'font-size:16px;font-weight:600')
 sprite(p,26,16,116,64,64,16,82)
 label(p,'LAYSHIFT',92,116,230,15,'font-size:12px;color:#6b6f7c')
 label(p,'모듈형 모니터 받침대',92,136,240,21,'font-size:16px;font-weight:600')
 label(p,(option%2?'블랙':'월넛')+' / '+(option>=30?'오픈형':'서랍형')+' 모듈',92,161,240,19,'color:#6b6f7c')
 box(p,'div',16,200,328,64,'background:#f0f2f6;border-radius:8px')
 box(p,'div',28,215,112,34,'background:white;border:1px solid #dce1eb;border-radius:6px')
 const count=label(p,'',64,215,40,34,'justify-content:center;font-weight:500')
 const less=hit(p,'수량 감소',28,215,36,34,()=>update(-1))
 const more=hit(p,'수량 증가',104,215,36,34,()=>update(1))
 less.textContent='−'
 more.textContent='+'
 const amount=label(p,'',144,215,188,34,'justify-content:end;font-weight:600;font-size:16px')
 label(p,'결제 금액',16,300,328,24,'font-weight:600;font-size:16px')
 const rows=['상품 금액','상품 할인 금액','배송비'].map((name,i)=>{
  const y=342+i*34
  label(p,name,16,y,145,22)
  return label(p,'0원',164,y,180,22,'justify-content:end')
 })
 box(p,'div',16,454,328,1,'background:#dce1eb')
 label(p,'총 결제 금액',16,473,140,30,'font-size:16px;font-weight:600')
 const sum=label(p,'',156,473,188,30,'justify-content:end;font-size:22px;font-weight:700')
 sum.setAttribute('aria-live','polite')
 const pay=hit(p,'결제 단계로 이동',16,588,328,48,()=>confirmOrder(true))
 pay.textContent='결제 단계로 이동'
 pay.style.cssText+=';background:#00e693;font-weight:600;font-size:16px'
 function update(delta){
  quantity+=delta
  less.disabled=quantity<=1
  more.disabled=quantity>=99
  count.textContent=quantity
  rows[0].textContent=money((unit+discountPerItem)*quantity)
  rows[1].textContent=money(-discountPerItem*quantity||0)
  amount.textContent=sum.textContent=money(unit*quantity)
 }
 update(0)
}
let shopState={query:'',category:0,slide:0}
function shopping(p){
 const state=shopState
 const names=['모듈형 모니터 받침대','케이블 정리 모듈']
 const prices=['53,100원','17,100원']
 const open=i=>i===0?()=>go(23,'LEFT'):null
 for(const a of layers[22])if(a[1]>=604||a[0]===300&&a[1]===6)draw(p,22,a)
 connect(p,22,(_,y)=>y<56||y>=604)
 sprite(p,26,16,6,44,44)
 hit(p,'뒤로가기',16,6,44,44,back)
 label(p,'쇼핑',60,0,240,56,'justify-content:center;font-size:18px;font-weight:700')
 const sc=scroller(p,56,548)
 const field=box(sc,'input',16,8,328,44,'background:#f3f5f7;border:0;padding-left:44px;font-size:15px')
 field.type='search'
 field.className='post-search'
 field.placeholder='상품이나 브랜드 검색'
 field.value=state.query
 box(sc,'div',31,23,13,13).className='magnifier'
 const slides=[
  [1,230,174,'차분한 우드톤 데스크','공간을 넓히는 모니터 받침대'],
  [23,68,220,'책상 위에 더 넓은 공간','모듈형 받침대로 완성하는 나만의 책상'],
  [0,134,398,'내추럴 우드 셋업','사진 속 상품을 만나보세요']
 ]
 function photo(parent,i,x,y,w,h){
  box(parent,'div',x,y,w,h,'border-radius:9px;background:center/cover url(assets/shop-'+i+'.png)')
 }
 const hero=box(sc,'div',16,64,328,176,'overflow:hidden;border-radius:12px;background:#14121b')
 function banner(){
  hero.replaceChildren()
  const [id,y,h,title,desc]=slides[state.slide]
  sprite(hero,id,0,Math.floor((176-h)/2),328,h,16,y)
  box(hero,'div',0,0,328,176,'background:linear-gradient(transparent,#000c)')
  label(hero,'에디터 추천',14,14,82,26,'background:#00e693;border-radius:16px;justify-content:center;font-size:13px')
  label(hero,title,16,103,294,28,'color:white;font-size:21px;font-weight:700')
  label(hero,desc,16,136,244,20,'color:white;font-size:13px')
  hit(hero,title,0,0,328,176,state.slide===2?()=>sc.scrollTo({top:578,behavior:'smooth'}):open(0))
  const next=hit(hero,'다음 배너',264,133,50,26,()=>{state.slide=(state.slide+1)%3;banner()})
  next.style.cssText+=';border-radius:16px;background:#14121b;color:white;font-size:13px'
  next.textContent=(state.slide+1)+' / 3'
 }
 banner()
 const results=box(sc,'div',16,313,328,226)
 const tabs=['전체','받침대','수납·정리','액세서리'].map((name,i)=>{
  const b=hit(sc,name,[16,78,154,250][i],258,[54,68,88,94][i],34,()=>{state.category=i;filter()})
  b.className='shop-tab';b.textContent=name
  return b
 })
 function filter(){
  results.replaceChildren()
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(state.category===i)))
  const terms=state.query.trim().toLowerCase().split(/\s+/)
  const ids=[0,1].filter(i=>(!state.category||i===Math.min(state.category-1,1))&&terms.every(t=>('layshift 레이시프트 '+names[i]).includes(t)))
  label(results,state.query.trim()?'검색 결과 '+ids.length:'오늘의 추천 상품',0,0,240,22,'font-size:18px;font-weight:700')
  const reset=hit(results,'전체 보기',254,-4,74,32,()=>{field.value=state.query='';state.category=0;filter()})
  reset.style.cssText+=';color:#666b78;font-size:13px;text-align:right'
  reset.textContent='전체 보기'
  if(!ids.length)label(results,'검색 결과가 없습니다',0,80,328,44,'justify-content:center;color:#666b78')
  ids.forEach((i,index)=>{
   const x=index*170
   photo(results,i,x,39,158,122)
   label(results,names[i],x,171,158,18)
   label(results,'10%',x,193,38,20,'color:#00865a;font-weight:700;font-size:15px')
   label(results,prices[i],x+38,193,120,20,'font-weight:700;font-size:15px')
   hit(results,names[i],x,39,158,178,open(i))
  })
 }
 field.oninput=()=>{state.query=field.value;filter()}
 filter()
 box(sc,'div',0,556,360,8,'background:#f3f5f7')
 const lower=box(sc,'div',0,590,360,536)
 label(lower,'사진 속 상품 찾기',16,0,328,24,'font-size:20px;font-weight:700')
 label(lower,'사진의 번호와 같은 상품을 확인해 보세요.',16,34,328,18,'color:#666b78')
 sprite(lower,0,16,70,328,270,16,198).style.borderRadius='12px'
 label(lower,'내추럴 우드 셋업',16,360,240,22,'font-size:17px;font-weight:700')
 label(lower,'상품 2개',290,364,54,16,'font-size:13px;color:#666b78')
 names.forEach((name,i)=>{
  const y=396+i*62
  const dot=hit(lower,name+' 위치',i?236:183,i?260:169,26,26,open(i))
  dot.style.cssText+=';background:#00e693;border-radius:50%;border:2px solid white;font-weight:700'
  dot.textContent=i+1
  photo(lower,i,16,y,54,54)
  label(lower,i+1,82,y+3,18,18,'color:#00865a;font-weight:700')
  label(lower,name,100,y+3,170,18)
  label(lower,prices[i],100,y+27,170,20,'font-weight:700;font-size:15px')
  label(lower,'상세 보기',270,y+12,74,30,'justify-content:center;background:#d6f8eb;border-radius:16px;font-size:13px')
  hit(lower,name+' 상세 보기',16,y,328,54,open(i))
 })
 sc.scrollTop=scrollYLocal
}
function render(ani){
 modal=0
 const p=document.createElement('section')
 app.replaceChildren(p)
 if(page==='checkout')checkout(p)
 else if(page==='payment'||page==='complete')payment(p,page==='complete')
 else if(page==='orderDetail'){
  // Show the sample order independently of the current cart.
  for(const a of layers[26]){
   if(a[1]>=588)continue
   if(a[4]==='t'&&a[5]==='결제 예정 금액')label(p,'결제 금액',16,409,140,20,'font-size:16px;font-weight:500')
   else if(a[4]==='i')draw(p,26,a)
   else draw(p,page,a)
  }
  hit(p,'뒤로가기',16,6,44,44,back)
 }
 else if(page===22)shopping(p)
 else if(page===7)profile(p)
 else if(page===3||page===4)cart(p)
 else if(comments.includes(page))commentPage(p)
 else{
  const fullFeed=[1,15,16].includes(page)
  for(const a of layers[page]){
   // Use the unobstructed category card instead of the menu under the floating button.
   if(fullFeed && ((a[1]>=529 && a[1]<604 && a[1]!==540)||a[1]>=643))continue
   draw(p,page,a)
  }
  if(fullFeed)for(const a of layers[21])if(a[1]>=176&&a[1]<300)draw(p,21,a,353)
  connect(p,page)
  if(homes.includes(page)){
   hit(p,'글쓰기',296,540,48,48)
   hit(p,'더보기',310,176,34,40)
   if(page===20||page===21)hit(p,'게시글 보기',16,220,328,70)
   if(fullFeed){
    hit(p,'다음 게시글',16,520,328,80)
    hit(p,'게시글 메뉴',316,529,28,40)
    feed(p)
   }
  }
  if(page>=9&&page<=14){
   hit(p,'알림 설정',300,6,44,44)
   if(page===13)hit(p,'읽은 알림 비우기',290,108,56,32,()=>go(14,'DISSOLVE')).textContent='비우기'
   if(page===14)[9,10,11,12].forEach((id,i)=>hit(p,['전체','커뮤니티','쇼핑','서비스'][i],16+82*i,56,82,44,()=>go(id,'DISSOLVE')))
   for(const a of layers[page])if(a[4]==='t'&&/배송이 시작|약관이 변경/.test(a[5]))hit(p,a[5],16,a[1]-10,328,72)
  }
  if(page===24)hit(p,'게시글 메뉴',312,74,32,40)
  if(page===25){
   hit(p,'게시글 메뉴',310,128,34,42)
   hit(p,'게시글 메뉴',310,480,34,42)
   hit(p,'두 번째 검색 결과',16,480,288,90)
   search(p)
  }
  if(page===23){
   for(let i=0;i<4;i++){
    const x=i%2?184:16,y=i<2?411:485
    const active=i<2?option%2===i:(option>=30)===(i===3)
    const b=hit(p,['월넛','블랙','서랍형 모듈','오픈형 모듈'][i],x,y,160,36,()=>go(i<2?option-option%2+i:28+option%2+(i-2)*2,'TOP'))
    b.textContent=b.ariaLabel
    b.style.cssText+=active?';background:#00e693;font-weight:500':';background:white;border:1px solid #dce1eb;color:#6b6f7c'
   }
   label(p,option>=30?'49,000원':'53,100원',16,350,180,30,'background:white;font-size:16px;font-weight:500')
  }
  if(page===26)hit(p,'주문하기',16,588,328,48,total()?()=>confirmOrder(false):null)
 }
 if(ani)p.animate(ani==='DISSOLVE'?[{opacity:0},{opacity:1}]:[{transform:'translateX('+(ani==='RIGHT'?'-':'')+'100%)'},{transform:'none'}],{duration:ani==='DISSOLVE'?100:250,easing:'ease-out'})
}
document.onkeydown=e=>{if(e.key==='Escape'&&(modal||stack.length))back()}
render()
