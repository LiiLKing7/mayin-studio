const fs=require('fs'),{Resvg}=require('@resvg/resvg-js'),{zipSync,strToU8}=require('fflate'),z=require('zlib'),assert=require('assert')
const out='../',K='#211f23',W='#fff',G='#e9e8e7',N=96,T=4.8,pi=Math.PI
const n=x=>Math.round(x*100)/100,cl=x=>Math.max(0,Math.min(1,x)),sin=x=>Math.sin(2*pi*x),ease=x=>(1-Math.cos(pi*cl(x)))/2
let t,attrs,stats={maxReach:0,frames:0}
function g(type,v,body){
let val=v.map(n).join(' '),key=attrs.length
attrs.push([type,val])
return '<g '+(type==='opacity'?'opacity="'+val+'"':'transform="'+type+'('+val+')"')+'><!--@'+key+'-->'+body+'</g>'
}
const m=(x,y,b)=>g('translate',[x,y],b),r=(a,b,x=0,y=0)=>g('rotate',[a,x,y],b),s=(x,y,b)=>g('scale',[x,y],b),f=(opacity,b)=>g('opacity',[cl(opacity)],b)
const p=(d,fill='none',w=2.5,c=K)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>',line=(d,w=2.5,c=K)=>p(d,'none',w,c),black=d=>p(d,K,1.6),white=d=>p(d,W)
const dot=(x,y,a,c=K,b=a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>',circle=(x,y,a,c=W,w=2.6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+c+'" stroke="'+K+'" stroke-width="'+w+'"/>'
const box=(x,y,w,h,rad=4,c=W,sw=2.6)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+c+'" stroke="'+K+'" stroke-width="'+sw+'"/>'
const pulse=(a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c)),wave=(h=1,lag=0)=>sin(t*h-lag),spark=(x,y,k=1)=>m(x,y,s(k,k,black('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10Z')))
const check=line('M-12 0L-4 8L13 -10',4,W),cross=line('M-9 -9L9 9M-9 9L9 -9',4,W)
const rays=line('M-17 -8L-24 -15M0 -13L1 -24M16 -7L25 -14',3)
const question=line('M-10 -8C-11 -25 15 -23 10 -8Q9 -4 1 0V5M1 15V16',3.5)
const paper=white('M-26 -35L9 -35L26 -18L25 35L-26 35Z')+line('M9 -35V-18H26M-15 -5H12M-15 6H9M-15 17H1',2.3)
function face(angle,mood,gaze=0){
let wink=1-.96*(pulse(.185,.198,.201,.22)+pulse(.725,.74,.744,.767))
let happy=mood==='happy',sad=mood==='sad'
return r(angle,
white('M92 98C78 85 73 108 91 117C102 144 132 151 147 138Q161 129 162 78L100 62Z')
+black('M89 101C65 48 97 23 137 39Q168 50 183 31C196 87 146 91 115 70Q108 95 89 101Z')
+line('M111 46Q119 45 131 49',1.7,'#706e70')+line('M84 103L89 108M136 100L139 114L133 115',2)
+m(0,103+gaze,s(1,wink,dot(121,0,2.7,K,4.4)+dot(149,1,2.7,K,4.1)))
+line(sad?'M112 94L124 89M145 90L155 95':happy?'M113 91Q118 87 124 91M145 91Q149 88 154 91':'M114 93L125 95M146 92L154 91',2.7)
+(happy?black('M119 121Q129 125 143 120Q134 139 119 121Z'):sad?line('M123 129Q132 120 141 129',2.6):line('M127 125L138 124',2.3))
+line('M106 111L104 115M111 112L110 115',1.4),121,140)
}
function body(head,mood,gaze,lean){
let dx=n(lean*1.23)
const cloth='M65 242Q50 242 50 213Q57 162 '+n(102+dx)+' 145L'+n(139+dx)+' 142Q'+n(171+dx)+' 141 '+n(178+dx)+' 166L179 242Z'
const j=attrs.length;attrs.push(['d',cloth])
return '<path d="'+cloth+'" fill="'+W+'" stroke="'+K+'" stroke-width="2.5"><!--@'+j+'--></path>'+r(lean,''
+white('M107 116L106 149L137 167L147 147L143 123Z')
+white('M103 139L94 151L119 178L136 164L153 176L149 143L138 160Z')
+black('M129 168L137 163L146 169L143 179L157 237H134L138 179Z')
+r(-lean*.7,line('M154 189L155 199',2))
+face(head,mood,gaze),135,225)
+white('M141 223Q152 224 158 222C166 219 175 222 179 225L197 236Q201 241 195 241L191 240Q190 244 183 242L180 241Q178 244 172 242L168 241Q166 244 158 242L141 242Z')
+line('M191 240L178 231M180 241L170 234M168 241L161 237',1.85)
+p('M50 213Q49 242 65 242H145L147 217Q119 212 82 211L90 187',W,2.6)
+line('M134 216L132 241M67 211L82 211',2)+dot(139,232,1.8)
}
// Local hand coordinates use the contact with the object as the origin.
// Each pose describes the back of the hand, then the object, then the visible fingers.
const skin=d=>p(d,W,2.05),crease=d=>line(d,1.8)
function pose(id){
let angle=0,base='',fingers='',offset=18
switch(id){
case '404':case 'notifications':case 'trash':case 'cart':case 'delivery':{
angle=({404:29,notifications:24,trash:30,cart:6,delivery:31})[id]
base='M-10 3Q-11 -7 -2 -6Q9 -6 10 3Q10 10 0 12Q-10 12 -10 3Z'
fingers=skin('M-13 -2Q-13 -9 -9 -10Q-6 -11 -5 -9Q-3 -15 2 -11Q6 -14 9 -9Q14 -10 15 -5L15 2Q14 7 9 5Q7 10 2 7Q-1 11 -5 7Q-11 11 -12 5Z')+crease('M-5 7L-6 -2M2 7L1 -4M9 5L8 -3')
break}
case 'mail':case 'payment':case 'download':case 'no-files':case 'coupon':case 'battery':{
angle=({mail:19,payment:14,download:24,'no-files':16,coupon:36,battery:16})[id]
base='M-12 0Q-12 -8 -6 -10L8 -13C13 -14 14 -9 10 -7L5 -5L13 -5Q19 -3 13 1L15 2Q17 6 11 8Q12 11 6 13Q-12 15 -12 0Z'
fingers=skin('M-12 1Q-12 -5 -6 -5L7 -7C14 -8 15 -2 10 0L1 4Q-1 9 -6 10')+crease('M-12 1L-10 6')
break}
case 'empty':case 'maintenance':case 'server':case 'support':case 'success':case 'favorites':case 'password':{
angle=({empty:21,maintenance:21,server:22,support:-22,success:22,favorites:28,password:15})[id]
base='M-12 2Q-10 -14 1 -11Q15 -9 12 4Q11 12 4 13Q-12 13 -12 2Z'
fingers=skin('M9 -11Q15 -12 16 -7Q17 -5 15 -3Q19 0 15 4Q17 9 12 10Q11 15 6 15L0 14Q-5 13 -2 9Q-8 7 -4 3Q-10 0 -6 -4Q-7 -10 -2 -10Z')+crease('M-6 -4L9 -5M-4 3L10 1M-2 9L8 8')+
skin('M-12 5Q-17 -6 -11 -12Q-8 -15 -4 -14L6 -13Q12 -11 9 -7L1 -6L-4 1')+crease('M-12 5Q-11 8 -8 9')
break}
case 'timeout':case 'denied':case 'offline':{
angle=({timeout:7,denied:19,offline:30})[id]
base='M-13 5Q-15 -6 -7 -8Q11 -13 12 -3L12 5Q11 13 2 13Q-10 13 -13 5Z'
fingers=skin('M-13 -3Q-13 -10 -9 -11Q-6 -13 -4 -10Q-1 -15 3 -11Q9 -13 10 -9Q15 -9 15 -3L14 1Q12 5 8 3Q4 7 1 4Q-4 8 -7 4Q-12 6 -13 -3Z')+crease('M-7 4L-7 -3M1 4L1 -4M8 3L8 -4')+skin('M-13 7Q-9 10 -4 8L6 5Q12 4 10 9L3 14L0 15')
break}
case 'error':{
angle=7
base='M-2 12Q-8 13 -15 6L-24 -4C-27 -9 -24 -12 -20 -9L-11 -3L-14 -22C-15 -28 -9 -29 -8 -23L-4 -10L-4 -29C-4 -35 2 -35 2 -30L3 -11L7 -26C9 -31 14 -29 13 -24L10 -7L16 -17C20 -22 24 -18 21 -13L15 3Q10 12 -2 12Z'
fingers=crease('M-10 0Q-4 1 -3 7M0 -3Q5 -5 9 -3')
break}
case 'upload':{
angle=20;offset=15
base='M-10 6Q-15 -2 -10 -8L-4 -15Q1 -18 1 -13L-2 -7L15 -15Q21 -18 22 -13Q28 -14 27 -10Q35 -11 31 -5L26 -1Q30 1 25 4L14 10Q0 16 -10 6Z'
fingers=crease('M22 -13L9 -7M27 -10L13 -3M26 -1L17 3M-2 -7L-5 -2')
break}
default:throw Error('Missing hand '+id)
}
return {base,fingers,angle,offset}
}
function arm(x,y,lean,tilt,handPose){
const {base,angle,offset}=handPose
const theta=(angle+tilt)*pi/180
const wx=x-Math.sin(theta)*offset,wy=y+Math.cos(theta)*offset
const ang=lean*pi/180,ax=135+31*Math.cos(ang)+63*Math.sin(ang),ay=225+31*Math.sin(ang)-63*Math.cos(ang)
const dx=wx-ax,dy=wy-ay,d=Math.hypot(dx,dy),a=68,b=64
stats.maxReach=Math.max(stats.maxReach,d)
assert(d<a+b&&d>Math.abs(a-b),'unreachable '+[x,y,t,d])
const alpha=Math.atan2(dy,dx)+Math.acos((a*a+d*d-b*b)/(2*a*d)),ex=ax+a*Math.cos(alpha),ey=ay+a*Math.sin(alpha),beta=Math.atan2(wy-ey,wx-ex)
assert(Math.abs(Math.hypot(wx-ex,wy-ey)-b)<1e-6)
// One contour for the sleeve, the elbow and the wrist. The cuff ends before the palm.
const pair=(c,sw)=>m(ax,ay,r(alpha*180/pi,p('M-5 -17Q27 -19 68 -12A12 12 0 0 1 68 12L-4 18Q-18 1 -5 -17Z',c,sw,c)))+
 m(ex,ey,r(beta*180/pi,p('M0 -12Q27 -12 55 -10L55 -8L65 -8A8 8 0 0 1 65 8L55 8L55 10Q25 12 0 12A12 12 0 0 1 0 -12Z',c,sw,c)))+
 m(x,y,r(tilt+angle,p('M-8 0H8V'+offset+'a8 8 0 0 1 -16 0Z',c,sw,c))+r(tilt,p(base,c,sw,c)))
return pair(K,4.25)+pair(W,0)+m(ex,ey,r(beta*180/pi,line('M43 -10Q45 0 43 10M55 -10L55 10',2)+dot(49,4,1.7)))
}
const ground=line('M26 244Q169 242 394 244M67 248L136 247M251 247L358 248',2.4)
const wheel=c=>circle(c,230,12,K)+dot(c,230,5,W)
const key=black('M13 -5L77 -5L77 9L68 9V4H60V13H51V4H13Z')+circle(0,0,19,K)+dot(-5,0,7,W)
const lock= line('M-23 -8V-32C-23 -65 23 -65 23 -32V-8',10)+box(-37,-13,74,61,8,K)+dot(0,11,7,W)+line('M0 11V26',6,W)
const envelope=box(-55,-34,110,68,5)+line('M-53 -29L-5 6Q0 9 5 6L53 -29M-54 31L-16 -1M54 31L16 -1')
const bolt=black('M3 -24L-14 4L-2 3L-6 24L16 -5L3 -4Z')
const badge=(pass=true)=>circle(0,0,27,K)+s(1.15,1.15,pass?check:cross)
const tick=(x,y)=>m(x,y,s(.45+.55*pulse(.13,.4,.72,.92),.45+.55*pulse(.13,.4,.72,.92),badge()))
const cable=(x,y,anchor)=>{let d='M'+n(x)+' '+n(y)+'C'+n(x+48+7*wave(2,.17))+' '+n(y+52)+' '+n(anchor+10*wave(2,.25))+' 237 '+anchor+' 237';let j=attrs.length;attrs.push(['d',d]);return '<path fill="none" stroke="'+K+'" stroke-width="4" d="'+d+'"><!--@'+j+'--></path>'}
function frame(id,time){
t=time;attrs=[];stats.frames++
const u=pulse(.07,.4,.66,.96),v=wave(2),w=wave(),bob=wave(2,.1),lean=1.4*w
let x=254,y=125,tilt=0,back='',held='',front='',fx='',mood='sad',head=3+4*u+v,gaze=1,torso=lean
switch(id){
case '404':{
let lift=pulse(.09,.39,.68,.97)+.028*pulse(.38,.43,.44,.51)
x=246+9*lift+3*lift*w;y=134-61*lift+1.5*lift*v;tilt=-13*lift+1.5*wave(2,.21)*lift;
held=m(39,12,black('M-76 78C-72 -9 73 -11 76 78Z')+circle(0,6,10,K)+line('M-21 43L-29 59L-12 59M-18 51V66M9 43C-4 43 -4 68 9 66C21 65 21 43 9 43ZM38 43L29 59L48 59M42 51V66',3.5,W)+line('M50 37Q56 44 59 53',2,W))+line('M-9 0H39Q44 0 44 5V29',5)
front=black('M202 226Q280 223 360 226L348 242H215Z')+line('M217 231L344 230',1.9,W)
fx=f(ease((lift-.56)/.39),m(282,219,rays)+m(217,43+3*v,r(9,question)))
head=2+8*pulse(.25,.5,.68,.88);break}
case 'upload':{
let push=pulse(.04,.32,.44,.85),fly=cl((t-.228)/.38)
x=226+39*push;y=143-36*push+7*pulse(.4,.5,.52,.7);tilt=-2-14*push+4*wave(2,.18)
let reset=ease((t-.67)/.14),air=fly-reset,px=x+10+(255-x)*(t>.228?1-reset:0)+151*air,py=y-19+(116-y)*(t>.228?1-reset:0)-118*air+66*air*air
fx=f(1-ease((fly-.68)/.25)+ease((t-.84)/.14),m(px,py,r(-8-15*push+19*air,white('M-51 -22L45 -18L-19 12L-25 -3Z')+black('M-25 -3L45 -18L-15 1L-19 12Z'))))
front=white('M209 230L227 165Q228 159 235 159L349 160L328 235Z')+black('M192 233H332L324 243H205Z')+m(281,197,black('M-16 8Q-23 -4 -11 -7Q-4 -25 9 -9Q25 -9 18 8Z')+line('M0 7V-6M-5 -1L0 -6L5 -1',2,W))
mood='happy';head=-2-9*pulse(.23,.48,.66,.99);gaze=-2;break}
case 'empty':{
x=242+15*w;y=146+8*v;tilt=2+12*w
held=line('M-13 20L29 -44',9)+circle(45,-69,38,K)+circle(45,-69,32)+line('M20 -72Q22 -89 40 -94',2.8)+m(45,-67,s(.8,.8,question))
front=white('M228 239L213 174L260 173L270 184L347 184L339 240Z')+white('M229 242L238 194L360 193L344 242Z')+line('M254 206L282 205M251 213L270 212',2)
head=7+6*wave(1,.08);torso=3+2*w;gaze=2;break}

case 'offline':{
x=235+14*u;y=122-8*v;tilt=-20+9*v
held=line('M-8 0L31 0',5)+box(18,-12,27,25,5,K)+line('M44 -6L60 -6M44 6H60',4)
back=cable(x,y,244)
front=box(243,204,129,37,9)+line('M358 204L370 149M344 204L344 175',5)+dot(260,222,4)+dot(273,222,4)+f(.5+.5*wave(4),dot(287,222,4))+line('M315 221H354',3)
fx=m(349,61+3*w,line('M-31 -4Q-1 -31 31 -4M-20 8Q1 -11 20 8M-9 19Q0 11 9 19',5)+dot(0,28,3)+line('M-28 -23L28 32',9,W)+line('M-28 -23L28 32',4))
break}
case 'cart':{
let d=19*w
x=229+d;y=129;torso=1+3*w
held=line('M-21 0L18 0L40 79L117 79M49 79V90M109 79V90',5)+white('M26 20L145 17L127 65L37 65Z')+line('M54 20L61 65M85 20V65M116 18L110 65M33 43H135',2)
front=m(d,0,[278,338].map(q=>r(84*w,circle(q,229,13,K)+dot(q,229,6,W)+dot(q+1,224,2),q,229)).join(''))
fx=m(318+d,90+5*v,r(-10*w,question));head=9-4*w;break}
case 'payment':{
x=243+12*u;y=116-23*u+2*v;tilt=-9+12*u;mood='happy';head=-3+4*v
held=white('M0 -4L84 -4L84 115L75 109L65 116L54 109L43 115L32 109L22 116L12 110L2 115L0 109Z')+line('M8 77L68 76M9 88H48M57 88H67',2.6)+tick(39,39)
fx=spark(363,116,1+.4*w)+spark(217,69,.75+.24*v)+spark(320,56,1+.4*v)
break}
case 'error':{
let shake=wave(7)*u
x=243+3*shake;y=127-15*u;tilt=-7+4*shake

front=m(3*shake,0,box(234,141,128,88,7,K)+box(241,148,114,73,3)+m(298,184,badge(false))+black('M217 230L378 230L370 241H226Z'))
fx=m(330,130-9*u,r(8*shake,line('M-25 -6L-36 -23L-23 -21L-30 -44M0 -15L-3 -45L8 -40L15 -66M28 -3L46 -26L35 -27L52 -45',3)))
head=-4-7*u;break}
case 'denied':{
x=229+19*u;y=146+4*v;tilt=7+6*v
held=m(11,0,s(.77,.77,key));front=m(351,192,lock);fx=f(u,m(351,97,r(7*v,badge(false))));break}
case 'mail':{
x=253+6*w;y=138-57*u;tilt=-4+4*v;mood='happy'
back=white('M218 170L294 114L369 170V238H218Z')
held=white('M0 -4H89V105H0Z')+line('M10 27H68M10 38H42M10 52H67M10 63H56',2.4)
front=white('M218 168L293 211L369 168L370 241H218Z')+line('M218 240L278 203M369 240L309 203')
fx=f(u,m(367,70,rays));break}
case 'notifications':{
x=264+8*wave(3,.12);y=96+4*v;tilt=17*wave(3)*u;
held=circle(0,13,13)+r(-23*wave(3,.11)*pulse(.11,.44,.69,1),dot(0,105,13)+line('M0 28V105',4),0,17)+black('M-58 100C-34 75 -51 22 -3 19C52 15 34 77 59 101Q0 108 -58 100Z')+line('M28 67Q29 46 14 40',3,W)
fx=f(u,m(277,118,line('M-65 -9Q-77 5 -74 22M68 -12Q80 0 77 18M79 -21Q94 -5 91 19',3)));break}
case 'maintenance':{
x=250+15*w;y=128-14*w;tilt=5+12*wave(1,.04);mood='focus'
held=black('M-8 24Q-22 28 -21 14L19 -45Q13 -68 38 -74L30 -56L42 -47L60 -60Q63 -34 34 -31L-8 24Z')+dot(-14,18,2.7,W)
front=m(315,190,r(36*w,circle(0,0,40,K)+Array.from({length:8},(_,i)=>r(i*45,box(-8,-51,16,20,2,K))).join('')+circle(0,0,22)+circle(0,0,11,K)))
break}
case 'password':{
x=242+9*w;y=109+6*v;tilt=-8+6*w
held=m(8,-3,r(63,key))
front=box(222,198,149,44,21)+Array.from({length:4},(_,i)=>f(pulse(.06+i*.12,.12+i*.12,.78,.93),dot(249+i*23,220,5))).join('')+line('M332 220Q345 205 358 220Q346 235 332 220Z',2)+dot(345,220,4)
fx=m(318,86+7*v,r(9*w,question));break}
case 'favorites':{
x=241+6*w;y=158+4*v;tilt=7*w;head=-5+3*w;gaze=-2
held=line('M8 30Q0 20 0 0Q2 -22 18 -49')+m(18,-49,r(7*v,white('M0 0C-106 -67 -28 -110 0 -73C34 -116 97 -56 0 0Z')+black('M0 0L-6 11L7 10Z')+line('M-34 -56Q-33 -65 -25 -66',3)))
fx=m(343,98+6*w,r(11,question));break}

case 'trash':{
let drop=cl((t-.29)/.39),fall=drop**2
x=262-14*u;y=133-59*u;tilt=-8*u
held=black('M-36 8L83 7L83 16H-36Z')+box(-10,-4,40,11)
back=f(ease((t-.22)/.12)-ease((drop-.8)/.2),m(378-90*drop+90*ease((t-.7)/.11),92+123*fall-123*ease((t-.7)/.11),r(148*(drop-ease((t-.7)/.11)),white('M-22 -3L-14 -17L4 -20L19 -11L21 7L6 20L-15 16Z')+line('M-14 -17L-4 -3L-11 9M-4 -3L12 -7M5 19L10 7',2))))
front=white('M235 150L350 151L337 242H248Z')+line('M261 169L267 226M292 169V225M322 169L318 225',4)
break}
case 'success':{
x=252+14*u;y=150-55*u;tilt=10*w;mood='happy';head=-7*u+v
held=black('M-12 -39L-30 24L-11 15L-2 32L5 0L18 31L23 12L39 19L14 -40Z')+circle(0,-33,35)+m(0,-33,badge())
fx=Array.from({length:11},(_,i)=>{let tt=cl((t-.23-i%3*.04)/.54),k=tt-ease((t-.9)/.1)
return f(Math.sin(pi*tt),m(267+(i%2?1:-1)*(38+k*(31+i*4)),120+230*k*k-240*k+i*6,r(i*42+k*220,i%3?box(-2,-5,4,10,1,K,1):dot(0,0,3))))}).join('');break}
case 'server':{
x=226+7*w;y=123+7*v;tilt=-15+4*v;
held=black('M-13 -21H16V19H6V31H-4V19H-13Z')+line('M-6 -22V-39M9 -22V-39',5)
back=cable(x+2*Math.cos(tilt*pi/180)-32*Math.sin(tilt*pi/180),y+32*Math.cos(tilt*pi/180)+2*Math.sin(tilt*pi/180),266)
front=[0,1,2].map(i=>m(266,123+i*40,box(0,0,108,38,6,K)+line('M14 14H56M14 23H42',2.6,W)+f(.5+.5*wave(3,i*.2),dot(90,18,5,W)))).join('')
fx=m(316,76+3*w,r(5*v,white('M-43 -26L43 -26L43 15L8 15L-5 27L-4 15L-43 15Z')+line('M-15 -16H-29V-6Q-13 -10 -15 0Q-16 8 -29 4M1 -16C-9 -16 -8 7 1 6C10 6 11 -16 1 -16ZM23 -16C13 -16 13 6 23 6C32 6 32 -16 23 -16Z',3)))
break}
case 'download':{
x=255+5*v;y=94+57*u;tilt=0;mood='focus'
held=m(26,0,paper)
back=white('M228 172L251 148H346L365 172Z')
front=box(228,174,137,68,3)+white('M228 174L202 192H268L295 174L319 193H383L365 174Z')+line('M295 193V230M284 219L295 230L307 218',4)
fx=f(u,m(350,125,rays));break}
case 'timeout':{
x=212+5*w;y=128+3*v;tilt=0
let turn=180*pulse(.34,.49,.84,.99)
function sand(l,inv){
let bulk=Math.sqrt(cl(l)),h=bulk*36+1,half=bulk*25+1,gravity=inv?Math.cos(turn*pi/180):-Math.cos(turn*pi/180)
const slide=(1-gravity)/2
const d='M'+n(-half)+' '+n(43-(1-slide)*34*(1-bulk))+'Q'+n(-half*.8)+' '+n(43-h*.45-(1-slide)*34*(1-bulk))+' 0 '+n(43-h-(1-slide)*34*(1-bulk))+'Q'+n(half*.8)+' '+n(43-h*.45-(1-slide)*34*(1-bulk))+' '+n(half)+' '+n(43-(1-slide)*34*(1-bulk))+'Z'
let k=attrs.length;attrs.push(['d',d])
return r(inv?180:0,f(cl(l*25),'<path fill="'+K+'" d="'+d+'"><!--@'+k+'--></path>'))
}
let amount=cl(t/.34)-cl((t-.5)/.34)
held=line('M-11 0H85',6)+m(85,0,r(turn,white('M-34 -53C-35 -15 -6 -16 -5 0C-6 13 -36 17 -34 54L34 54C39 17 6 16 5 0C4 -13 35 -18 34 -53Z')+box(-40,-59,80,8,3,K)+box(-40,51,80,8,3,K)+sand(1-amount,true)+sand(amount,false))+f(pulse(0,.03,.31,.34)+pulse(.5,.53,.81,.84),line('M0 -7V41',2)))
fx=m(383,77,r(10,question));break}
case 'delivery':{
x=232+18*u;y=137;torso=3*u;mood='happy'
held=m(19,0,box(-34,4,108,81,4)+white('M74 37L104 37L129 66V85H74Z')+black('M83 46L100 46L114 65H83Z')+line('M-12 44H45M34 33L45 44L34 55',4)+[0,91].map(xx=>r(98*u,circle(xx,92,14,K)+dot(xx,92,6,W)+dot(xx,87,2),xx,92)).join(''))
fx=f(pulse(.14,.21,.28,.36),m(263+24*u,110,rays));break}
case 'no-files':{
x=252+7*w;y=146-54*u;tilt=3*v;
held=white('M0 -4L28 -4L39 11L94 11L95 82L0 82Z')+white('M0 21L94 21L92 82L0 82Z')+line('M27 50L52 50',4)
fx=f(pulse(.32,.45,.64,.77),m(279,214,r(-6*w,question)));break}
case 'battery':{
x=252+7*w;y=123+7*v;tilt=6*v
held=box(0,-28,102,56,7)+box(102,-9,8,18,2,K)+f(.5+.5*wave(4),box(17,-20,10,40,1,K))+m(51,0,s(.72,.72,bolt))
front=box(284,206,45,35,5)+line('M296 205V188M318 205V188M285 223C256 203 221 243 251 240L265 240',4)
break}
case 'support':{
x=188+43*(1-u);y=139-14*u+1.6*v;tilt=12-16*u+2*v;mood='happy';head=6*u
held=black('M-9 -43Q17 -37 14 4C11 34 2 50 -15 45L-32 40Q-36 37 -33 31L-26 20Q-23 16 -12 20Q-3 5 -9 -20L-22 -19Q-27 -20 -27 -25L-28 -39Q-28 -45 -22 -45Z')
fx=m(308,87+4*v,white('M-56 -24Q-56 -36 -42 -36H46Q58 -36 58 -21V19Q58 32 43 32H-19L-47 48L-41 32Q-56 32 -56 18Z')+[-1,0,1].map(i=>m(i*22,4*wave(3,i*.18),dot(0,0,5))).join(''))
break}
case 'coupon':{
x=242+11*u;y=159-19*u;tilt=-11+5*v;mood='happy'
held=white('M0 -39L133 -39L133 -11C115 -11 115 11 133 11V39H0Z')+line('M96 -36V-27M96 -17V-7M96 3V13M96 23V34',2.5)+circle(36,-12,8,K)+circle(66,12,8,K)+line('M34 19L68 -19',4)
fx=spark(299,62,1+.3*v)+spark(362,55,.8+.2*w);break}
default:throw Error(id)
}
torso+=.048*(x-250)+.7*wave(2,.09); head+=.9*wave(2,.22); gaze+=.8*wave(1,.05);
const h=pose(id)
const inFront=['404','notifications','success'].includes(id)
let bodySVG=back+(inFront?m(x,y,r(tilt,held)):'')+arm(x,y,torso,tilt,h)+body(head,mood,gaze,torso)+'<g class="hold">'+m(x,y,r(tilt,(inFront?'':held)+h.fingers))+'</g>'+front+fx+ground
return {body:bodySVG,keys:attrs}
}
function svg(id,time){
const live=time==null,frames=live?Array.from({length:N+1},(_,i)=>frame(id,i/N)):[frame(id,time)]
let body=frames[0].body.replace(/<!--@(\d+)-->/g,(_,j)=>{
const [kind,start]=frames[0].keys[j],op=kind==='opacity'||kind==='d'
let values=frames.map(o=>{assert(o.keys[j][0]===kind);return o.keys[j][1]})
if(!live||values.every(v=>v===start))return ''
assert(values.at(-1)===start,id+' '+kind+' '+start+' vs '+values.at(-1))
if(kind==='rotate')for(let i=1;i<values.length;i++)assert(Math.abs(parseFloat(values[i])-parseFloat(values[i-1]))<70,id+' turn')
let k=1
for(let step of [12,8,6,4,3,2])if(values.every((v,i)=>v===values[Math.floor(i/step)*step]||i%step===0)){k=step;break}
return '<animate'+(op?'':'Transform type="'+kind+'"')+' attributeName="'+(op?kind:'transform')+'" dur="'+T+'s" repeatCount="indefinite" values="'+values.filter((_,i)=>i%k===0).join(';')+'"/>'
})
return '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="280" viewBox="0 0 420 280" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+id+'">'+body+'</svg>'
}
function sheet(ids,times,cols,scale=1){
let a=ids.flatMap(id=>times.map(tt=>svg(id,tt))),width=420*cols,height=280*Math.ceil(a.length/cols)
return new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="'+width*scale+'" height="'+height*scale+'" viewBox="0 0 '+width+' '+height+'"><rect width="100%" height="100%" fill="white"/>'+a.map((b,i)=>'<g transform="translate('+420*(i%cols)+' '+280*Math.floor(i/cols)+')">'+b+'</g>').join('')+'</svg>',{font:{loadSystemFonts:false}}).render()
}
const info=`upload|Fayl yuklanmoqda|Fayllar|Yuklash tugaguncha ushbu oynani ochiq qoldiring.
404|Sahifa topilmadi|Xatolar|Havola eskirgan yoki sahifa ko‘chirilgan bo‘lishi mumkin.
empty|Ma’lumot topilmadi|Qidiruv|Boshqa so‘z bilan qidiring yoki filtrlarni olib tashlang.
offline|Internet yo‘q|Xatolar|Internetga ulanishni tekshirib, qayta urinib ko‘ring.
cart|Savat bo‘sh|Xaridlar|Yoqtirgan mahsulotingizni savatga qo‘shing.
payment|To‘lov muvaffaqiyatli|Xaridlar|Chekni to‘lovlar tarixidan topishingiz mumkin.
error|Xatolik yuz berdi|Xatolar|Amalni bajarib bo‘lmadi. Birozdan keyin yana urinib ko‘ring.
denied|Kirish cheklangan|Hisob|Bu sahifani ochish uchun sizga ruxsat kerak.
mail|Yangi xabar|Aloqa|Kiruvchi xatlar bo‘limini tekshiring.
notifications|Bildirishnomalar yo‘q|Aloqa|Yangi bildirishnomalar shu yerda ko‘rinadi.
maintenance|Texnik ishlar ketmoqda|Xatolar|Sayt vaqtincha ishlamayapti. Keyinroq qayting.
password|Parolni unutdingizmi?|Hisob|Parolni tiklash uchun elektron manzilingizni kiriting.
favorites|Sevimlilar bo‘sh|Xaridlar|Mahsulotni saqlash uchun yurak belgisini bosing.
trash|Fayl o‘chirildi|Fayllar|Faylni chiqindi qutisidan tiklashingiz mumkin.
success|Muvaffaqiyatli yakunlandi|Hisob|O‘zgarishlar saqlandi.
server|Serverda xatolik|Xatolar|So‘rovni bajarib bo‘lmadi. Keyinroq qayta urinib ko‘ring.
download|Fayl yuklab olinmoqda|Fayllar|Yuklab olish tugaguncha kuting.
timeout|Vaqt tugadi|Hisob|Davom etish uchun hisobingizga qayta kiring.
delivery|Buyurtma yo‘lda|Xaridlar|Buyurtma holatini xaridlar bo‘limida kuzating.
no-files|Papka bo‘sh|Fayllar|Birinchi faylni shu papkaga yuklang.
battery|Quvvat kam|Xatolar|Qurilmani quvvat manbaiga ulang.
support|Yordam kerakmi?|Aloqa|Savolingizni yordam xizmatiga yuboring.
coupon|Chegirma tayyor|Xaridlar|Kuponni buyurtma berishda ishlating.`.split('\n').map(l=>l.split('|'))
const scenes=info.map(([id,title,cat,desc])=>{
let art=svg(id).replace('aria-label="'+id+'"','aria-label="'+title+'"')
let wait=id==='upload'||id==='download'
let html=`<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{margin:0;display:grid;min-height:100vh;min-height:100dvh;place-items:center;text-align:center;font:16px system-ui,sans-serif;color:#211f23}main{padding:48px 18px}svg{width:min(100%,420px);height:auto}h1{font-size:clamp(24px,5vw,32px);letter-spacing:-.045em;margin:8px 0}p{color:#656368;max-width:39ch;line-height:1.6;margin:8px auto 22px}a{display:inline-block;font-size:14px;border:1.7px solid #211f23;border-radius:30px;padding:11px 21px;font-weight:600;color:inherit;text-decoration:none}a:hover{background:#211f23;color:white}.track{width:210px;height:5px;background:#eee;border-radius:6px;margin:auto;overflow:hidden}b{display:block;background:#211f23;border-radius:6px;width:42%;height:100%;animation:run 1.6s ease-in-out infinite alternate}@keyframes run{to{transform:translateX(138%)}}button{margin:16px;padding:8px 12px;background:white;border:1px solid #ddd;border-radius:12px;cursor:pointer;color:#555;position:fixed;top:0;right:0}</style><main>${art}<h1>${title}${wait?'…':''}</h1><p>${desc}</p>${wait?'<div class="track" role="progressbar" aria-label="'+title+'"><b></b></div>':'<a href="./">Bosh sahifaga qaytish</a>'}</main><button>Pauza</button><script>let btn=document.querySelector("button"),svg=document.querySelector("svg"),bar=document.querySelector("b");function pause(v){if(v)svg.pauseAnimations();else svg.unpauseAnimations();if(bar)bar.style.animationPlayState=v?"paused":"running";btn.textContent=v?"Davom etish":"Pauza"}btn.onclick=()=>pause(!svg.animationsPaused());if(matchMedia("(prefers-reduced-motion: reduce)").matches){svg.setCurrentTime(2.5);pause(true)}</script></html>`
return {id,title,cat,desc,html,svg:art}
})
let files={}
for(let a of scenes)for(let k of ['svg','html']){let name=a.id+'.'+k;files[name]=strToU8(a[k]);if(['upload','404','empty'].includes(a.id))fs.writeFileSync(out+'Mayin-'+name,a[k])}
fs.writeFileSync('../motion.json',JSON.stringify(scenes))
console.log(stats,scenes.length)

