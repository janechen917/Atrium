// C02 首页封面。与首页预览共用 680 × 260 的画布和右侧裁切位置。
const editorialCovers = (() => {
 const line=(d,c,w=1)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"')
 const group=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>'
 const paper=c=>path('M0 0H680V260H0Z',c)
 const birds=(x,y,c)=>group('translate('+x+' '+y+')',line('M0 5q6 -3 11 3q4 -9 13 -8M36 21q5 -3 9 2q4 -7 11 -6M-15 29q4 -2 8 2q3 -5 8 -5',c,1.8))
 const light='#fff7df'
 const pine=(x,y,h,c)=>group('translate('+x+' '+y+') scale('+h/80+')',path('M0 -80L-9 -55L-4 -58L-13 -43L-7 -46L-18 -27L-9 -31L-23 -8L-2 -12V0H2V-11L22 -8L9 -29L19 -25L7 -46L15 -41L5 -59L9 -54Z',c))
 const sea=()=>paper('#e9e6d5')+circ(389,91,54,'#e6aa53')+
   path('M0 168L250 123L286 137L349 111L402 151L478 129L551 160H0Z','#a1b7ad')+
   path('M0 146H680V260H0Z','#52868a')+
   many(52,i=>line('M'+(145+i*79%510)+' '+(150+i*31%109)+'l'+(4+i*17%67)+' -1',i%3?'#9cbeb1':'#2d676e',1.6))+
   many(8,i=>line('M'+(354+i*13%42)+' '+(148+i*6)+'h'+(40-i*4),light,2))+
   path('M387 260L442 231L420 221L479 203L493 176L555 149L585 123L680 102V260Z','#233e46')+
   path('M449 216L501 175L529 165L601 125L657 109L686 124L612 153L632 165L548 176Z','#68836c')+
   path('M565 260L596 220L572 208L636 174L680 169V260Z','#152f39')+
   path('M510 169L522 59H544L556 159Z',light)+path('M522 59H544L556 159L541 163L536 59Z','#d6c7a9')+
   path('M518 92H548L551 114H515Z M516 62V55H550V62Z M513 36L533 21L553 36Z','#aa402a')+
   path('M519 36H547V55H519ZM527 164V145Q533 138 539 145V162Z','#233e46')+
   path('M522 40H528V51H522ZM531 40H537V51H531Z','#ffd782')+
   line('M513 54V45H553V54M533 23V12M532 73V80M530 124V132','#263d42',2)+
   path('M563 152V128H603V144Z',light)+path('M555 130L568 114H595L608 130Z','#ab442f')+
   birds(430,40,'#29454a')+path('M340 193h24l-6 5h-14ZM365 217h17l-4 4h-11Z','#20383c')+path('M354 191v-29l-13 29Z',light)
 const arcade=()=>paper('#f0cf99')+
   path('M162 0H680V260H162Z','#d68a57')+
   path('M315 260V125a143 143 0 0 1 286 0V260Z','#9c4631')+
   path('M346 260V125a128 128 0 0 1 256 0V260Z','#f4d8ad')+
   path('M391 225V127a88 88 0 0 1 176 0V225Z','#b86740')+
   path('M409 225V127a79 79 0 0 1 158 0V225Z','#97b4af')+
   circ(507,104,29,'#fff3c6')+
   path('M409 172Q462 115 497 154Q545 137 567 121V222H409Z','#567e76')+
   path('M409 168H567V222H409Z','#31646a')+
   many(7,i=>line('M'+(449+(i*37)%62)+' '+(172+i*6)+'h'+(28-i*3),'#b8cec0',1.4))+
   path('M175 260L393 211H567L463 260Z','#f9dfac')+path('M529 260L607 207H680V260Z','#8d402e')+
   path('M601 0H633V211L601 230Z','#efb76d')+path('M633 0H680V214L633 211Z','#753825')+
   many(4,i=>path('M'+(430+i*36)+' 211l-'+(130-i*25)+' 49h17l'+(129-i*25)+' -49Z','#b8744b55'))+
   group('translate(581 215)',many(10,i=>group('rotate('+(-65+i*14)+')',path('M0 0Q-19 -52 0 -'+(57+i*19%56)+'Q12 -26 0 0',i%2?'#315340':'#526944')))+
    path('M-19 -20H19L12 12Q0 17 -12 12Z','#9b442b')+path('M-22 -25H22V-17H-22Z','#ce663c')+line('M-13 -13L-10 8','#e6935f',3))
 const desk=()=>{
   const ink='#52372b'
   return paper('#efe2cb')+path('M98 260L530 0H680V72L350 260Z','#fff4d8')+
    path('M508 0H545L171 260H133ZM615 0H646L312 260H279Z','#e8d3b6')+
    group('translate(440 145) rotate(-12)',
      path('M-117 -71H117V87H-117Z','#683e32')+path('M-111 -76H112V81H-111Z','#bc7048')+
      path('M0 -68Q-32 -91 -108 -82V72Q-40 60 0 78Q36 61 108 72V-82Q49 -90 0 -68Z','#fffaf0')+
      path('M0 -68Q10 -78 29 -79L12 72L0 78Z','#f0dfc2')+
      line('M0 -67V77','#b59877',1.5)+
      many(12,i=>line('M-96 '+(-60+i*10)+'q44 -5 81 9',i===0?'#9d4c30':'#cab497',i===0?4:1.1))+
      many(7,i=>line('M18 '+(-9+i*11)+'q34 -8 75 -6','#bcab91',1.2))+
      path('M22 -25L56 -56L72 -44L90 -64V-31Z','#587867')+circ(40,-58,9,'#c97046')+
      path('M62 69H72V107L67 102L62 107Z','#9f3c27'))+
    group('translate(589 57) rotate(23)',circ(4,7,53,'#b9997280')+circ(0,0,51,'#fffaea')+
      line('M31 -9Q63 -13 58 4Q55 15 31 9','#d5b990',9)+circ(0,0,41,'#ead7af')+circ(0,0,37,ink)+
      circ(1,0,30,'#985734')+line('M-16 15C-43 -5 -5 -36 6 -14C26 -28 37 2 1 19Q-34 0 -13 -9Q-6 -11 2 0Q17 -15 16 0Q15 7 0 13','#f7dbab',3))+
    group('translate(613 171) rotate(26)',path('M-6 -56H6V50L0 66L-6 50Z','#28463d')+path('M-6 50H6L0 66Z','#bd8843')+line('M-4 -37H4M0 -50V-23','#dfbd73',2))
 }
 const inkLake=id=>gradient(id,['#d4ded6','#faf8f2','#c1ccc2'])+paper('url(#'+id+')')+
   circ(468,79,40,'#b74432')+
   many(4,i=>{
    const d=many(74,j=>'L'+(j*10)+' '+(104+i*26+Math.sin(j*.24+i*3)*28+Math.cos(j*.59+i)*7+Math.sin(j*47)*3))
    return path('M0 213'+d+'V220H0Z',['#bcc9bd','#9caea6','#758f8a','#526e68'][i])
   })+
   path('M0 170H680V260H0Z','#e7ebe2')+
   many(46,i=>line('M'+(215+(i*113)%392)+' '+(173+(i*23)%86)+'h'+(8+i*17%51),'#afbfb6',.85))+
   path('M680 106Q617 153 569 175L532 184L574 190L529 201L447 219L680 230Z','#395052')+
   many(18,i=>pine(560+i*8,184-i*2,17+(i*29)%25+i*3.7,'#395052'))+
   path('M0 149Q278 144 369 190H0Z M378 199h59l-13 5h-36Z','#243c3a')+
   line('M406 198Q412 175 418 198M410 185l-17 20','#243c3a',2)+circ(412,182,4,'#243c3a')+
   path('M403 182l9 -8 9 8Z','#a45232')+birds(355,45,'#395052')
 const citrus=()=>{
   const leaf=(x,y,angle,length,c)=>group('translate('+x+' '+y+') rotate('+angle+') scale('+length/100+')',
     path('M0 0Q30 -43 100 0Q48 39 0 0Z',c)+line('M0 0Q37 -6 90 0','#cbc29a',1.3)+many(5,i=>line('M'+(18+i*12)+' -2l15 -12','#d6ce9c88')))
   const fruit=(x,y,r)=>group('translate('+x+' '+y+') scale('+r/44+')',
     circ(0,0,44,'#dc6b27')+path('M-40 18Q16 54 28 -34A44 44 0 0 1 -40 18','#b6381b')+
     many(48,i=>circ(Math.sin(i*7)*32,Math.cos(i*17)*Math.sqrt(1200-Math.sin(i*7)**2*1000),i%2?.8:1.5,'#ffd28e77'))+
     path('M-11 -41L-4 -43L0 -49L5 -44L15 -42L5 -39L-3 -34L-3 -40Z','#334e32'))
   return paper('#f3ead2')+circ(471,125,123,'#eee0bf')+
     line('M715 -6Q505 44 316 216M486 89Q428 48 346 47M557 50Q587 125 662 213M436 124L460 192','#705337',5)+
     leaf(426,134,165,127,'#335743')+leaf(455,107,204,131,'#658056')+leaf(524,71,242,101,'#375a41')+
     leaf(594,40,15,121,'#41613c')+leaf(611,144,81,123,'#637544')+leaf(596,126,144,134,'#294637')+
     leaf(377,166,106,108,'#59704b')+leaf(430,65,219,115,'#214f3d')+fruit(468,189,56)+fruit(559,114,46)+fruit(374,96,39)+
     leaf(490,91,129,107,'#234c3d')+leaf(563,66,-25,108,'#627443')+leaf(584,112,33,118,'#244433')+
     many(3,i=>group('translate('+(316+i*145)+' '+[171,66,196][i]+')',many(5,j=>group('rotate('+j*72+')',circ(0,8,6,'#fffaf0')))+circ(0,0,4,'#de993f')))
 }
 const tram=id=>gradient(id,['#26384f','#806074','#ed9a64'])+paper('url(#'+id+')')+circ(468,77,37,'#ffe3af')+
   many(44,i=>circ((i*139)%680,(i*23)%87,i%3===0?1.2:.65,'#fff5cd'))+
   many(21,i=>{
    const h=30+i*67%64
    return group('translate('+(99+i*29)+' '+(185-h)+')',path('M0 0H31V110H0Z',i%2?'#303849':'#475065')+
     many(10,j=>path('M'+(4+j%3*9)+' '+(8+Math.floor(j/3)*12)+'h4v6h-4Z',(i+j)%3?'#252e3b':'#f4b679')))
   })+path('M0 184H680V260H0Z','#242b39')+
   line('M180 28L682 87M303 73L692 20M331 260L520 186M612 260L549 186','#b2978d',1.6)+
   line('M625 14V234M625 38H566V47M432 92L476 66L512 90M275 34V222','#1a2433',4)+
   circ(566,50,8,'#ffdf9e')+circ(566,50,19,'#ffd89a2d')+
   path('M314 136L436 91H535Q550 91 550 110V216H440L314 189Z','#b54731')+
   path('M314 136L439 91V216L314 189Z','#723335')+
   many(6,i=>path('M'+(318+i*20)+' '+(141-i*6)+'l14 -4v'+(25+i*4)+'h-14Z','#ffc97f'))+
   path('M442 105H541V157H442Z M314 176L439 174H550V187H439L314 181Z','#ffe2a7')+
   path('M449 111H535V150H449Z M442 216H548V226H442Z','#243245')+
   line('M492 108V153','#ffd595',4)+circ(461,189,8,'#ffebad')+circ(529,189,8,'#ffebad')+
   many(9,i=>line('M'+(420+i*11)+' '+(232+i*11%25)+'h'+(6+i*3),'#c9886e',1.8))
 return [['山湖落日',id=>scenery('editorial',id)],['海角灯塔',sea],['南方回廊',arcade],['午后书桌',desk],['烟雨孤舟',inkLake],['橘子季节',citrus],['暮色电车',tram]]
})()
