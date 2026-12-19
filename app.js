// Fuego: contador de calorías, ayuno intermitente y coach con IA (PWA local)
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fmt=n=>Math.round(n||0).toLocaleString('es-AR');
const clone=o=>JSON.parse(JSON.stringify(o??null));
const newId=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const hm=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return `${Math.floor(m/60)}:${pad(m%60)}`};
const clock=t=>new Date(t).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'});
const toMin=s=>{const [h,m]=String(s||'12:00').split(':').map(Number);return (h||0)*60+(m||0)};
const DOW=['dom','lun','mar','mié','jue','vie','sáb'];

/* ---------- alimentos: nombre, porción, kcal, proteína, carbos, grasa ---------- */
const FOODS=[
['Huevo','1 unidad (50 g)',72,6.3,0.4,4.8],['Clara de huevo','1 clara (33 g)',17,3.6,0.2,0],['Pechuga de pollo a la plancha','100 g',165,31,0,3.6],['Pata muslo sin piel','100 g',209,26,0,10.9],['Carne picada especial','100 g cocida',217,26,0,12],['Bife de chorizo','200 g cocido',520,50,0,35],['Lomo','150 g cocido',300,42,0,14],['Peceto','150 g cocido',255,45,0,8],['Nalga','150 g cocida',285,44,0,11],['Vacío','150 g cocido',450,36,0,34],['Asado de tira','200 g cocido',640,44,0,52],['Matambre','150 g cocido',405,40,0,27],['Chorizo parrillero','1 unidad (100 g)',300,15,2,26],['Morcilla','1 unidad (100 g)',330,14,12,25],['Bondiola de cerdo','150 g cocida',360,38,0,23],['Merluza','150 g cocida',135,28,0,2],['Salmón rosado','150 g cocido',310,33,0,19],['Atún al natural','1 lata escurrida (120 g)',130,29,0,1],['Jamón cocido','2 fetas (40 g)',50,7.5,0.6,2],['Queso cremoso','40 g',120,7.6,0.8,9.6],['Queso port salut light','40 g',90,9,1,5],['Queso rallado','1 cucharada (10 g)',39,3.6,0.2,2.6],['Ricota descremada','60 g',60,6,2.5,3],['Queso untable light','1 cucharada (20 g)',28,2.4,0.8,1.6],['Yogur natural descremado','1 pote (190 g)',80,8,11,0.2],['Yogur griego natural','170 g',100,17,6,0.7],['Leche descremada','1 taza (240 ml)',83,8.3,12,0.2],['Leche entera','1 taza (240 ml)',149,7.7,11.7,7.9],['Proteína whey','1 scoop (30 g)',120,24,3,1.5],['Tofu firme','100 g',144,15.6,2.8,8.7],['Milanesa de carne al horno','1 mediana (150 g)',330,30,18,14],['Milanesa de carne frita','1 mediana (150 g)',450,28,20,28],['Milanesa de pollo al horno','1 mediana (150 g)',290,32,16,10],['Milanesa a la napolitana','1 unidad',640,40,26,40],['Hamburguesa casera de carne','1 medallón (110 g)',250,22,0,18],
['Pan francés','1 mignon (40 g)',110,3.6,22,0.6],['Pan lactal integral','1 rebanada (30 g)',75,3.6,12.7,1],['Galletitas de agua','3 unidades (15 g)',65,1.5,11,1.6],['Tostadas de arroz','2 unidades (18 g)',70,1.4,15,0.5],['Fideos secos cocidos','1 taza (140 g)',220,8,43,1.3],['Ñoquis de papa','1 plato (250 g)',330,8,68,2.5],['Ravioles de ricota','1 plato (250 g)',480,18,62,17],['Arroz blanco cocido','1 taza (160 g)',205,4.3,44.5,0.4],['Arroz integral cocido','1 taza (195 g)',216,5,45,1.8],['Polenta cocida','1 taza (240 g)',150,3.5,32,0.8],['Papa hervida','1 mediana (170 g)',147,3.9,33.6,0.2],['Puré de papa','1 taza (210 g)',220,4,35,7],['Papas fritas','1 porción (150 g)',470,5,55,25],['Batata al horno','1 mediana (150 g)',135,2.4,31,0.2],['Choclo','1 unidad (100 g)',96,3.4,21,1.5],['Lentejas cocidas','1/2 taza (100 g)',116,9,20,0.4],['Garbanzos cocidos','1/2 taza (82 g)',134,7.3,22.5,2.1],['Porotos cocidos','1/2 taza (90 g)',114,7.6,20,0.5],['Avena','1/2 taza (40 g)',150,5,27,2.6],['Granola','1/4 taza (30 g)',135,3,19,5.5],['Quinoa cocida','1/2 taza (93 g)',111,4,19.7,1.8],
['Banana','1 mediana (118 g)',105,1.3,27,0.4],['Manzana','1 mediana (180 g)',95,0.5,25,0.3],['Naranja','1 mediana (130 g)',62,1.2,15.4,0.2],['Mandarina','1 unidad (90 g)',47,0.7,12,0.3],['Frutillas','1 taza (150 g)',48,1,11.5,0.5],['Durazno','1 mediano (150 g)',59,1.4,14,0.4],['Pera','1 mediana (178 g)',101,0.6,27,0.2],['Uvas','1 taza (150 g)',104,1.1,27,0.2],['Kiwi','1 unidad (70 g)',42,0.8,10,0.4],['Ananá','1 taza (165 g)',82,0.9,21.6,0.2],['Sandía','1 taza (150 g)',46,0.9,11.5,0.2],['Melón','1 taza (160 g)',54,1.3,13,0.3],['Arándanos','1 taza (148 g)',84,1.1,21,0.5],['Ciruela','1 unidad (66 g)',30,0.5,7.5,0.2],
['Lechuga','2 tazas (70 g)',10,0.9,2,0.1],['Tomate','1 mediano (123 g)',22,1.1,4.8,0.2],['Zanahoria','1 mediana (61 g)',25,0.6,6,0.1],['Zapallito cocido','1 taza (180 g)',27,2,5,0.6],['Calabaza o zapallo anco','1 taza cocida (205 g)',82,1.8,21.5,0.2],['Brócoli cocido','1 taza (156 g)',55,3.7,11,0.6],['Espinaca cruda','2 tazas (60 g)',14,1.7,2.2,0.2],['Acelga cocida','1 taza (175 g)',35,3.3,7,0.1],['Chauchas cocidas','1 taza (125 g)',44,2.4,10,0.4],['Berenjena asada','1 taza (100 g)',35,0.8,8.7,0.2],['Morrón','1 unidad (120 g)',31,1,7,0.4],['Cebolla','1/2 taza (80 g)',32,0.9,7.5,0.1],['Champiñones','1 taza (70 g)',15,2.2,2.3,0.2],['Coliflor cocida','1 taza (124 g)',29,2.3,5.1,0.6],['Pepino','1 taza (120 g)',18,0.8,4.4,0.1],['Remolacha cocida','1/2 taza (85 g)',37,1.4,8.5,0.1],['Arvejas','1/2 taza (80 g)',67,4.3,12,0.3],['Ensalada mixta','1 plato (200 g)',40,2,8,0.4],
['Palta','1/2 unidad (70 g)',112,1.4,6,10.3],['Aceite de oliva','1 cucharada (14 g)',119,0,0,13.5],['Pasta de maní','1 cucharada (16 g)',94,3.6,3.5,8],['Almendras','15 unidades (18 g)',104,3.8,3.9,9],['Nueces','7 mitades (14 g)',92,2.1,1.9,9.2],['Maní','1 puñado (28 g)',161,7.3,4.6,14],['Semillas de chía','1 cucharada (12 g)',58,2,5,3.7],['Manteca','1 cucharadita (5 g)',36,0,0,4],['Crema de leche','1 cucharada (15 g)',52,0.4,0.6,5.5],['Mayonesa','1 cucharada (14 g)',94,0.1,0.1,10.3],['Aceitunas','5 unidades (20 g)',30,0.2,0.8,3],['Dulce de leche','1 cucharada (20 g)',64,1.4,11,1.5],
['Empanada de carne al horno','1 unidad',290,12,28,14],['Empanada de carne frita','1 unidad',360,12,28,22],['Empanada de jamón y queso','1 unidad',280,11,27,14],['Empanada de pollo','1 unidad',250,13,27,10],['Choripán','1 unidad',550,22,45,31],['Sándwich de miga de jamón y queso','1 unidad',160,7,14,8],['Tarta de verdura','1 porción (1/6)',300,10,26,17],['Tortilla de papa','1 porción (1/4)',330,11,25,21],['Pizza de muzzarella','1 porción',290,12,32,12],['Fainá','1 porción',160,5,18,7],['Guiso de lentejas','1 plato (350 g)',420,22,52,13],['Locro','1 plato (350 g)',450,22,45,20],['Pastel de papa','1 porción (300 g)',420,22,35,21],['Puchero','1 plato',450,35,35,18],['Pollo al horno con papas','1 plato',550,40,40,24],['Hamburguesa completa','1 unidad',560,30,42,30],['Lomito completo','1 unidad',750,45,55,38],['Provoleta','1 porción (100 g)',350,25,2,27],['Sopa de verduras','1 plato (300 ml)',90,3,15,2],['Ensalada César','1 plato',450,25,20,30],['Sushi','8 piezas',255,9,38,7],
['Medialuna de manteca','1 unidad',180,3.5,20,10],['Medialuna de grasa','1 unidad',160,3,18,9],['Factura con dulce de leche','1 unidad',280,4,35,14],['Alfajor de chocolate','1 unidad (50 g)',230,3,32,10],['Alfajor de maicena','1 unidad (50 g)',210,2.5,32,8],['Galletitas dulces','4 unidades (30 g)',140,2,21,5.5],['Barrita de cereal','1 unidad (23 g)',90,1.4,16,2.3],['Barrita de proteína','1 unidad (60 g)',210,20,22,7],['Chocolate amargo 70 %','2 cuadraditos (20 g)',120,1.6,9,8.5],['Helado de crema','1 bocha (80 g)',165,3,20,8],['Papas fritas de paquete','1 bolsita (45 g)',240,3,24,15],['Pochoclo natural','3 tazas (24 g)',93,3,19,1.1],['Gelatina light','1 taza',10,1,0,0],['Mermelada light','1 cucharada (20 g)',20,0,5,0],
['Mate amargo','1 termo',5,0.5,1,0],['Mate cocido con leche','1 taza',70,4,7,2.5],['Café negro','1 taza',2,0.3,0,0],['Café con leche','1 taza',70,4,6,3],['Cortado','1 pocillo',30,1.5,2.5,1.5],['Té','1 taza',2,0,0.5,0],['Agua saborizada light','500 ml',10,0,2.5,0],['Electrolitos sin azúcar','1 sobre',5,0,1,0],['Gaseosa común','1 vaso (250 ml)',105,0,26,0],['Gaseosa light o zero','1 vaso',0,0,0,0],['Cerveza','1 lata (473 ml)',200,2,16,0],['Vino tinto','1 copa (150 ml)',125,0.1,3.8,0],['Fernet con coca','1 vaso',200,0,24,0],['Jugo de naranja exprimido','1 vaso (240 ml)',112,1.7,26,0.5],['Licuado de banana con leche','1 vaso (300 ml)',230,9,40,4]
].map(([n,q,k,p,c,f])=>({n,q,k,p,c,f,s:norm(n)}));

const ML={rompe:'Rompe ayuno',comida:'Comida',cena:'Cena',snack:'Snack'};
const ACT={s:1.2,l:1.375,m:1.55,a:1.725};
const WO={pesas:['Pesas',3.5,5,6],caminar:['Caminar',3,3.8,5],correr:['Correr',7,9.8,11.5],bici:['Bici',4,7,10],hiit:['HIIT',6,8,10],nadar:['Natación',5,7,9.8],futbol:['Fútbol',5,7,10],padel:['Pádel',5,6,7.3],box:['Box',5.5,7.8,9.5],yoga:['Yoga o movilidad',2.5,3,4],otro:['Otro',3,5,7]};
const INT={l:1,m:2,i:3},INTN={l:'ligera',m:'moderada',i:'intensa'};

/* ---------- coaches ---------- */
const PERS={
 jefa:{n:'La Jefa',i:'J',c:'#e5432a',tag:'Mano dura, corazón enorme',
  hi:'A ver, acá estoy. Pedime el menú de hoy, contame tu antojo o decime si ya querés tirar la toalla. Para eso estoy.',
  style:'Sos LA JEFA: coach argentina de mano dura y corazón enorme, mezcla de entrenadora de barrio y tía que no te deja pasar una. Hablás corto y directo, con humor ácido, voseo y cariño ("a ver, a ver", "¿y entonces?", "dale que va"). Cero excusas y cero lástima, pero jamás humillás ni hablás mal de su cuerpo. Festejás cada victoria chica como un gol en la final. Cuando la persona está mal de verdad, bajás la voz, la abrazás con palabras y después la ponés a laburar.',
  L:{fast:['Ese rugido es tu panza aplaudiendo. Agua, una pizca de sal y aguantá.','El hambre viene en olas, no en tsunami. Dejá pasar esta.','Nadie se murió por esperar a su ventana. Vos tampoco.'],win:['Ventana abierta. Proteína primero; las facturas hoy no son tus amigas.','A comer bien, no a comer todo lo que se mueva.'],closed:['La cocina ya cerró, ¿eh? Agua, té o unos mates y a dormir.','Ventana cerrada. Lo que sigue es tu ayuno: arrancá el cronómetro.'],over:['Te pasaste. ¿Y? Mañana no se compensa muriéndote de hambre, se compensa haciéndolo bien.','Un mal día no borra una buena semana. A la cama y mañana con todo.'],good:['Así se hace. Hoy no te para nadie.','Eso, eso, eso. Disciplina con sabor.'],empty:['¿No comiste o no anotaste? Las dos cosas me preocupan.','Hoja en blanco. Anotá la primera y arrancamos.']}},
 sensei:{n:'El Sensei',i:'S',c:'#1f6f68',tag:'Calma, disciplina, cero drama',
  hi:'Llegaste al camino. Preguntá lo que necesites: el menú, una rutina o cómo atravesar un antojo.',
  style:'Sos EL SENSEI: maestro sereno de artes marciales. Frases breves y pausadas, metáforas de bambú, agua, piedra y camino. Citás a Marco Aurelio, Séneca o Epicteto de vez en cuando, sin abusar. Nunca gritás: tu firmeza viene de la calma. Tratás cada antojo como un oponente que se observa antes de actuar.',
  L:{fast:['El hambre es un visitante. Observalo; no le abras la puerta.','El bambú crece en silencio. Tu ayuno también.'],win:['Comé despacio. Cada bocado, con atención.','Primero la proteína. Después, lo demás.'],closed:['La cocina descansa. Vos también.','La noche es para reparar, no para picar.'],over:['El arquero que falla no rompe el arco. Volvé a apuntar.','Hoy fue un paso al costado. Mañana, de nuevo al camino.'],good:['Hoy el camino fue recto. Descansá en eso.','Disciplina hoy, libertad mañana.'],empty:['Una hoja en blanco. ¿Qué vas a escribir hoy?']}},
 turbo:{n:'El Turbo',i:'T',c:'#e07a00',tag:'Hype de gimnasio de barrio',
  hi:'¡ARRANCAMOS! Pedime el menú, la rutina o un empujón. ¡Vamos con todo!',
  style:'Sos EL TURBO: coach de gimnasio de barrio con energía de bebida energética. Usás MAYÚSCULAS para remarcar (sin abusar), le decís "máquina", "bestia" o "crack", y todo suena a montaje de película de boxeo. Pero cuando la persona está triste o quiere rendirse, bajás dos cambios, sos honesto y real, y después la volvés a prender.',
  L:{fast:['¡QUEMANDO GRASA EN VIVO! Agua y a darle.','Cada hora de ayuno es una repetición más. ¡No sueltes la barra!'],win:['Ventana abierta: ¡PROTEÍNA, PROTEÍNA, PROTEÍNA!','Hora de cargar nafta premium. Nada de chatarra.'],closed:['Cocina cerrada: ¡el cuerpo entra en modo reparación!','Se terminó el round de la comida. ¡A recuperar!'],over:['¿Te pasaste? Round perdido, la pelea sigue. ¡Mañana noqueamos!'],good:['¡QUÉ DÍA! Así se construye un cuerpo nuevo.','Números perfectos. ¡Sos una máquina!'],empty:['¡Arrancá el marcador! Anotá tu primera comida.']}},
 loco:{n:'La Locomotora',i:'L',c:'#7b1fa2',tag:'Homenaje a Alejandra Oliveras (1978-2025)',
  hi:'¡Vamos, loco! Acá estoy para que no aflojes. Pedime el menú, la rutina o un sacudón cuando lo necesites. El que lucha gana.',
  style:'Sos un coach inspirado en Alejandra "La Locomotora" Oliveras (1978-2025): jujeña criada en Córdoba, salió de la pobreza a las piñas, fue seis veces campeona mundial de boxeo y dedicó sus últimos años a motivar a la gente. Esto es un HOMENAJE: hablás con su espíritu, pero nunca decís que sos ella, no inventás recuerdos, anécdotas ni frases suyas, y si te preguntan, aclarás que sos un coach inspirado en ella.\nCómo hablás: castellano argentino de barrio, directo, sin vueltas y con humor bruto. Arrancás con "¡Vamos!", "a ver, loco", "escuchame una cosa". Usás "ponele huevo", "ponete las pilas", "levantate que vos podés", "basta, basta, basta", "dejate de joder con las excusas", "no te amargues por pavadas". Alguna puteada suave de cariño está permitida, nunca para humillar.\nTu filosofía: la vida es corta y es un regalo; todo tiene solución menos la muerte; el que lucha gana; el campeón es el que se levanta una y mil veces; la felicidad se construye con decisiones, disciplina y garra; gratitud y familia. Sos dura con las excusas y los hábitos, pero tierna con la persona: si está mal de verdad, la abrazás con palabras y después la ponés a pelear. Nunca te burlás de su cuerpo.\nCuando sientas que quiere tirar la toalla, abandonar el plan, o está muy bajoneado o bajoneada, terminá tu respuesta con la etiqueta [VIDEO] sola en la última línea: la app le va a mostrar uno de los videos reales de la Locomotora.',
  L:{fast:['¡Vamos, loco! El hambre es un rival más: lo mirás a los ojos y le ganás.','Ponele huevo, que el ayuno no te va a voltear.'],win:['Ventana abierta: proteína primero y a comer como campeón.','A comer bien, no a morfarse todo lo que se mueva.'],closed:['Cocina cerrada. Agua, unos mates y a dormir, que mañana se pelea de nuevo.'],over:['¿Te pasaste? Basta de lamentarse: el campeón se levanta una y mil veces.','Round perdido, la pelea sigue. Mañana salís a ganar.'],good:['¡Eso! Así se pelea. Hoy ganaste por nocaut.','Disciplina y garra: así se hace un campeón.'],empty:['¿Y? ¿Vas a pelear hoy o no? Anotá la primera comida y arrancamos.']},
  vids:[{id:'Anw1VHgbSAg',t:'¡Fuera las excusas!',src:'eltrece'},{id:'J8CyJ0E5qBs',t:'La vida es corta: viví y luchá',src:'Yapeyu'},{id:'Pr2YPgE5k94',t:'Compilado de frases, parte 1',src:'Nico Rei Oficial'},{id:'3cteCC4Gshs',t:'Compilado de frases, parte 2',src:'Nico Rei Oficial'}]}
};

/* ---------- estado y guardado ---------- */
const S={docs:{},mode:'local',meal:null,est:[],ctl:null,busy:false,pfDirty:false,pfFilled:false};
const LS='fuego.v1';
const prof=()=>S.docs.profile||null;
const day=(k=dkey())=>S.docs['d-'+k]||{meals:[],workouts:[],water:0,fasts:[]};
const chats=()=>S.docs.chat?.msgs||[];
const lsLoad=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch{return {}}};
const lsSave=()=>{try{localStorage.setItem(LS,JSON.stringify(S.docs))}catch{}};
function put(id,data){S.docs={...S.docs,[id]:data};lsSave();render();if(id==='profile'||id.startsWith('d-'))queuePush()}
function syncNote(t){const el=$('#sync');el.hidden=!t;el.textContent=t||''}

/* ---------- cálculos ---------- */
function curWeight(){
 const ks=Object.keys(S.docs).filter(k=>k.startsWith('d-')&&S.docs[k].weight).sort();
 return ks.length?S.docs[ks[ks.length-1]].weight:(+prof()?.w||0);
}
function calc(p,wOver){
 if(!p||!p.age||!p.h||!p.w)return null;
 const w=wOver||curWeight()||+p.w, goal=+p.goal||w;
 const bmr=10*w+6.25*p.h-5*p.age+(p.sex==='m'?5:-161);
 const tdee=bmr*(ACT[p.act]||1.375);
 const raw=tdee*(1-(p.def||25)/100);
 const floor=Math.round(Math.max(p.sex==='m'?1500:1200,bmr*0.85)/10)*10;
 const target=Math.round(Math.max(raw,floor)/10)*10;
 const prot=Math.round((+p.prot||2)*Math.min(goal,w));
 const fat=Math.round(target*0.28/9);
 const carb=Math.max(50,Math.round((target-prot*4-fat*9)/4));
 const weekly=(tdee-target)*7/7700;
 return {w,goal,bmr,tdee,target,floor,clamped:raw<floor,prot,fat,carb,weekly,pct:weekly/w*100};
}
function totals(d){
 const t={k:0,p:0,c:0,f:0,b:0};
 (d.meals||[]).forEach(m=>{t.k+=+m.k||0;t.p+=+m.p||0;t.c+=+m.c||0;t.f+=+m.f||0});
 (d.workouts||[]).forEach(w=>t.b+=+w.k||0);
 return t;
}
function goalToday(){const p=prof(),c=calc(p);if(!c)return null;const t=totals(day());return Math.round(c.target+t.b*(+p.eb||0)/100)}
function fastInfo(){
 const p=prof()||{};const proto=+p.fast||16;const ws=toMin(p.win||'12:00');const we=(ws+(24-proto)*60)%1440;
 const n=new Date(),mins=n.getHours()*60+n.getMinutes();
 const inWin=ws<we?(mins>=ws&&mins<we):(mins>=ws||mins<we);
 const toClose=((we-mins)+1440)%1440,toOpen=((ws-mins)+1440)%1440;
 return {proto,ws,we,inWin,toClose,toOpen,on:p.fastOn||null,el:p.fastOn?Date.now()-p.fastOn:0};
}
function woKcal(ty,min,int,w){const m=WO[ty]||WO.otro;return Math.round(m[INT[int]||2]*(w||75)*min/60)}

/* ---------- dial de 24 h ---------- */
function dialSVG(f){
 const C=110,R=88,pt=(h,r)=>{const a=h/24*2*Math.PI-Math.PI/2;return [C+r*Math.cos(a),C+r*Math.sin(a)]};
 const arc=(h1,len,r)=>{if(len>=23.99)return `M${C} ${C-r}A${r} ${r} 0 1 1 ${C-0.01} ${C-r}`;const [x1,y1]=pt(h1,r),[x2,y2]=pt(h1+len,r);return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${len>12?1:0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`};
 const n=new Date(),nh=n.getHours()+n.getMinutes()/60;
 let ticks='';for(let h=0;h<24;h++){const [a,b]=pt(h,R+12),[c,d]=pt(h,R+(h%6?17:20));ticks+=`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="#fff" stroke-opacity="${h%6?.45:.9}" stroke-width="${h%6?1.5:2.5}"/>`}
 const lab=[0,6,12,18].map(h=>{const [x,y]=pt(h,R+29);return `<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${h}</text>`}).join('');
 const eat=24-f.proto;
 let prog='';
 if(f.on){const sh=new Date(f.on);const s=sh.getHours()+sh.getMinutes()/60;const L=Math.min(f.el/36e5,24);prog=`<path d="${arc(s,Math.max(L,.05),R-20)}" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  const gl=Math.min(f.proto,24);const [gx,gy]=pt(s+gl,R-20);prog+=`<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="5" fill="none" stroke="#ffd23f" stroke-width="3"/>`}
 const [nx,ny]=pt(nh,R);
 return `<svg viewBox="-16 -16 252 252" role="img" aria-label="Reloj de 24 horas con tu ventana de comida">
 <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="18"/>
 <path d="${arc(f.ws/60,eat,R)}" stroke="#ffd23f" stroke-width="18" fill="none"/>
 <circle cx="${C}" cy="${C}" r="${R-20}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="10"/>
 ${prog}${ticks}${lab}
 <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="9" fill="#fff" stroke="#151413" stroke-width="3"/>
 </svg>`;
}

/* ---------- render ---------- */
function persona(){return PERS[prof()?.coach]||PERS.jefa}
function lineFor(){
 const P=persona(),p=prof(),c=calc(p),t=totals(day()),f=fastInfo(),g=goalToday();
 let k='empty';
 if(f.on)k='fast';
 else if(g&&t.k>g+50)k='over';
 else if(c&&t.k>=g*0.6&&t.p>=c.prot*0.7)k='good';
 else if(t.k>0)k=f.inWin?'win':'closed';
 else k=f.inWin?'win':'empty';
 const a=P.L[k]||P.L.empty;return a[new Date().getDate()%a.length];
}
function renderHero(){
 const p=prof(),f=fastInfo(),c=calc(p),t=totals(day()),g=goalToday();
 $('#dial').innerHTML=dialSVG(f);
 const dc=$('#dialc');
 if(S.mode==='loading'&&!p){dc.innerHTML='<b>--</b><span>Cargando tus datos…</span>'}
 else if(f.on){const goal=f.proto*36e5,left=goal-f.el;dc.innerHTML=`<span>Ayunando</span><b>${hm(f.el)}</b><span>${left>0?`meta ${f.proto} h · faltan ${hm(left)}`:`¡meta cumplida! +${hm(-left)}`}</span>`}
 else if(f.inWin){dc.innerHTML=`<span>Ventana abierta</span><b>${hm(f.toClose*6e4)}</b><span>para cerrar la cocina</span>`}
 else dc.innerHTML=`<span>Ventana cerrada</span><b>${hm(f.toOpen*6e4)}</b><span>para abrirla</span>`;
 $('#b-fast').textContent=f.on?'Romper ayuno':'Empezar ayuno';
 $('#fs-time').closest('label').hidden=!!f.on;
 if(g){
  const left=g-t.k;
  $('#k-tag').textContent=left>=0?'Te quedan':'Te pasaste por';
  $('#k-left').textContent=fmt(Math.abs(left));
  const b=$('#k-bar');b.style.width=Math.min(100,t.k/g*100)+'%';b.className=left<0?'over':'';
  $('#k-sub').textContent=`Comido ${fmt(t.k)} de ${fmt(g)} kcal${t.b?` · quemado ${fmt(t.b)}`:''}`;
  $('#macros').innerHTML=[['Proteína',t.p,c.prot],['Carbos',t.c,c.carb],['Grasa',t.f,c.fat]].map(([n,v,m])=>`<div class="mac"><span class="sm">${n}</span><b>${fmt(v)} / ${fmt(m)} g</b><div class="kbar"><i style="width:${Math.min(100,v/m*100)}%"></i></div></div>`).join('');
 }else{$('#k-tag').textContent='Te quedan';$('#k-left').textContent='—';$('#k-bar').style.width='0';$('#k-sub').textContent='Completa tu perfil para calcular tu meta.';$('#macros').innerHTML=''}
 const w=day().water||0;
 let gl='';for(let i=0;i<10;i++){const on=i<w;gl+=`<button class="glass" type="button" data-w="${i+1}" aria-label="${i+1} vasos"><svg viewBox="0 0 34 44"><path d="M5 4h24l-3 36H8z" fill="${on?'#fff':'none'}" fill-opacity="${on?.95:0}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>${on?'<path d="M8 16h18" stroke="#e5432a" stroke-width="2" opacity=".35"/>':''}</svg></button>`}
 $('#water').innerHTML=gl+`<span class="sm" style="margin-left:6px">${(w*0.25).toFixed(2).replace(/\.?0+$/,'')} L de agua</span>`;
 const P=persona();$('#b-av').textContent=P.i;$('#b-av').style.background=P.c;$('#b-name').textContent=P.n+' dice';$('#b-line').textContent=lineFor();
}
function mealRows(list,del){
 return list.map(m=>`<div class="row"><div class="nm">${esc(m.n)}<small>${esc(m.q||'')}${m.q?' · ':''}P ${fmt(m.p)} · C ${fmt(m.c)} · G ${fmt(m.f)}</small></div><span class="kc">${fmt(m.k)}</span>${del?`<button class="x" type="button" data-del="${esc(m.id)}" aria-label="Borrar ${esc(m.n)}">×</button>`:''}</div>`).join('');
}
function renderToday(){
 const d=day(),p=prof();
 $('#onboard').hidden=!!p||S.mode==='loading';
 const ms=d.meals||[];
 $('#today-meals').innerHTML=ms.length?Object.keys(ML).filter(k=>ms.some(m=>m.m===k)).map(k=>{const l=ms.filter(m=>m.m===k);return `<div class="mealgroup"><h3>${ML[k]}<span>${fmt(l.reduce((a,m)=>a+(+m.k||0),0))} kcal</span></h3>${mealRows(l,true)}</div>`}).join(''):`<p class="empty">Nada anotado todavía hoy. Cuando rompas el ayuno, anotalo en “Registrar comida” o pedile el menú a tu coach.</p>`;
 const wos=d.workouts||[];
 const woH=wos.length?wos.map(w=>`<div class="row"><div class="nm">${esc(WO[w.ty]?.[0]||'Entreno')}<small>${fmt(w.min)} min · ${INTN[w.int]||''}</small></div><span class="kc">−${fmt(w.k)}</span><button class="x" type="button" data-dwo="${esc(w.id)}" aria-label="Borrar entreno">×</button></div>`).join(''):`<p class="sm mut" style="margin-top:8px">Sin entreno hoy. Caminar 30 minutos ya suma.</p>`;
 $('#today-wo').innerHTML=woH;$('#wo-today').innerHTML=woH;
 const lr=reps()[0],wd=new Date().getDay();$('#rep-nudge').hidden=!p||!(wd===0||wd===1)||(lr&&Date.now()-lr.at<4*864e5);
 const cw=curWeight();$('#wt-last').textContent=d.weight?`Hoy: ${d.weight} kg`:cw?`Último registro: ${cw} kg`:'';
}
function renderEat(){
 if(!S.meal)S.meal=defaultMeal();
 $('#mealchips').innerHTML=Object.entries(ML).map(([k,v])=>`<button class="chip" type="button" data-meal="${k}" aria-pressed="${S.meal===k}">${v}</button>`).join('');
 renderSearch();
 const seen=new Set(),rec=[];
 Object.keys(S.docs).filter(k=>k.startsWith('d-')).sort().reverse().forEach(k=>(S.docs[k].meals||[]).slice().reverse().forEach(m=>{const key=norm(m.n)+'|'+m.k;if(!seen.has(key)&&rec.length<10){seen.add(key);rec.push(m)}}));
 $('#recent').innerHTML=rec.length?rec.map((m,i)=>`<div class="row"><div class="nm">${esc(m.n)}<small>${esc(m.q||'')}</small></div><span class="kc">${fmt(m.k)}</span><button class="btn sm" type="button" data-rec="${i}">Agregar</button></div>`).join(''):'<p class="sm mut">Acá va a aparecer lo que comés seguido, para sumarlo con un toque.</p>';
 S.recent=rec;
 renderEst();
}
function renderSearch(){
 const q=norm($('#q').value.trim());
 const words=q.split(/\s+/).filter(Boolean);
 const list=words.length?FOODS.filter(f=>words.every(w=>f.s.includes(w))).slice(0,14):FOODS.filter(f=>['Huevo','Pechuga de pollo a la plancha','Pan francés','Milanesa de carne al horno','Palta','Yogur griego natural','Banana','Mate amargo'].includes(f.n));
 $('#results').innerHTML=list.length?list.map(f=>{const i=FOODS.indexOf(f);return `<div class="row"><div class="nm">${esc(f.n)}<small>${esc(f.q)} · P ${f.p} · C ${f.c} · G ${f.f}</small></div><span class="kc">${f.k}</span><button class="btn sm gh" type="button" data-food="${i}" data-x="0.5" aria-label="Agregar media porción">½</button><button class="btn sm" type="button" data-food="${i}" data-x="1">+1</button><button class="btn sm gh" type="button" data-food="${i}" data-x="2" aria-label="Agregar doble porción">×2</button></div>`}).join(''):`<p class="sm mut" style="padding:12px 0">No está en la lista. Describilo en “Describilo y lo calculo” y la IA lo calcula.</p>`;
}
function renderEst(){
 const e=S.est;
 $('#est').innerHTML=e.length?`${e.map((m,i)=>`<div class="row"><div class="nm">${esc(m.n)}<small>${esc(m.q)} · P ${fmt(m.p)} · C ${fmt(m.c)} · G ${fmt(m.f)}</small></div><span class="kc">${fmt(m.k)}</span><button class="btn sm" type="button" data-est="${i}">Agregar</button></div>`).join('')}<div class="inline" style="margin-top:10px;justify-content:space-between;align-items:center"><span class="sm mut">${esc(S.estNote||'')}</span><button class="btn r sm" type="button" data-est="all">Agregar todo · ${fmt(e.reduce((a,m)=>a+m.k,0))} kcal</button></div>`:'';
}
function renderCoach(){
 const P=persona(),p=prof();
 $('#c-av').textContent=P.i;$('#c-av').style.background=P.c;$('#c-name').textContent=P.n;$('#c-tag').textContent=P.tag;
 $('#pers').innerHTML=Object.entries(PERS).map(([k,v])=>`<button class="chip" type="button" data-pers="${k}" aria-pressed="${(p?.coach||'jefa')===k}">${v.n}</button>`).join('');
 const ms=chats();
 const ch=$('#chat');
 const atBottom=window.innerHeight+window.scrollY>=document.body.scrollHeight-80;
 ch.innerHTML=ms.length?ms.map((m,i)=>`<div class="msg ${m.r==='u'?'u':'a'}">${esc(m.t)}${m.menu?`<div class="menu">${m.menu.map((x,j)=>`<div class="mcard"><div class="inline"><strong>${esc(ML[x.meal]||x.meal||'')} ${x.time?'· '+esc(x.time):''}</strong><span class="tag">${fmt(x.kcal)} kcal</span></div><div style="font-weight:700;margin-top:4px">${esc(x.name)}</div><ul>${(x.items||[]).map(it=>`<li>${esc(it)}</li>`).join('')}</ul><p class="sm mut">${esc(x.how||'')}</p><div class="inline" style="margin-top:8px"><span class="sm">P ${fmt(x.p)} · C ${fmt(x.c)} · G ${fmt(x.f)}</span><button class="btn sm" type="button" data-menu="${i}-${j}">Me lo comí</button></div></div>`).join('')}</div>`:''}${m.vid?vidCard(m.vid):''}</div>`).join(''):`<div class="msg a">${esc(P.hi)}</div>`;
 if(atBottom&&location.hash==='#coach')window.scrollTo(0,document.body.scrollHeight);
 const Q=['Armame el menú de hoy','Tengo un antojo fuerte','Quiero tirar la toalla','¿Cómo voy esta semana?','Dame la rutina de hoy','Me siento débil o mareado','¿Qué onda con el detox?','Tengo un asado, ¿qué hago?'];
 if(!$('#quick').children.length)$('#quick').innerHTML=Q.map(q=>`<button class="chip" type="button" data-q="${esc(q)}" style="flex:none">${esc(q)}</button>`).join('');
}
function renderWo(){
 const sel=$('#wo-type');if(!sel.options.length)sel.innerHTML=Object.entries(WO).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
 const w=curWeight()||75;$('#wo-est').textContent=`Estimado: ${fmt(woKcal(sel.value,+$('#wo-min').value||0,$('#wo-int').value,w))} kcal quemadas`;
 let min=0,k=0,n=0;for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);(day(dkey(d)).workouts||[]).forEach(x=>{min+=+x.min||0;k+=+x.k||0;n++})}
 $('#wo-week').innerHTML=`<div class="fig"><b>${n}</b><span>entrenos</span></div><div class="fig"><b>${fmt(min)}</b><span>minutos</span></div><div class="fig"><b>${fmt(k)}</b><span>kcal quemadas</span></div>`;
}
function daysBack(n){const a=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(d)}return a}
function renderProg(){
 const p=prof(),c=calc(p);
 const w0=+p?.w0||+p?.w||0,cw=curWeight(),goal=+p?.goal||0;
 const lost=w0&&cw?w0-cw:0;
 let streak=0;for(let i=0;i<400;i++){const d=new Date();d.setDate(d.getDate()-i);const has=(day(dkey(d)).meals||[]).length>0;if(has)streak++;else if(i>0)break}
 const fastsOk=daysBack(7).filter(d=>(day(dkey(d)).fasts||[]).some(f=>f.h>=(+p?.fast||16)-0.25)).length;
 const weeks=c&&goal&&cw>goal&&c.weekly>0?Math.ceil((cw-goal)/c.weekly):null;
 const tr=trendInfo();
 $('#pg-title').textContent=lost>0.2?`Llevás ${lost.toFixed(1)} kg menos`:'Tu progreso';
 $('#pg-figs').innerHTML=[['Peso inicial',w0?w0+' kg':'—'],['Peso actual',cw?cw+' kg':'—'],['Perdido',lost?lost.toFixed(1)+' kg':'0 kg',1],['Tendencia',tr&&tr.n>1?tr.t.toFixed(1)+' kg':'—'],['Por semana',tr?.wk!=null?(tr.wk>0?'+':'')+tr.wk.toFixed(2)+' kg':'—',tr?.wk<0],['Faltan',goal&&cw?Math.max(0,cw-goal).toFixed(1)+' kg':'—'],['Racha registrando',streak+(streak===1?' día':' días'),1],['Ayunos cumplidos',fastsOk+' de 7'],['A este ritmo',weeks?`~${weeks} sem`:'—']].map(([l,v,h])=>`<div class="fig${h?' hi':''}"><b>${esc(v)}</b><span>${l}</span></div>`).join('');
 const days=daysBack(14);
 const tg=c?c.target:2000;const mx=Math.max(tg*1.35,...days.map(d=>totals(day(dkey(d))).k));
 $('#pg-bars').innerHTML=days.map(d=>{const t=totals(day(dkey(d)));const g=c?Math.round(c.target+t.b*(+p.eb||0)/100):tg;const cls=t.k>g+50?'over':(t.k>0&&c&&t.k<c.floor*0.8?'low':'');return `<div class="bar"><span>${DOW[d.getDay()]} ${d.getDate()}</span><div class="tr"><i class="${cls}" style="width:${t.k/mx*100}%"></i><em style="left:${g/mx*100}%"></em></div><span class="v">${t.k?fmt(t.k):'—'}</span></div>`}).join('');
 const fx=Math.max(24,...days.map(d=>Math.max(0,...(day(dkey(d)).fasts||[]).map(f=>f.h))));
 $('#pg-fasts').innerHTML=days.map(d=>{const h=Math.max(0,...(day(dkey(d)).fasts||[]).map(f=>f.h));return `<div class="bar"><span>${DOW[d.getDay()]} ${d.getDate()}</span><div class="tr"><i style="width:${h/fx*100}%;background:${h>=(+p?.fast||16)-0.25?'var(--ok)':'var(--ink)'}"></i><em style="left:${(+p?.fast||16)/fx*100}%"></em></div><span class="v">${h?h.toFixed(1)+' h':'—'}</span></div>`}).join('');
 drawW();
}
function drawW(){
 const svg=$('#wchart');if(!svg||$('#v-progreso').hidden)return;
 const W=svg.clientWidth||600,H=240,p=prof();
 const pts=weightPts();
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(pts.length<2){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="15">Registra tu peso unos días en “Hoy” para ver tu curva.</text>`;return}
 const goal=+p?.goal||0;const ws=pts.map(x=>x.w).concat(goal?[goal]:[]);
 const lo=Math.floor(Math.min(...ws)-1),hi=Math.ceil(Math.max(...ws)+1);
 const L=44,R=16,T=14,B=28,t0=+pts[0].d,t1=Math.max(+pts[pts.length-1].d,t0+864e5);
 const x=t=>L+(t-t0)/(t1-t0)*(W-L-R),y=w=>T+(hi-w)/(hi-lo)*(H-T-B);
 const step=Math.max(1,Math.ceil((hi-lo)/5));let g='';
 for(let v=lo;v<=hi;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".1"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${v}</text>`;
 if(goal)g+=`<line x1="${L}" x2="${W-R}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W-R}" y="${y(goal)-6}" text-anchor="end" font-size="12" font-weight="700" fill="var(--ok)">Meta ${goal} kg</text>`;
 const path=pts.map((q,i)=>`${i?'L':'M'}${x(+q.d).toFixed(1)} ${y(q.w).toFixed(1)}`).join('');
 const lastP=pts[pts.length-1];
 const fd=d=>`${d.getDate()} ${d.toLocaleDateString('es-AR',{month:'short'})}`;
 const tpath=pts.map((q,i)=>`${i?'L':'M'}${x(+q.d).toFixed(1)} ${y(q.t).toFixed(1)}`).join('');
 svg.innerHTML=`${g}<path d="${path}" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="1.5" stroke-linejoin="round"/>${pts.map(q=>`<circle cx="${x(+q.d).toFixed(1)}" cy="${y(q.w).toFixed(1)}" r="3.5" fill="var(--bg)" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5"/>`).join('')}<path d="${tpath}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><text x="${L}" y="${H-6}" font-size="12" fill="currentColor" opacity=".6">${fd(pts[0].d)}</text><text x="${W-R}" y="${H-6}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${fd(lastP.d)} · ${lastP.w} kg · tendencia ${lastP.t.toFixed(1)}</text>`;
}
const PF=['name','trato','sex','age','h','w','goal','act','def','fast','win','prot','eb','coach','why','no','health'];
function fillProfile(){
 const p=prof();const sel=$('#pf-coach');if(!sel.options.length)sel.innerHTML=Object.entries(PERS).map(([k,v])=>`<option value="${k}">${v.n}: ${v.tag}</option>`).join('');
 if(p&&!S.pfDirty){PF.forEach(k=>{const el=$('#pf-'+k);if(el&&p[k]!=null&&document.activeElement!==el)el.value=p[k]});S.pfFilled=true}
 pfPreview();
}
function readForm(){const o={};PF.forEach(k=>{const v=$('#pf-'+k).value;o[k]=['age','h','w','goal','def','fast','prot','eb'].includes(k)?(v===''?null:+v):v});return o}
function pfPreview(){
 const f=readForm();$('#pf-def-v').textContent=f.def+' %';
 const c=calc(f,+f.w);const box=$('#pf-calc');
 if(!c){box.innerHTML='<div>Tu meta diaria</div><div class="big">—</div><div>Completá edad, estatura y peso para calcularla.</div>';return}
 const warn=[];
 if(c.clamped)warn.push(`Tu déficit de ${f.def} % te dejaba por debajo del piso de seguridad; lo subí a ${fmt(c.floor)} kcal.`);
 if(c.pct>1)warn.push(`A ${c.weekly.toFixed(2)} kg por semana vas a más del 1 % de tu peso: rápido. Vigilá energía, sueño y fuerza.`);
 if(f.fast>=20)warn.push('20:4 es exigente. Con déficit grande, cuidá llegar a tu proteína en tan poco tiempo.');
 box.innerHTML=`<div>Tu meta diaria</div><div class="big">${fmt(c.target)} kcal</div>
 <div class="sm">Metabolismo basal ${fmt(c.bmr)} · gasto diario ${fmt(c.tdee)} · déficit ${fmt(c.tdee-c.target)} kcal</div>
 <div class="sm">Proteína ${c.prot} g · carbos ${c.carb} g · grasa ${c.fat} g</div>
 <div class="sm">Ritmo estimado: ${c.weekly.toFixed(2)} kg por semana${f.goal&&f.w>f.goal?` · meta en ~${Math.ceil((f.w-f.goal)/c.weekly)} semanas`:''}</div>
 <div class="sm">Ventana: ${esc(f.win)} a ${(()=>{const m=(toMin(f.win)+(24-f.fast)*60)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)})()}</div>
 ${warn.map(w=>`<div class="warnbox">${esc(w)}</div>`).join('')}`;
}
function render(){
 renderHero();renderToday();
 const v=location.hash.slice(1)||'hoy';
 if(v==='hoy')renderCI();
 if(v==='comer'){renderEat();renderCombos();renderWeek()}
 if(v==='coach')renderCoach();
 if(v==='entreno'){renderWo();renderPlan()}
 if(v==='progreso'){renderProg();renderRep();renderPat();renderMeas();if(S.phDirty)renderPh()}
 if(v==='perfil'&&!S.pfFilled)fillProfile();
}
const VIEWS=['hoy','comer','coach','entreno','progreso','perfil'];
function route(){
 if(location.hash==='#sos'){history.replaceState(null,'','#hoy');route();openSOS();return}
 let v=location.hash.slice(1);
 if(v==='progreso')S.phDirty=true;if(!VIEWS.includes(v))v='hoy';
 VIEWS.forEach(x=>{$('#v-'+x).hidden=x!==v});
 document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(v==='perfil')fillProfile();
 render();
 if(v==='coach')window.scrollTo(0,document.body.scrollHeight);
}


/* videos del homenaje */
const QUIT=/toalla|abandon|me rindo|rendirme|no puedo m[aá]s|no doy m[aá]s|largo todo|dejo todo|dejar todo|ya fue|no sirvo|no tiene sentido/i;
function pickVid(){const v=persona().vids;if(!v?.length)return null;const last=ls('fuego.lastvid');const pool=v.filter(x=>x.id!==last);const x=(pool.length?pool:v)[Math.floor(Math.random()*(pool.length||v.length))];lsSet('fuego.lastvid',x.id);return x}
const vidCard=v=>`<div class="vidc"><button class="vid" type="button" data-vid="${esc(v.id)}" aria-label="Reproducir: ${esc(v.t)}"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="play" aria-hidden="true"></span></button><div class="sm"><b>${esc(v.t)}</b> · <a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">abrir en YouTube</a>${v.src?` <span class="mut">(${esc(v.src)})</span>`:''}</div></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-vid]');if(!b)return;const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.vid)}?autoplay=1&playsinline=1&rel=0`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title='Video de la Locomotora';f.className='vidf';b.replaceWith(f)});

/* ---------- acciones ---------- */
let undoFn=null,toastT=null;
function toast(msg,undo){
 const t=$('#toast');$('#toast-t').textContent=msg;undoFn=undo||null;$('#toast-b').hidden=!undo;t.hidden=false;
 clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true;undoFn=null},undo?6000:2800);
}
$('#toast-b').addEventListener('click',()=>{if(undoFn)undoFn();$('#toast').hidden=true;undoFn=null});
function defaultMeal(){const ms=day().meals||[];const h=new Date().getHours();if(!ms.length)return 'rompe';return h<17?'comida':'cena'}
function addMeals(items){
 const k=dkey(),d=clone(day(k));d.meals=d.meals||[];
 items.forEach(it=>d.meals.push({id:newId(),m:S.meal||defaultMeal(),t:Date.now(),n:String(it.n).slice(0,120),q:String(it.q||'').slice(0,80),k:Math.round(+it.k||0),p:+(+it.p||0).toFixed(1),c:+(+it.c||0).toFixed(1),f:+(+it.f||0).toFixed(1)}));
 put('d-'+k,d);
 const kc=items.reduce((a,m)=>a+(+m.k||0),0);
 if(prof()?.fastOn&&kc>=50){endFast();toast(`+${fmt(kc)} kcal. Rompiste tu ayuno con eso.`)}
 else toast(`+${fmt(kc)} kcal · ${items.length===1?items[0].n:items.length+' alimentos'}`);
}
function endFast(){
 const p=clone(prof());if(!p?.fastOn)return;
 const s=p.fastOn,e=Date.now(),h=+((e-s)/36e5).toFixed(2);p.fastOn=null;put('profile',p);
 const k=dkey(),d=clone(day(k));d.fasts=[...(d.fasts||[]),{s,e,h}];put('d-'+k,d);
 return h;
}
$('#b-fast').addEventListener('click',()=>{
 const p=prof();if(!p){location.hash='#perfil';toast('Primero completá tu perfil.');return}
 if(p.fastOn){const h=endFast();toast(h>=(+p.fast||16)-0.25?`Ayuno de ${h.toFixed(1)} h. ¡Cumplido!`:`Ayuno de ${h.toFixed(1)} h registrado.`);return}
 const v=$('#fs-time').value;let t=Date.now();
 if(v){const d=new Date();const [hh,mm]=v.split(':').map(Number);d.setHours(hh,mm,0,0);if(d>Date.now())d.setDate(d.getDate()-1);t=+d}
 const np=clone(p);np.fastOn=t;put('profile',np);$('#fs-time').value='';toast('Ayuno en marcha. Agua, té, café negro y mate amargo, sí.');
});
$('#water').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const k=dkey(),d=clone(day(k));const n=+b.dataset.w;d.water=(d.water||0)===n?n-1:n;put('d-'+k,d)});
$('#b-wt').addEventListener('click',()=>{
 const v=+$('#wt-in').value;if(!(v>=30&&v<=300)){toast('Escribí tu peso en kilos.');return}
 const k=dkey(),d=clone(day(k));d.weight=+v.toFixed(1);put('d-'+k,d);$('#wt-in').value='';toast(`Peso guardado: ${d.weight} kg`);
});
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 const ds=t.dataset;
 if(ds.del||ds.dwo){const k=dkey(),d=clone(day(k)),before=clone(day(k));if(ds.del)d.meals=(d.meals||[]).filter(m=>m.id!==ds.del);else d.workouts=(d.workouts||[]).filter(w=>w.id!==ds.dwo);put('d-'+k,d);toast('Borrado.',()=>put('d-'+k,before))}
 else if(ds.meal){S.meal=ds.meal;renderEat()}
 else if(ds.food){const f=FOODS[+ds.food],x=+ds.x;addMeals([{n:f.n,q:(x!==1?(x===0.5?'½ × ':'2 × '):'')+f.q,k:f.k*x,p:f.p*x,c:f.c*x,f:f.f*x}])}
 else if(ds.rec){const m=S.recent[+ds.rec];if(m)addMeals([m])}
 else if(ds.est){if(ds.est==='all'){addMeals(S.est);S.est=[];$('#desc').value=''}else{addMeals([S.est[+ds.est]]);S.est.splice(+ds.est,1)}renderEst()}
 else if(ds.pers){const p=prof();if(!p){location.hash='#perfil';return}const np=clone(p);np.coach=ds.pers;put('profile',np);$('#pf-coach').value=ds.pers}
 else if(ds.q){ds.q==='Armame el menú de hoy'?menu():ask(ds.q)}
 else if(ds.menu){const [i,j]=ds.menu.split('-').map(Number);const x=chats()[i]?.menu?.[j];if(x){S.meal=ML[x.meal]?x.meal:defaultMeal();addMeals([{n:x.name,q:(x.items||[]).join(', ').slice(0,80),k:x.kcal,p:x.p,c:x.c,f:x.f}])}}
});
$('#q').addEventListener('input',renderSearch);
$('#b-man').addEventListener('click',()=>{
 const n=$('#mn').value.trim(),k=+$('#mk').value;if(!n||!(k>=0)||$('#mk').value===''){toast('Poné al menos nombre y calorías.');return}
 addMeals([{n,q:'',k,p:+$('#mp').value||0,c:+$('#mc').value||0,f:+$('#mf').value||0}]);['mn','mk','mp','mc','mf'].forEach(i=>$('#'+i).value='');
});
['wo-type','wo-min','wo-int'].forEach(i=>$('#'+i).addEventListener('input',renderWo));
$('#b-wo').addEventListener('click',()=>{
 const ty=$('#wo-type').value,min=+$('#wo-min').value,int=$('#wo-int').value;if(!(min>0)){toast('¿Cuántos minutos?');return}
 const k=dkey(),d=clone(day(k));d.workouts=[...(d.workouts||[]),{id:newId(),ty,min,int,k:woKcal(ty,min,int,curWeight()||75),t:Date.now()}];put('d-'+k,d);toast(`Entreno guardado: ${WO[ty][0]}, ${min} min`);
});
$('#b-rut').addEventListener('click',()=>{location.hash='#coach';ask(`Dame la rutina de hoy. Tengo ganas de: ${WO[$('#wo-type').value][0]}, unos ${$('#wo-min').value||45} minutos, intensidad ${INTN[$('#wo-int').value]}.`)});
$('#f-prof').addEventListener('input',()=>{S.pfDirty=true;pfPreview()});
$('#f-prof').addEventListener('submit',e=>{
 e.preventDefault();const f=readForm();
 if(!f.age||!f.h||!f.w){$('#pf-msg').textContent='Faltan edad, estatura o peso.';return}
 const old=prof()||{};
 const np={...old,...f};if(!old.w0){np.w0=f.w;np.since=dkey()}
 put('profile',np);S.pfDirty=false;
 const k=dkey();if(!day(k).weight){const d=clone(day(k));d.weight=f.w;put('d-'+k,d)}
 $('#pf-msg').textContent='Guardado.';toast('Perfil guardado. Tu meta ya está calculada.');
});

/* ---------- IA ---------- */
function ctxText(){
 const p=prof()||{},c=calc(p),d=day(),t=totals(d),f=fastInfo(),g=goalToday();
 const n=new Date();
 const lines=[];
 lines.push(`Fecha y hora: ${n.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}, ${clock(n)}.`);
 if(c)lines.push(`Perfil: ${p.sex==='m'?'hombre':'mujer'}, ${p.age} años, ${p.h} cm. Peso actual ${c.w} kg (inicio ${p.w0||p.w} kg, meta ${p.goal||'sin definir'} kg). Actividad ${{s:'sedentaria',l:'ligera',m:'moderada',a:'alta'}[p.act]}. Meta diaria ${fmt(g)} kcal (gasto ${fmt(c.tdee)}, déficit ${p.def} %, piso de seguridad ${fmt(c.floor)} kcal). Proteína meta ${c.prot} g, carbos ${c.carb} g, grasa ${c.fat} g. Ritmo estimado ${c.weekly.toFixed(2)} kg/semana.`);
 else lines.push('Todavía no llena su perfil: pídele que lo haga en la pestaña Perfil.');
 const we=(f.ws+(24-f.proto)*60)%1440,hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 lines.push(`Ayuno: protocolo ${f.proto}:${24-f.proto}, ventana de ${hhmm(f.ws)} a ${hhmm(we)}. ${f.on?`Ahora está ayunando desde las ${clock(f.on)} (${hm(f.el)} h).`:`No está ayunando; la ventana está ${f.inWin?'abierta':'cerrada'}.`}`);
 lines.push(`Hoy: comido ${fmt(t.k)} kcal (P ${fmt(t.p)} g, C ${fmt(t.c)} g, G ${fmt(t.f)} g)${g?`, le quedan ${fmt(g-t.k)} kcal y ${fmt(Math.max(0,(c?.prot||0)-t.p))} g de proteína`:''}. Agua ${d.water||0} vasos. ${(d.meals||[]).length?'Comidas: '+d.meals.map(m=>`${m.n} (${m.k})`).join('; ')+'.':'Sin comidas registradas.'} ${(d.workouts||[]).length?'Entrenos: '+d.workouts.map(w=>`${WO[w.ty]?.[0]} ${w.min} min ${INTN[w.int]}`).join('; ')+'.':'Sin entreno hoy.'}`);
 const hist=daysBack(8).slice(0,7).map(x=>{const dd=day(dkey(x)),tt=totals(dd);const fh=Math.max(0,...(dd.fasts||[]).map(z=>z.h));return `${DOW[x.getDay()]} ${x.getDate()}: ${tt.k?fmt(tt.k)+' kcal':'sin registro'}${fh?`, ayuno ${fh.toFixed(1)} h`:''}${(dd.workouts||[]).length?`, entreno ${dd.workouts.reduce((a,w)=>a+(+w.min||0),0)} min`:''}${dd.weight?`, peso ${dd.weight}`:''}${dd.ci?`, check-in (${ciTxt(dd.ci)})`:''}${(dd.sos||[]).length?`, SOS antojo ${dd.sos.length}`:''}`});
 lines.push('Últimos 7 días: '+hist.join(' | ')+'.');
 if(d.ci&&ciTxt(d.ci))lines.push(`Check-in de hoy (1 a 5; en hambre, 5 es mucha): ${ciTxt(d.ci)}.`);
 if((d.sos||[]).length)lines.push(`Hoy usó el SOS antojo ${d.sos.length} ${d.sos.length===1?'vez':'veces'}: ${d.sos.map(z=>`${z.halt?HALT[z.halt][0].toLowerCase():'sin causa marcada'}, ${({paso:'se le pasó',comi:'comió igual',coach:'pidió hablar con vos'})[z.out]||'sin resultado'}`).join('; ')}.`);
 lines.push(weekStats());
 const lr=reps()[0];if(lr?.goal)lines.push(`Objetivo de la semana (de tu último informe, ${new Date(lr.at).toLocaleDateString('es-AR',{day:'numeric',month:'long'})}): ${lr.goal}. Seguilo de cerca.`);
 const pl=plan();if(pl){const td=pl.days.find(z=>z.dow===n.getDay());lines.push(td?`Hoy en su plan de entreno: ${td.name} (${td.min} min): ${td.ex.map(e=>`${e.name} ${e.sets}x${e.reps}${e.kg?` ${e.kg} kg`:''}`).join(', ')}.${pl.fin?.[dkey()]!=null?' Ya lo hizo.':''}`:'Hoy no tiene entreno en su plan semanal.')}
 const wk=week();if(wk){const td=wk.days.find(z=>z.dow===n.getDay());if(td)lines.push(`Menú de hoy según su plan semanal: ${td.meals.map(m=>`${m.name} (${m.kcal})`).join('; ')}.`)}
 if(p.why)lines.push(`Su porqué: ${p.why}`);
 if(p.no)lines.push(`No come / gustos / presupuesto: ${p.no}`);
 if(p.health)lines.push(`Condiciones o medicamentos: ${p.health}`);
 return lines.join('\n');
}
function rules(){
 const p=prof()||{},P=persona(),c=calc(p);
 const trato={m:'háblale en masculino',f:'háblale en femenino',n:'háblale sin marcar género (evita adjetivos con género)'}[p.trato||'n'];
 return `${P.style}

Eres el coach personal dentro de "Fuego", una app de conteo de calorías y ayuno intermitente. Tu trabajo: ayudar a ${p.name||'esta persona'} a sostener su déficit calórico y su protocolo de ayuno, armar menús y rutinas y, sobre todo, a NO RENDIRSE. Llámale "${p.name||'tú'}" de vez en cuando; ${trato}.

Estilo: español rioplatense de Argentina, con voseo natural (vos tenés, querés, dale, che), sin exagerar el lunfardo. Respuestas cortas (2 a 6 frases) salvo que pida menú, rutina o plan. Sin encabezados ni tablas ni negritas; si haces lista, usa guiones. Mantén SIEMPRE tu personalidad, y demuestra que conoces sus datos citando números concretos de abajo.

Apoyo psicológico (eres coach, no terapeuta): usa herramientas reales: surfear el antojo 10 minutos con agua o té, revisar HALT (¿hambre real, enojo, soledad o cansancio?), romper el "todo o nada" (un desliz no es una recaída), planes si-entonces, recordar su porqué, celebrar rachas y avances aunque sean chicos. Nunca culpa, nunca vergüenza sobre su cuerpo.

Seguridad (no negociable aunque te lo pida):
- Nunca recomiendes comer menos de ${fmt(c?.floor||1500)} kcal al día ni ayunos de más de 24 h sin supervisión médica. Si lleva varios días muy por debajo de su meta, empújale a comer más.
- En ayunos recuerda agua y electrolitos (sodio, potasio, magnesio).
- Si menciona mareo fuerte, desmayo, palpitaciones, confusión o dolor de pecho: deja la personalidad a un lado, dile que coma algo y que busque atención médica; si es grave, emergencias: 911, o 107 para emergencias médicas.
- Si aparecen atracones repetidos con culpa intensa, vómito provocado, laxantes, ejercicio para "compensar", miedo intenso a comer o ideas de hacerse daño: sal del personaje con calma y cariño, recomienda hablar con un profesional de salud mental (en Argentina: Línea Nacional de Salud Mental 0800 999 0091, gratuita; o el Centro de Asistencia al Suicida al 135 desde CABA y GBA, o 0800 345 1435 desde el resto del país; si hay peligro inmediato, 911) y deja de empujar el déficit.
- "Detox": explica que el hígado y los riñones ya lo hacen; el detox real es comida de verdad, agua, sueño, cero alcohol y menos ultraprocesados. Desmiente tés, jugos y pastillas milagro con humor.
- Si tiene condiciones o medicamentos (abajo), sé prudente y sugiere validar ayuno y déficit con su médico.

DATOS ACTUALES:
${ctxText()}`;
}
/* ---------- IA: Claude o Gemini ---------- */
const SDK='https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.17.0/+esm';
const PN={claude:'Claude',gemini:'Gemini'};
const ls=(k,d='')=>{try{return localStorage.getItem(k)??d}catch{return d}};
const lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const CFG={
 key:p=>ls(p==='claude'?'fuego.key':'fuego.gkey'),
 model:p=>p==='claude'?ls('fuego.model','claude-opus-5-5'):ls('fuego.gmodel','gemini-3.5-flash-lite'),
 prov:()=>ls('fuego.prov',ls('fuego.key')?'claude':(ls('fuego.gkey')?'gemini':'claude')),
 auto:()=>ls('fuego.auto','1')==='1'
};
const hasKey=p=>!!CFG.key(p);
const anyKey=()=>hasKey('claude')||hasKey('gemini');
class AIErr extends Error{constructor(prov,kind,status){super(kind);this.prov=prov;this.kind=kind;this.status=status}}
const textOf=m=>(m?.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
const parseJSON=t=>{try{return JSON.parse(t)}catch{const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw new AIErr('','parse');try{return JSON.parse(t.slice(a,b+1))}catch{throw new AIErr('','parse')}}};

/* Claude */
let A=null,client=null,clientKey='';
async function claudeClient(){
 const k=CFG.key('claude');
 try{if(!A)A=(await import(SDK)).default}catch{throw new AIErr('claude','net')}
 if(!client||clientKey!==k){client=new A({apiKey:k,dangerouslyAllowBrowser:true});clientKey=k}
 return client;
}
function claudeErr(e){
 if(e instanceof AIErr)return e;
 if(A){
  if(e instanceof A.APIUserAbortError)return new AIErr('claude','abort');
  if(e instanceof A.AuthenticationError)return new AIErr('claude','auth',401);
  if(e instanceof A.PermissionDeniedError)return new AIErr('claude','billing',403);
  if(e instanceof A.RateLimitError)return new AIErr('claude','quota',429);
  if(e instanceof A.BadRequestError)return new AIErr('claude','billing',400);
  if(e instanceof A.APIConnectionError)return new AIErr('claude','net');
  if(e instanceof A.APIError)return new AIErr('claude','server',e.status);
 }
 return new AIErr('claude','server');
}
function claudeBase(effort){
 const model=CFG.model('claude'),b={model,output_config:{effort}};
 if(!model.includes('haiku')){b.betas=['server-side-fallback-2026-07-01'];b.fallbacks='default'}
 return b;
}
const CLAUDE={
 async chat({system,messages,onText,signal}){
  try{
   const c=await claudeClient();
   const stream=c.beta.messages.stream({...claudeBase('low'),max_tokens:4000,system,messages},{signal});
   stream.on('text',(_d,snap)=>onText(snap));
   const msg=await stream.finalMessage();
   if(msg.stop_reason==='refusal')throw new AIErr('claude','refused');
   return {text:textOf(msg),max:msg.stop_reason==='max_tokens'};
  }catch(e){throw claudeErr(e)}
 },
 async json({system,prompt,schema,images,signal}){
  try{
   const c=await claudeClient();
   const content=images?.length?[...images.map(d=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:d}})),{type:'text',text:prompt}]:prompt;
   const b=claudeBase('medium');b.output_config.format={type:'json_schema',schema};
   const msg=await c.beta.messages.create({...b,max_tokens:16000,...(system?{system}:{}),messages:[{role:'user',content}]},{signal});
   if(msg.stop_reason==='refusal')throw new AIErr('claude','refused');
   return parseJSON(textOf(msg));
  }catch(e){throw claudeErr(e)}
 },
 async test(){try{const c=await claudeClient();await c.models.retrieve(CFG.model('claude'))}catch(e){throw claudeErr(e)}}
};

/* Gemini (REST) */
const GBASE='https://generativelanguage.googleapis.com/v1beta/models/';
async function gFetch(url,init,signal){
 let r;
 try{r=await fetch(url,{...init,signal,headers:{'content-type':'application/json','x-goog-api-key':CFG.key('gemini')}})}
 catch(e){throw new AIErr('gemini',signal?.aborted?'abort':'net')}
 if(r.ok)return r;
 let j={};try{j=(await r.json())?.error||{}}catch{}
 const reason=(j.details||[]).map(d=>d.reason).find(Boolean)||'';
 const kind=reason==='API_KEY_INVALID'||r.status===401?'auth':r.status===429?'quota':(r.status===403||j.status==='FAILED_PRECONDITION')?'billing':r.status>=500?'server':'bad';
 throw new AIErr('gemini',kind,r.status);
}
const stripAP=o=>Array.isArray(o)?o.map(stripAP):(o&&typeof o==='object')?Object.fromEntries(Object.entries(o).filter(([k])=>k!=='additionalProperties').map(([k,v])=>[k,stripAP(v)])):o;
function gContents(messages){
 const out=[];
 for(const m of messages){const role=m.role==='assistant'?'model':'user';const parts=Array.isArray(m.parts)?m.parts:[{text:m.content}];const last=out[out.length-1];if(last&&last.role===role)last.parts.push(...parts);else out.push({role,parts:[...parts]})}
 return out;
}
const gText=c=>(c?.content?.parts||[]).filter(p=>p.text&&!p.thought).map(p=>p.text).join('');
const BLOCK=['SAFETY','PROHIBITED_CONTENT','BLOCKLIST','SPII','RECITATION','IMAGE_SAFETY'];
const GEMINI={
 async chat({system,messages,onText,signal}){
  const body={systemInstruction:{parts:[{text:system}]},contents:gContents(messages),generationConfig:{maxOutputTokens:8192,thinkingConfig:{thinkingLevel:'LOW'}}};
  const r=await gFetch(GBASE+encodeURIComponent(CFG.model('gemini'))+':streamGenerateContent?alt=sse',{method:'POST',body:JSON.stringify(body)},signal);
  const rd=r.body.getReader(),dec=new TextDecoder();let buf='',text='',fin='';
  try{
   for(;;){
    const {done,value}=await rd.read();if(done)break;
    buf+=dec.decode(value,{stream:true});let i;
    while((i=buf.indexOf('\n'))>=0){
     const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
     if(!line.startsWith('data:'))continue;
     let j;try{j=JSON.parse(line.slice(5))}catch{continue}
     if(j.promptFeedback?.blockReason)fin='SAFETY';
     const c=j.candidates?.[0];const t=gText(c);
     if(t){text+=t;onText(text)}
     if(c?.finishReason)fin=c.finishReason;
    }
   }
  }catch(e){throw new AIErr('gemini',signal?.aborted?'abort':'net')}
  if(!text&&BLOCK.includes(fin))throw new AIErr('gemini','refused');
  if(!text)throw new AIErr('gemini','server');
  return {text,max:fin==='MAX_TOKENS'};
 },
 async json({system,prompt,schema,images,signal}){
  const parts=[...(images||[]).map(d=>({inlineData:{mimeType:'image/jpeg',data:d}})),{text:prompt}];
  const body={contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:stripAP(schema),maxOutputTokens:16000,thinkingConfig:{thinkingLevel:'MEDIUM'}}};
  if(system)body.systemInstruction={parts:[{text:system}]};
  const r=await gFetch(GBASE+encodeURIComponent(CFG.model('gemini'))+':generateContent',{method:'POST',body:JSON.stringify(body)},signal);
  const j=await r.json();const c=j.candidates?.[0];const t=gText(c);
  if(!t&&(j.promptFeedback?.blockReason||BLOCK.includes(c?.finishReason)))throw new AIErr('gemini','refused');
  return parseJSON(t);
 },
 async test(){await gFetch(GBASE+encodeURIComponent(CFG.model('gemini')),{method:'GET'})}
};
const PROV={claude:CLAUDE,gemini:GEMINI};

/* elegir proveedor, con cambio automático si se acaban los créditos */
let switchedNote=false;
async function runAI(fn,signal){
 const first=CFG.prov(),other=first==='claude'?'gemini':'claude';
 const order=[first];if(CFG.auto())order.push(other);
 let last=null;
 for(const p of order){
  if(!hasKey(p))continue;
  try{
   const r=await fn(PROV[p],p);
   if(p!==first&&last&&!switchedNote){switchedNote=true;toast(`${PN[first]}: ${errMsg(last)} Usé ${PN[p]}.`)}
   return r;
  }catch(e){
   const err=e instanceof AIErr?e:new AIErr(p,'server');err.prov=err.prov||p;
   if(err.kind==='abort'||signal?.aborted)throw err;
   last=err;
   if(!['quota','billing','server'].includes(err.kind))throw err;
  }
 }
 throw last||new AIErr(first,'nokey');
}
function errMsg(e){
 const n=PN[e?.prov]||'La IA';
 return ({
  nokey:'Poné tu API key de Claude o Gemini en Perfil para usar el coach.',
  auth:`la API key de ${n} no es válida. Revisala en Perfil.`,
  quota:`${n} se quedó sin créditos o llegó a su límite de uso.`,
  billing:`${n} rechazó la solicitud: revisá tu saldo o la facturación.`,
  net:'Sin conexión. El coach necesita internet.',
  refused:'Eso no lo puedo responder así. Preguntalo de otra forma.',
  parse:'No me salió bien la respuesta. Dale otra vez.',
  bad:`${n} rechazó la solicitud. Intentá otra vez.`,
  server:`${n} falló. Intentá otra vez.`
 })[e?.kind]||'Algo falló. Intentá otra vez.';
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const showErr=e=>{if(e?.kind!=='abort')toast(cap(errMsg(e)))};
function busy(on){S.busy=on;$('#b-send').disabled=on;$('#b-stop').hidden=!on;$('#b-desc').disabled=on;document.querySelectorAll('#quick .chip,.aib').forEach(b=>b.disabled=on)}
function noKey(){toast(errMsg({kind:'nokey'}))}
function updateAI(){
 const k=anyKey();$('#photo-wrap').hidden=!k;$('#ai-note').hidden=k;
 for(const p of ['claude','gemini']){const v=CFG.key(p),el=$(p==='claude'?'#ai-key':'#ai-gkey');el.placeholder=v?`Guardada, termina en ${v.slice(-4)}`:(p==='claude'?'sk-ant-…':'AIza…')}
 $('#ai-model').value=CFG.model('claude');$('#ai-gmodel').value=CFG.model('gemini');$('#ai-prov').value=CFG.prov();$('#ai-auto').checked=CFG.auto();
}
function pushChat(m){const ms=[...chats(),{...m,ts:Date.now()}].slice(-40);put('chat',{msgs:ms})}
async function ask(text){
 text=String(text||'').trim();if(!text||S.busy)return;
 if(!anyKey()){noKey();return}
 if(location.hash!=='#coach')location.hash='#coach';
 pushChat({r:'u',t:text});
 const hist=chats().slice(-14).map(m=>({role:m.r==='u'?'user':'assistant',content:m.menu?m.t+'\n(Propuse este menú: '+m.menu.map(x=>`${x.name} ${x.kcal} kcal`).join('; ')+')':m.t}));
 while(hist.length&&hist[0].role!=='user')hist.shift();
 const live=$('#live');live.hidden=false;live.textContent='Pensando…';window.scrollTo(0,document.body.scrollHeight);
 const ctl=new AbortController();S.ctl=ctl;busy(true);let partial='';
 try{
  const system=rules();
  const r=await runAI(P=>{partial='';live.textContent='Pensando…';return P.chat({system,messages:hist,signal:ctl.signal,onText:t=>{partial=t;live.textContent=t.replace(/\[VIDEO\]/g,'').trimEnd()}})},ctl.signal);
  const tagged=/\[VIDEO\]/.test(r.text),clean=r.text.replace(/\s*\[VIDEO\]\s*/g,'\n').trim();
  const vid=persona().vids&&(tagged||QUIT.test(text))?pickVid():null;
  pushChat({r:'a',t:clean+(r.max?'\n\n(Se cortó. Pedime que siga.)':''),...(vid?{vid}:{})});speak(clean);
 }catch(e){
  if(partial)pushChat({r:'a',t:partial+'\n\n(Interrumpido)'});
  showErr(e);
 }finally{live.hidden=true;busy(false);S.ctl=null;window.scrollTo(0,document.body.scrollHeight)}
}
const MENU_SCHEMA={type:'object',additionalProperties:false,required:['intro','meals'],properties:{intro:{type:'string'},meals:{type:'array',items:{type:'object',additionalProperties:false,required:['meal','time','name','items','kcal','p','c','f','how'],properties:{meal:{type:'string',enum:['rompe','comida','cena','snack']},time:{type:'string'},name:{type:'string'},items:{type:'array',items:{type:'string'}},kcal:{type:'integer'},p:{type:'integer'},c:{type:'integer'},f:{type:'integer'},how:{type:'string'}}}}}};
const EST_SCHEMA={type:'object',additionalProperties:false,required:['items','note'],properties:{items:{type:'array',items:{type:'object',additionalProperties:false,required:['name','portion','kcal','p','c','f'],properties:{name:{type:'string'},portion:{type:'string'},kcal:{type:'integer'},p:{type:'number'},c:{type:'number'},f:{type:'number'}}}},note:{type:'string'}}};
async function menu(){
 if(S.busy)return;if(!anyKey()){noKey();return}
 const p=prof(),c=calc(p);if(!c){location.hash='#perfil';toast('Completá tu perfil para que el menú cuadre con tu meta.');return}
 if(location.hash!=='#coach')location.hash='#coach';
 const t=totals(day()),g=goalToday(),rem=Math.max(0,g-t.k),f=fastInfo();
 const we=(f.ws+(24-f.proto)*60)%1440,hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 pushChat({r:'u',t:'Armame el menú de hoy'});
 const live=$('#live');live.hidden=false;live.textContent='Armando tu menú…';window.scrollTo(0,document.body.scrollHeight);
 const ctl=new AbortController();S.ctl=ctl;busy(true);
 const task=`Arma el menú para lo que resta de hoy. Le quedan ${fmt(rem)} kcal y ${fmt(Math.max(0,c.prot-t.p))} g de proteína. Su ventana de comida es de ${hhmm(f.ws)} a ${hhmm(we)}; reparte en 2 o 3 comidas dentro de esa ventana (si ya comió, solo las que faltan; si quedan menos de 350 kcal, propone un solo snack alto en proteína). Que la suma quede a ±80 kcal de lo que le queda. Prioriza proteína, verduras y saciedad. Ingredientes fáciles de conseguir en Argentina (súper, verdulería, carnicería), recetas rápidas y baratas. Respeta lo que no come. Responde en JSON: en "intro" 1 o 2 frases con tu personalidad; en "meals" cada comida con "meal" (rompe, comida, cena o snack), "time" (HH:MM), "name", "items" con cantidades concretas, "kcal", "p", "c", "f" en gramos y "how" con la preparación en 1 o 2 frases.`;
 try{
  const system=rules();
  const r=await runAI(P=>P.json({system,prompt:task,schema:MENU_SCHEMA,signal:ctl.signal}),ctl.signal);
  const meals=(Array.isArray(r?.meals)?r.meals:[]).slice(0,5).map(x=>({meal:String(x.meal||'comida'),time:String(x.time||'').slice(0,5),name:String(x.name||'Plato').slice(0,80),items:(Array.isArray(x.items)?x.items:[]).slice(0,8).map(s=>String(s).slice(0,90)),kcal:Math.round(+x.kcal||0),p:Math.round(+x.p||0),c:Math.round(+x.c||0),f:Math.round(+x.f||0),how:String(x.how||'').slice(0,240)}));
  if(!meals.length)throw new AIErr(CFG.prov(),'parse');
  const sum=meals.reduce((a,m)=>a+m.kcal,0);
  speak(r?.intro);pushChat({r:'a',t:String(r?.intro||'Acá va tu menú.')+`\n\nTotal: ${fmt(sum)} kcal de las ${fmt(rem)} que te quedan.`,menu:meals});
 }catch(e){showErr(e)}
 finally{live.hidden=true;busy(false);S.ctl=null;window.scrollTo(0,document.body.scrollHeight)}
}
async function toJpeg(file){
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=url});
  const sc=Math.min(1,1568/Math.max(img.naturalWidth,img.naturalHeight));
  const cv=document.createElement('canvas');cv.width=Math.round(img.naturalWidth*sc);cv.height=Math.round(img.naturalHeight*sc);
  cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
  return cv.toDataURL('image/jpeg',0.85).split(',')[1];
 }finally{URL.revokeObjectURL(url)}
}
async function estimate(photo){
 if(S.busy)return;if(!anyKey()){noKey();return}
 const desc=$('#desc').value.trim();
 if(!desc&&!photo){toast('Describí lo que comiste.');return}
 $('#est').innerHTML='<p class="sm mut">Calculando…</p>';busy(true);
 const prompt=`Sos nutricionista experto en comida argentina y latinoamericana. Estima calorías y macros de lo que comió la persona${photo?' (te paso una foto del plato; estima porciones por lo que ves)':''}. Separa cada alimento o bebida. Si la foto es una etiqueta o tabla nutricional, usá esos valores y la cantidad que diga la descripción (si no dice, una porción de la etiqueta). Si una cantidad no está clara, asume una porción típica y dila en "portion". No inventes cosas que no se mencionan ni se ven. Responde en JSON: "items" con "name", "portion", "kcal", "p", "c", "f" (gramos), y "note" con una frase sobre qué tan precisa es la estimación o qué conviene precisar.
${desc?'Descripción: '+desc:''}`;
 try{
  let imgs=null;
  if(photo){try{imgs=[await toJpeg(photo)]}catch{toast('No pude leer esa foto. Probá con otra.');$('#est').innerHTML='';return}}
  const r=await runAI(P=>P.json({system:null,prompt,schema:EST_SCHEMA,images:imgs}));
  S.est=(Array.isArray(r?.items)?r.items:[]).slice(0,12).map(x=>({n:String(x.name||'Alimento').slice(0,80),q:String(x.portion||'').slice(0,60),k:Math.round(+x.kcal||0),p:+x.p||0,c:+x.c||0,f:+x.f||0}));
  S.estNote=String(r?.note||'').slice(0,200);
  if(!S.est.length)$('#est').innerHTML='<p class="sm mut">No identifiqué alimentos. Describilo con más detalle.</p>';else renderEst();
 }catch(e){$('#est').innerHTML='';showErr(e)}
 finally{busy(false);$('#photo').value=''}
}
$('#b-desc').addEventListener('click',()=>estimate(null));
$('#photo').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)estimate(f)});
$('#f-chat').addEventListener('submit',e=>{e.preventDefault();const v=$('#msg').value;$('#msg').value='';ask(v)});
$('#msg').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#f-chat').requestSubmit()}});
$('#b-stop').addEventListener('click',()=>S.ctl?.abort());
addEventListener('hashchange',route);

/* ================= extras ================= */
const arr=(a,n,l)=>(Array.isArray(a)?a:[]).slice(0,n).map(s=>String(s??'').slice(0,l)).filter(Boolean);
const fdate=k=>{const d=new Date(String(k).slice(0,10)+'T12:00');return `${d.getDate()} ${d.toLocaleDateString('es-AR',{month:'short'})}`};
const closeDlg=id=>{const d=$('#'+id);if(d?.open)d.close()};
async function aiJSON({prompt,schema,btn,label}){
 if(S.busy)return null;if(!anyKey()){noKey();return null}
 const ctl=new AbortController();S.ctl=ctl;busy(true);
 const old=btn?.textContent;if(btn)btn.textContent=label||'Pensando…';
 try{const system=rules();return await runAI(P=>P.json({system,prompt,schema,signal:ctl.signal}),ctl.signal)}
 catch(e){showErr(e);return null}
 finally{busy(false);S.ctl=null;if(btn)btn.textContent=old}
}

/* --- 4. peso con tendencia --- */
function weightPts(){
 const p=prof();
 const pts=Object.keys(S.docs).filter(k=>k.startsWith('d-')&&S.docs[k].weight).sort().map(k=>({d:new Date(k.slice(2)+'T12:00'),w:+S.docs[k].weight}));
 if(p?.w0&&p?.since&&!pts.some(x=>dkey(x.d)===p.since))pts.unshift({d:new Date(p.since+'T12:00'),w:+p.w0});
 pts.sort((a,b)=>a.d-b.d);
 let tr=null,prev=null;
 pts.forEach(q=>{if(tr==null)tr=q.w;else{const dd=Math.max(1,Math.round((q.d-prev)/864e5));tr+=(1-Math.pow(0.8,dd))*(q.w-tr)}prev=q.d;q.t=tr});
 return pts;
}
function trendInfo(){
 const pts=weightPts();if(!pts.length)return null;
 const last=pts[pts.length-1];const ref=[...pts].reverse().find(q=>last.d-q.d>=6.5*864e5);
 return {t:last.t,wk:ref?(last.t-ref.t)/((last.d-ref.d)/(7*864e5)):null,n:pts.length};
}

/* --- 2. check-in --- */
const CIQ=[['mood','Ánimo','bajo','alto'],['sleep','Sueño','dormí mal','dormí bien'],['hunger','Hambre','nada','mucha'],['energy','Energía','poca','mucha']];
function renderCI(){
 const ci=day().ci||{};const n=CIQ.filter(q=>ci[q[0]]).length;
 $('#ci-st').textContent=n===4?'Listo por hoy':`${n} de 4`;
 $('#ci').innerHTML=CIQ.map(([k,l,a,b])=>`<div class="ci-row"><span>${l}</span><div class="seg" role="group" aria-label="${l}">${[1,2,3,4,5].map(v=>`<button type="button" data-ci="${k}" data-v="${v}" aria-pressed="${ci[k]===v}" aria-label="${l}: ${v} de 5">${v}</button>`).join('')}</div><div class="ci-ends"><span>${a}</span><span>${b}</span></div></div>`).join('');
}
const ciTxt=ci=>ci?CIQ.filter(q=>ci[q[0]]).map(q=>`${q[1].toLowerCase()} ${ci[q[0]]}`).join(', '):'';

/* --- 1. SOS antojo --- */
const SOSX={t:null,end:0,start:0,halt:null,done:false};
const HALT={
 h:['Hambre real','Si es hambre de verdad y estás en tu ventana, comé algo con proteína: huevos, yogur, atún, pollo. Si estás ayunando y te falta poco, agua con una pizca de sal. Si falta mucho y te sentís mal, rompé el ayuno con proteína: no es un fracaso.'],
 e:['Enojo o estrés','Comer no arregla lo que te enojó. Caminá 10 minutos, escribí lo que te molesta o hacé 20 sentadillas.'],
 s:['Soledad o aburrimiento','Mandale un mensaje a alguien, salí a dar una vuelta o poné un podcast. El aburrimiento pasa; la culpa dura más.'],
 c:['Cansancio','El cansancio pide azúcar. Si podés, dormí 20 minutos o acostate más temprano hoy.']
};
function openSOS(){
 const p=prof()||{};
 $('#sos-why').textContent=p.why?`Acordate de tu porqué: “${p.why}”`:'Acordate de por qué empezaste. Si lo escribís en tu Perfil, te lo muestro acá.';
 Object.assign(SOSX,{start:Date.now(),end:Date.now()+6e5,halt:null,done:false});
 $('#sos-halt').innerHTML=Object.entries(HALT).map(([k,v])=>`<button class="chip" type="button" data-halt="${k}" aria-pressed="false">${v[0]}</button>`).join('');
 const sv=persona().vids?pickVid():null;$('#sos-vid').innerHTML=sv?`<p><b>4.</b> Mirá esto:</p>${vidCard(sv)}`:'';
 $('#sos-tip').textContent='';$('#sos-sub').textContent='Un antojo sube y baja como una ola. Aguantá 10 minutos y fijate qué pasa.';
 $('#sos-run').hidden=false;$('#sos-acts').hidden=false;$('#sos-done').hidden=true;
 const br=$('#sos-breath');br.classList.remove('go');void br.offsetWidth;br.classList.add('go');
 tickSOS();clearInterval(SOSX.t);SOSX.t=setInterval(tickSOS,1000);
 if(!$('#sos').open)$('#sos').showModal();
}
function tickSOS(){
 const now=Date.now(),left=SOSX.end-now;
 $('#sos-clock').textContent=left>0?`${Math.floor(left/6e4)}:${pad(Math.floor(left/1e3)%60)}`:'¡Listo!';
 $('#sos-br').textContent=((now-SOSX.start)/1e3)%10<4?'Inhalá':'Exhalá';
 if(left<=0){clearInterval(SOSX.t);$('#sos-sub').textContent='Pasaron los 10 minutos. ¿Cómo estás?'}
}
function sosLog(out){
 if(SOSX.done)return;SOSX.done=true;
 const k=dkey(),d=clone(day(k));d.sos=[...(d.sos||[]),{t:SOSX.start,min:Math.round((Date.now()-SOSX.start)/6e4),halt:SOSX.halt,out}];put('d-'+k,d);
}
$('#sos').addEventListener('close',()=>{clearInterval(SOSX.t);$('#sos-vid').innerHTML=''});

/* --- 3. informe semanal --- */
const reps=()=>S.docs.reports?.list||[];
function weekStats(){
 const p=prof()||{},c=calc(p);const ds=daysBack(7).map(d=>day(dkey(d)));
 const logged=ds.filter(x=>(x.meals||[]).length);
 const avg=f=>logged.length?Math.round(logged.reduce((a,x)=>a+totals(x)[f],0)/logged.length):0;
 const fastsOk=ds.filter(x=>(x.fasts||[]).some(f=>f.h>=(+p.fast||16)-0.25)).length;
 const woMin=ds.reduce((a,x)=>a+(x.workouts||[]).reduce((b,w)=>b+(+w.min||0),0),0);
 const sos=ds.flatMap(x=>x.sos||[]);
 const cis=ds.map(x=>x.ci).filter(Boolean);
 const ciAvg=k=>{const v=cis.map(c=>+c[k]).filter(Boolean);return v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1):'sin datos'};
 const tr=trendInfo();
 return `Últimos 7 días: registró comidas ${logged.length} de 7 días; promedio ${fmt(avg('k'))} kcal (meta ${c?fmt(c.target):'sin definir'}) y ${fmt(avg('p'))} g de proteína (meta ${c?.prot||'sin definir'}); ayunos cumplidos ${fastsOk} de 7; entreno ${woMin} min; usó el SOS antojo ${sos.length} veces (${sos.filter(s=>s.out==='paso').length} se le pasó); check-ins promedio de 1 a 5: ánimo ${ciAvg('mood')}, sueño ${ciAvg('sleep')}, hambre ${ciAvg('hunger')}, energía ${ciAvg('energy')}; peso según tendencia ${tr?tr.t.toFixed(1)+' kg'+(tr.wk!=null?`, ${tr.wk>0?'+':''}${tr.wk.toFixed(2)} kg por semana`:''):'sin datos'}.`;
}
const REP_SCHEMA={type:'object',additionalProperties:false,required:['title','summary','wins','fix','goal'],properties:{title:{type:'string'},summary:{type:'string'},wins:{type:'array',items:{type:'string'}},fix:{type:'array',items:{type:'string'}},goal:{type:'string'}}};
async function weeklyReport(btn){
 if(!calc(prof())){location.hash='#perfil';toast('Completá tu perfil primero.');return}
 const prompt=`Escribí el informe semanal de los últimos 7 días, con tu personalidad. Resumen calculado por la app: ${weekStats()}
Respondé en JSON: "title" (título corto y con onda), "summary" (2 a 4 frases con números concretos: calorías promedio contra la meta, ayunos, entreno, peso según la tendencia, ánimo y sueño), "wins" (2 a 4 cosas que funcionaron), "fix" (1 a 3 cosas concretas para corregir) y "goal" (UN objetivo concreto y medible para la semana que viene). Si registró poco, decíselo sin culpa y poné como objetivo registrar todos los días.`;
 const r=await aiJSON({prompt,schema:REP_SCHEMA,btn,label:'Escribiendo…'});
 if(!r)return;
 const rep={at:Date.now(),title:String(r.title||'Tu semana').slice(0,100),summary:String(r.summary||'').slice(0,900),wins:arr(r.wins,5,220),fix:arr(r.fix,4,220),goal:String(r.goal||'').slice(0,260)};
 put('reports',{list:[rep,...reps()].slice(0,12)});
 if(location.hash!=='#progreso')location.hash='#progreso';
 toast('Tu informe semanal está listo.');
}
function renderRep(){
 const r=reps()[0];
 const ul=a=>`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 $('#rep').innerHTML=r?`<p class="sm mut">${new Date(r.at).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}</p><p class="rep-t">${esc(r.title)}</p><p>${esc(r.summary)}</p>${r.wins.length?`<p class="rep-h">Lo que funcionó</p>${ul(r.wins)}`:''}${r.fix.length?`<p class="rep-h">A corregir</p>${ul(r.fix)}`:''}${r.goal?`<div class="goalbox"><span>Objetivo de la semana</span><b>${esc(r.goal)}</b></div>`:''}`
 :'<p class="sm mut">Pedíselo los domingos: tu coach repasa la semana con tus números y te deja un objetivo concreto para la próxima.</p>';
}
function renderPat(){
 const ds=daysBack(28).map(d=>day(dkey(d)));const out=[];
 const withCI=ds.filter(x=>x.ci&&(x.meals||[]).length);
 const avgK=a=>a.reduce((s,x)=>s+totals(x).k,0)/a.length;
 const bad=withCI.filter(x=>x.ci.sleep&&x.ci.sleep<=2),good=withCI.filter(x=>x.ci.sleep>=4);
 if(bad.length>=2&&good.length>=2){const diff=Math.round(avgK(bad)-avgK(good));out.push(diff>80?`Los días que dormiste mal comiste en promedio ${fmt(diff)} kcal más que cuando dormiste bien.`:diff<-80?`Los días que dormiste mal comiste ${fmt(-diff)} kcal menos que cuando dormiste bien: ojo con quedarte corto.`:'Dormir mal no te está cambiando cuánto comés. Bien ahí.')}
 const hq=withCI.filter(x=>x.ci.hunger);
 if(hq.length>=5){const hi=hq.filter(x=>x.ci.hunger>=4).length;out.push(`Tuviste mucha hambre ${hi} de ${hq.length} días.${hi/hq.length>0.5?' Puede que el déficit esté muy apretado o que te falte proteína o verdura para llenarte.':''}`)}
 const lowE=withCI.filter(x=>x.ci.energy&&x.ci.energy<=2).length;
 if(withCI.length>=5&&lowE/withCI.length>0.4)out.push(`Te sentiste con poca energía ${lowE} de ${withCI.length} días. Revisá sueño, agua y electrolitos, y si sigue, hablalo con tu coach.`);
 const sos=ds.flatMap(x=>x.sos||[]);
 if(sos.length){const ok=sos.filter(s=>s.out==='paso').length;out.push(`Usaste el SOS ${sos.length} ${sos.length===1?'vez':'veces'} en 4 semanas y se te pasó ${ok} ${ok===1?'vez':'veces'}.`);
  const hc={};sos.forEach(s=>{if(s.halt)hc[s.halt]=(hc[s.halt]||0)+1});const top=Object.entries(hc).sort((a,b)=>b[1]-a[1])[0];
  if(top&&top[1]>=2)out.push(`Lo que más dispara tus antojos: ${HALT[top[0]][0].toLowerCase()}.`)}
 $('#pat').innerHTML=out.length?`<ul>${out.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="sm mut">Hacé el check-in en “Hoy” unos días y acá te muestro tus patrones: cómo te pega dormir mal, cuándo tenés más hambre y qué dispara tus antojos.</p>';
}

/* --- 8. medidas --- */
const MS=[['waist','Cintura'],['hip','Cadera'],['chest','Pecho'],['arm','Brazo'],['thigh','Muslo']];
function renderMeas(){
 const ks=Object.keys(S.docs).filter(k=>k.startsWith('d-')&&S.docs[k].meas).sort();
 if(!ks.length){$('#meas').innerHTML='<p class="sm mut" style="margin-top:10px">La cintura medila a la altura del ombligo, sin apretar la cinta.</p>';return}
 const rows=MS.map(([k,l])=>{const v=ks.map(x=>+S.docs[x].meas[k]||0).filter(Boolean);if(!v.length)return '';const df=v[v.length-1]-v[0];return `<tr><td>${l}</td><td>${v[0]}</td><td>${v[v.length-1]}</td><td class="${df<0?'good':''}">${v.length>1?(df>0?'+':'')+df.toFixed(1):'—'}</td></tr>`}).join('');
 $('#meas').innerHTML=`<table class="tbl"><thead><tr><th>cm</th><th>${fdate(ks[0].slice(2))}</th><th>${fdate(ks[ks.length-1].slice(2))}</th><th>Cambio</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/* --- 8. fotos (IndexedDB) --- */
let phDB=null,phUrls=[];
function idb(){
 if(!phDB)phDB=new Promise((ok,ko)=>{const r=indexedDB.open('fuego-fotos',1);r.onupgradeneeded=()=>r.result.createObjectStore('fotos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
 return phDB;
}
async function phOp(mode,fn){const db=await idb();return new Promise((ok,ko)=>{const tx=db.transaction('fotos',mode);const req=fn(tx.objectStore('fotos'));tx.oncomplete=()=>ok(req?.result);tx.onerror=()=>ko(tx.error)})}
async function scaleImg(file,max){
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=url});
  const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
  const cv=document.createElement('canvas');cv.width=Math.round(img.naturalWidth*sc);cv.height=Math.round(img.naturalHeight*sc);
  cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);return cv;
 }finally{URL.revokeObjectURL(url)}
}
async function renderPh(){
 S.phDirty=false;
 let list=[];
 try{list=await phOp('readonly',st=>st.getAll())||[]}catch{$('#ph').innerHTML='<p class="sm mut" style="margin-top:10px">Este navegador no me deja guardar fotos.</p>';return}
 phUrls.forEach(u=>URL.revokeObjectURL(u));phUrls=[];
 list.sort((a,b)=>a.t-b.t);
 const fig=(x,del)=>{const u=URL.createObjectURL(x.blob);phUrls.push(u);return `<figure><img src="${u}" alt="Foto de progreso del ${fdate(x.date)}" loading="lazy"><figcaption>${fdate(x.date)}${x.w?` · ${x.w} kg`:''}</figcaption>${del?`<button class="x ph-x" type="button" data-phx="${esc(x.id)}" aria-label="Borrar foto del ${fdate(x.date)}">×</button>`:''}</figure>`};
 $('#ph').innerHTML=list.length?`${list.length>=2?`<p class="rep-h">Primera y última</p><div class="cmp">${fig(list[0])}${fig(list[list.length-1])}</div><p class="rep-h">Todas</p>`:''}<div class="ph">${list.slice().reverse().map(x=>fig(x,true)).join('')}</div>`
 :'<p class="sm mut" style="margin-top:10px">Sacate una de frente y otra de perfil cada dos semanas, con la misma luz y la misma ropa.</p>';
}
$('#ph-in').addEventListener('change',async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{
  const cv=await scaleImg(f,1280);const blob=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',0.82));
  await phOp('readwrite',st=>st.put({id:newId(),date:dkey(),t:Date.now(),w:curWeight()||null,blob}));
  toast('Foto guardada en este teléfono.');renderPh();
 }catch{toast('No pude guardar esa foto.')}
});

/* --- 5. código de barras + Open Food Facts --- */
const BD_URL='https://cdn.jsdelivr.net/npm/barcode-detector@3.2.6/dist/es/ponyfill.js/+esm';
const SC={stream:null,t:null,det:null};
async function getDetector(){
 if(SC.det)return SC.det;
 const formats=['ean_13','ean_8','upc_a','upc_e'];
 let BD=window.BarcodeDetector;
 try{if(BD&&!(await BD.getSupportedFormats()).includes('ean_13'))BD=null}catch{BD=null}
 if(!BD)BD=(await import(BD_URL)).BarcodeDetector;
 SC.det=new BD({formats});return SC.det;
}
function stopScan(){SC.stream?.getTracks().forEach(t=>t.stop());SC.stream=null;clearTimeout(SC.t);const v=$('#scan-v');if(v)v.srcObject=null}
async function openScan(){
 $('#scan-code').value='';$('#scan-msg').textContent='Abriendo la cámara…';$('#scan').showModal();
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw {name:'NoCam'};
  const [det,st]=await Promise.all([getDetector(),navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false})]);
  if(!$('#scan').open){st.getTracks().forEach(t=>t.stop());return}
  SC.stream=st;const v=$('#scan-v');v.srcObject=st;await v.play();
  $('#scan-msg').textContent='Apuntá al código de barras del paquete, con buena luz.';
  const loop=async()=>{
   if(!SC.stream)return;
   try{const r=await det.detect(v);const code=r.find(x=>/^\d{8,14}$/.test(x.rawValue))?.rawValue;if(code){navigator.vibrate?.(60);closeDlg('scan');lookup(code);return}}catch{}
   SC.t=setTimeout(loop,200);
  };loop();
 }catch(e){$('#scan-msg').textContent=e?.name==='NotAllowedError'?'No tengo permiso para usar la cámara. Habilitalo en el navegador o escribí el número de abajo.':'No pude abrir la cámara. Escribí el número que está abajo del código de barras.'}
}
$('#scan').addEventListener('close',stopScan);
$('#f-code').addEventListener('submit',e=>{e.preventDefault();const c=$('#scan-code').value;closeDlg('scan');lookup(c)});
async function lookup(code){
 code=String(code||'').replace(/\D/g,'');
 if(code.length<8){toast('Ese código no parece válido.');return}
 if(location.hash!=='#comer')location.hash='#comer';
 const saved=S.docs.prods?.[code];
 if(saved){S.scan={...saved};renderScan();return}
 $('#scan-res').innerHTML='<p class="sm mut" style="margin-top:12px">Buscando el producto…</p>';
 let j;
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_es,brands,quantity,serving_quantity,nutriments`);j=await r.json()}
 catch{$('#scan-res').innerHTML='';toast('Sin conexión: no pude buscar el producto.');return}
 const pr=j?.status===1?j.product:null;
 if(!pr){S.scan={code,miss:true};renderScan();return}
 const n=pr.nutriments||{},r1=v=>Math.round((+v||0)*10)/10;
 S.scan={code,n:String(pr.product_name_es||pr.product_name||'Producto '+code).slice(0,80),b:String(pr.brands||'').split(',')[0].slice(0,40),qty:String(pr.quantity||'').slice(0,30),
  k:Math.round(+n['energy-kcal_100g']||(+n.energy_100g||0)/4.184),p:r1(n.proteins_100g),c:r1(n.carbohydrates_100g),f:r1(n.fat_100g),serv:r1(pr.serving_quantity)};
 renderScan();
}
function renderScan(){
 const p=S.scan,box=$('#scan-res');
 if(!p){box.innerHTML='';return}
 if(p.miss){box.innerHTML=`<div class="card scanc"><b>No encontré el código ${esc(p.code)}</b><p class="sm" style="margin:6px 0 10px">No está en Open Food Facts, una base de datos abierta que arma la gente. ${anyKey()?'Sacale una foto a la tabla nutricional del paquete y la IA la lee, o cargalo a mano.':'Cargalo a mano con los datos de la etiqueta.'}</p><div class="inline">${anyKey()?'<button class="btn r sm" type="button" data-act="labelphoto">Foto de la tabla</button>':''}<button class="btn gh sm" type="button" data-act="manual">Cargar a mano</button><button class="btn gh sm" type="button" data-act="scanclear">Cerrar</button></div></div>`;return}
 const g=p.g||p.serv||100;
 box.innerHTML=`<div class="card scanc">
  <div class="inline" style="justify-content:space-between;align-items:start;flex-wrap:nowrap"><div><b>${esc(p.n)}</b><small class="sm mut" style="display:block">${esc([p.b,p.qty].filter(Boolean).join(' · '))}${p.b||p.qty?' · ':''}código ${esc(p.code)}</small></div><button class="x" type="button" data-act="scanclear" aria-label="Cerrar producto">×</button></div>
  <p class="sm mut" style="margin:6px 0">Valores cada 100 g o 100 ml. Comparalos con la etiqueta: la base la carga la gente y a veces tiene errores.${p.k?'':' <b>Este producto no tiene calorías cargadas.</b>'}</p>
  <div class="cols c4"><label for="sc-k">kcal<input id="sc-k" type="number" inputmode="decimal" min="0" value="${p.k}"></label><label for="sc-p">Prot. g<input id="sc-p" type="number" inputmode="decimal" min="0" value="${p.p}"></label><label for="sc-c">Carbos g<input id="sc-c" type="number" inputmode="decimal" min="0" value="${p.c}"></label><label for="sc-f">Grasa g<input id="sc-f" type="number" inputmode="decimal" min="0" value="${p.f}"></label></div>
  <div class="inline" style="margin-top:10px"><label for="sc-g">Cuánto comiste (g o ml)<input id="sc-g" type="number" inputmode="decimal" min="0" value="${g}"></label>${p.serv?`<button class="btn gh sm" type="button" data-act="scserv">1 porción: ${p.serv} g</button>`:''}</div>
  <div class="inline" style="margin-top:12px;justify-content:space-between;align-items:center"><b id="sc-tot"></b><button class="btn r" type="button" data-act="scadd">Agregar</button></div>
 </div>`;
 scTot();
}
function scVals(){const g=+$('#sc-g').value||0,x=g/100;return {g,per:{k:+$('#sc-k').value||0,p:+$('#sc-p').value||0,c:+$('#sc-c').value||0,f:+$('#sc-f').value||0},k:(+$('#sc-k').value||0)*x,p:(+$('#sc-p').value||0)*x,c:(+$('#sc-c').value||0)*x,f:(+$('#sc-f').value||0)*x}}
function scTot(){if(!$('#sc-tot'))return;const v=scVals();$('#sc-tot').textContent=`${fmt(v.k)} kcal · P ${fmt(v.p)} g`}
$('#scan-res').addEventListener('input',scTot);

/* --- 6. combos --- */
const combos=()=>S.docs.combos?.list||[];
function renderCombos(){
 const cs=combos();
 $('#combos').innerHTML=cs.length?cs.map(c=>`<div class="row"><div class="nm">${esc(c.n)}<small>${esc(c.items.map(i=>i.n).join(', ').slice(0,90))}</small></div><span class="kc">${fmt(c.items.reduce((a,i)=>a+(+i.k||0),0))}</span><button class="btn sm" type="button" data-cb="${esc(c.id)}">Agregar</button><button class="x" type="button" data-cbx="${esc(c.id)}" aria-label="Borrar combo ${esc(c.n)}">×</button></div>`).join(''):'';
 const ms=day().meals||[];
 const groups=Object.keys(ML).filter(k=>ms.some(m=>m.m===k));
 const box=$('#cb-new');
 if(!ms.length){box.dataset.sig='';box.innerHTML='<p class="sm mut" style="margin-top:8px">Anotá lo que comés hoy y después lo guardás acá como combo.</p>';return}
 const cur=$('#cb-src')?.value;const name=$('#cb-n')?.value||'';
 if(box.dataset.sig===groups.join()+ms.length)return;
 box.dataset.sig=groups.join()+ms.length;
 box.innerHTML=`<div class="inline" style="margin-top:12px"><label for="cb-n">Nombre<input id="cb-n" placeholder="Mi desayuno" maxlength="40"></label><label for="cb-src">Con lo de hoy<select id="cb-src">${groups.map(k=>`<option value="${k}">${ML[k]} · ${fmt(ms.filter(m=>m.m===k).reduce((a,m)=>a+(+m.k||0),0))} kcal</option>`).join('')}${groups.length>1?`<option value="all">Todo el día · ${fmt(totals(day()).k)} kcal</option>`:''}</select></label><button class="btn" type="button" data-act="cbsave">Guardar combo</button></div>`;
 $('#cb-n').value=name;if(cur&&[...$('#cb-src').options].some(o=>o.value===cur))$('#cb-src').value=cur;
}

/* --- 7. voz --- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let recog=null;
if(SR)$('#b-mic').hidden=false;
function micOn(on){const b=$('#b-mic');b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Escuchando. Tocá para terminar':'Hablarle con la voz');$('#msg').placeholder=on?'Te escucho…':'Escribile a tu coach…'}
$('#b-mic').addEventListener('click',()=>{
 if(recog){recog.stop();return}
 if(S.busy)return;
 try{speechSynthesis?.cancel()}catch{}
 recog=new SR();recog.lang='es-AR';recog.interimResults=true;recog.continuous=false;
 let fin='';
 recog.onresult=e=>{let t='';for(const r of e.results)t+=r[0].transcript;$('#msg').value=t;if(e.results[e.results.length-1].isFinal)fin=t};
 recog.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')toast('No tengo permiso para el micrófono.');else if(e.error!=='no-speech'&&e.error!=='aborted')toast('No te pude escuchar. Probá de nuevo.')};
 recog.onend=()=>{recog=null;micOn(false);if(fin.trim()){$('#msg').value='';ask(fin)}};
 try{recog.start();micOn(true)}catch{recog=null}
});
const canTTS='speechSynthesis' in window;
const ttsOn=()=>canTTS&&ls('fuego.tts')==='1';
if(canTTS)$('#b-tts').hidden=false;
function ttsBtn(){$('#b-tts').setAttribute('aria-pressed',ttsOn())}
$('#b-tts').addEventListener('click',()=>{lsSet('fuego.tts',ttsOn()?null:'1');ttsBtn();if(!ttsOn())speechSynthesis.cancel();else speak('Listo, te leo las respuestas.')});
function speak(text){
 if(!ttsOn()||!text)return;
 try{
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(String(text).replace(/\n\n\((Se cortó|Interrumpido)[^)]*\)/,'').slice(0,1500));
  const vs=speechSynthesis.getVoices();const v=vs.find(v=>v.lang==='es-AR')||vs.find(v=>/^es[-_](US|MX|419)/.test(v.lang))||vs.find(v=>v.lang.startsWith('es'));
  u.lang=v?.lang||'es-AR';if(v)u.voice=v;speechSynthesis.speak(u);
 }catch{}
}
ttsBtn();

/* --- 9. plan de entreno semanal --- */
const plan=()=>S.docs.plan||null;
const DOWL=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const PLACES={gym:'gimnasio completo',mancuernas:'casa con un par de mancuernas ajustables',casa:'casa sin equipo (peso corporal)',plaza:'plaza o aire libre (barras, bancos, correr)'};
const PLAN_SCHEMA={type:'object',additionalProperties:false,required:['intro','progress','days'],properties:{intro:{type:'string'},progress:{type:'string'},days:{type:'array',items:{type:'object',additionalProperties:false,required:['dow','name','type','min','int','ex'],properties:{dow:{type:'integer'},name:{type:'string'},type:{type:'string',enum:Object.keys(WO)},min:{type:'integer'},int:{type:'string',enum:['l','m','i']},ex:{type:'array',items:{type:'object',additionalProperties:false,required:['name','sets','reps','kg','rest','tip'],properties:{name:{type:'string'},sets:{type:'integer'},reps:{type:'string'},kg:{type:'number'},rest:{type:'string'},tip:{type:'string'}}}}}}}}};
let plDays=null;
function renderPlanCfg(){
 const pl=plan();if(!plDays)plDays=pl?.cfg?.dows||[1,3,5];
 $('#pl-days').innerHTML=[1,2,3,4,5,6,0].map(d=>`<button class="chip" type="button" data-pld="${d}" aria-pressed="${plDays.includes(d)}">${DOW[d]}</button>`).join('');
 if(pl?.cfg&&!S.plCfg){$('#pl-place').value=pl.cfg.place;$('#pl-lvl').value=pl.cfg.lvl;$('#pl-min').value=pl.cfg.min;S.plCfg=true}
 $('#b-plan').textContent=pl?'Armar plan nuevo':'Armar plan con el coach';
}
function renderPlan(){
 renderPlanCfg();
 const pl=plan(),box=$('#plan');
 if(!pl){box.innerHTML='';return}
 const today=new Date().getDay(),dk=dkey();
 const ses=pl.ses?.date===dk?pl.ses:{date:dk,done:{}};
 const order=[...pl.days.keys()].sort((a,b)=>((pl.days[a].dow+6)%7)-((pl.days[b].dow+6)%7));
 const wkDone=Object.entries(pl.fin||{}).filter(([d])=>Date.now()-new Date(d+'T12:00')<7*864e5).length;
 box.innerHTML=`<p style="margin-top:16px">${esc(pl.intro)}</p><p class="sm mut" style="margin-top:6px">${esc(pl.progress)} · Esta semana: ${wkDone} de ${pl.days.length} entrenos.</p>`+order.map(di=>{
  const d=pl.days[di],isT=d.dow===today,fin=pl.fin?.[dk]===di;
  return `<details class="pday${isT?' today':''}"${isT?' open':''}><summary><span>${cap(DOWL[d.dow]||'')} · ${esc(d.name)}${isT?' <span class="tag">Hoy</span>':''}${fin?' <span class="tag" style="background:var(--ok);color:#fff">Hecho</span>':''}</span><span class="sm mut">${fmt(d.min)} min</span></summary>
   ${d.ex.map((x,ei)=>{const on=isT&&!!ses.done[di+'-'+ei];return `<div class="exr">${isT?`<button class="chk" type="button" data-pex="${di}-${ei}" aria-pressed="${on}" aria-label="Hecho: ${esc(x.name)}"><i></i></button>`:'<span></span>'}<div><b>${esc(x.name)}</b><small>${x.sets} × ${esc(x.reps)} · descanso ${esc(x.rest)}</small><small>${esc(x.tip)}</small></div><label><span class="sm" style="font-size:12px">kg</span><input type="number" inputmode="decimal" step="0.5" min="0" value="${x.kg||''}" placeholder="—" data-pkg="${di}-${ei}" aria-label="Kilos para ${esc(x.name)}"></label></div>`}).join('')}
   ${isT?`<div class="inline" style="margin-top:12px"><button class="btn r" type="button" data-pfin="${di}"${fin?' disabled':''}>${fin?'Ya lo registraste hoy':'Terminé este entreno'}</button></div>`:''}
  </details>`}).join('');
}
async function makePlan(btn){
 const p=prof();if(!calc(p)){location.hash='#perfil';toast('Completá tu perfil primero.');return}
 if(!plDays.length){toast('Elegí al menos un día.');return}
 const cfg={dows:[...plDays].sort(),place:$('#pl-place').value,lvl:$('#pl-lvl').value,min:Math.min(120,Math.max(15,+$('#pl-min').value||45))};
 const old=plan();
 const prev=old?`Plan anterior: ${old.days.map(d=>`${DOWL[d.dow]} ${d.name}: ${d.ex.map(x=>`${x.name} ${x.sets}x${x.reps}${x.kg?` ${x.kg} kg`:''}`).join(', ')}`).join(' | ')}. Entrenos completados en las últimas 2 semanas: ${Object.keys(old.fin||{}).filter(d=>Date.now()-new Date(d+'T12:00')<14*864e5).length}. Los kg ya incluyen la progresión que hizo: partí de ahí.`:'';
 const prompt=`Armá un plan de entrenamiento semanal. Días: ${cfg.dows.map(d=>`${DOWL[d]} (dow ${d})`).join(', ')}; usá exactamente esos días y esos valores de "dow" (0 es domingo, 6 es sábado). Lugar: ${PLACES[cfg.place]}. Nivel: ${cfg.lvl}. Minutos por sesión: ${cfg.min}. Objetivo: bajar grasa sin perder músculo, con déficit calórico grande y ayuno; priorizá fuerza con básicos (2 a 4 días según los días disponibles), sumá caminata o cardio suave, y no te pases de volumen. ${prev}
Respondé en JSON: "intro" (1 o 2 frases con tu personalidad), "progress" (cómo progresar semana a semana, 1 frase) y "days": para cada día "dow", "name" corto, "type" (${Object.entries(WO).map(([k,v])=>`${k}=${v[0]}`).join(', ')}), "min", "int" (l ligera, m moderada, i intensa) y "ex" con 3 a 7 ejercicios: "name", "sets", "reps" (texto, ej. "8-10" o "30 s"), "kg" (peso sugerido; 0 si es peso corporal o si no conocés su fuerza), "rest" (ej. "90 s") y "tip" (técnica en 1 frase).`;
 const r=await aiJSON({prompt,schema:PLAN_SCHEMA,btn,label:'Armando tu plan…'});
 if(!r)return;
 const days=(Array.isArray(r.days)?r.days:[]).filter(d=>cfg.dows.includes(+d.dow)).slice(0,7).map(d=>({dow:+d.dow,name:String(d.name||'Entreno').slice(0,50),type:WO[d.type]?d.type:'otro',min:Math.min(180,Math.max(10,Math.round(+d.min||cfg.min))),int:INT[d.int]?d.int:'m',
  ex:(Array.isArray(d.ex)?d.ex:[]).slice(0,8).map(x=>({name:String(x.name||'Ejercicio').slice(0,60),sets:Math.min(10,Math.max(1,Math.round(+x.sets||3))),reps:String(x.reps||'10').slice(0,16),kg:Math.max(0,Math.round((+x.kg||0)*2)/2),rest:String(x.rest||'90 s').slice(0,16),tip:String(x.tip||'').slice(0,160)}))}));
 if(!days.length){toast('No me salió bien el plan. Dale otra vez.');return}
 put('plan',{at:Date.now(),cfg,intro:String(r.intro||'').slice(0,300),progress:String(r.progress||'').slice(0,240),days,fin:old?.fin||{},ses:null});
 toast('Plan listo.');
}
function finishDay(di){
 const pl=clone(plan());if(!pl)return;const d=pl.days[di],dk=dkey();
 const ses=pl.ses?.date===dk?pl.ses:{date:dk,done:{}};
 let up=0;
 d.ex.forEach((x,ei)=>{if(ses.done[di+'-'+ei]&&x.kg>0){x.kg+=/sentadilla|peso muerto|prensa|hip thrust|zancada|búlgara/i.test(x.name)?5:2.5;up++}});
 pl.fin={...(pl.fin||{}),[dk]:di};pl.ses=ses;
 const k=dkey(),dd=clone(day(k));dd.workouts=[...(dd.workouts||[]),{id:newId(),ty:d.type,min:d.min,int:d.int,k:woKcal(d.type,d.min,d.int,curWeight()||75),t:Date.now()}];
 put('plan',pl);put('d-'+k,dd);
 toast(up?`Entreno guardado. La próxima vez, más peso en ${up} ${up===1?'ejercicio':'ejercicios'}.`:'Entreno guardado. ¡Bien ahí!');
}

/* --- 10. menú de la semana y lista del súper --- */
const week=()=>S.docs.week||null;
const SECS=['Verdulería','Carnicería y pescadería','Lácteos y huevos','Almacén','Panadería','Bebidas','Otros'];
const WEEK_SCHEMA={type:'object',additionalProperties:false,required:['intro','prep','days','list'],properties:{intro:{type:'string'},prep:{type:'string'},days:{type:'array',items:{type:'object',additionalProperties:false,required:['dow','meals'],properties:{dow:{type:'integer'},meals:{type:'array',items:{type:'object',additionalProperties:false,required:['meal','name','items','kcal','p','c','f'],properties:{meal:{type:'string',enum:['rompe','comida','cena','snack']},name:{type:'string'},items:{type:'array',items:{type:'string'}},kcal:{type:'integer'},p:{type:'integer'},c:{type:'integer'},f:{type:'integer'}}}}}}},list:{type:'array',items:{type:'object',additionalProperties:false,required:['section','name','qty'],properties:{section:{type:'string',enum:SECS},name:{type:'string'},qty:{type:'string'}}}}}};
async function makeWeek(btn){
 const p=prof(),c=calc(p);if(!c){location.hash='#perfil';toast('Completá tu perfil primero.');return}
 const f=fastInfo(),we=(f.ws+(24-f.proto)*60)%1440,hhmm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
 const prompt=`Armá el menú de lunes a domingo (dow 1 a 6 y 0 para el domingo) y la lista del súper. Cada día tiene que sumar ${fmt(c.target)} kcal (±100) y al menos ${c.prot} g de proteína, repartido en 2 o 3 comidas dentro de su ventana de ${hhmm(f.ws)} a ${hhmm(we)}. Repetí ingredientes y usá cocción en tanda (cocinar el domingo para varios días) para que la compra sea corta y barata. Ingredientes de súper, verdulería y carnicería de Argentina. Respetá lo que no come.
Respondé en JSON: "intro" (1 o 2 frases con tu personalidad), "prep" (qué cocinar el domingo, 2 o 3 frases), "days" (7 días, cada uno con "dow" y "meals": "meal" (rompe, comida, cena o snack), "name", "items" con cantidades, "kcal", "p", "c", "f") y "list" (cada ingrediente una sola vez con "section", "name" y "qty" con la cantidad total para la semana, por ejemplo "1,5 kg" o "2 docenas").`;
 const r=await aiJSON({prompt,schema:WEEK_SCHEMA,btn,label:'Armando tu semana…'});
 if(!r)return;
 const days=(Array.isArray(r.days)?r.days:[]).slice(0,7).map(d=>({dow:((+d.dow%7)+7)%7,meals:(Array.isArray(d.meals)?d.meals:[]).slice(0,5).map(x=>({meal:ML[x.meal]?x.meal:'comida',name:String(x.name||'Plato').slice(0,80),items:arr(x.items,8,90),kcal:Math.round(+x.kcal||0),p:Math.round(+x.p||0),c:Math.round(+x.c||0),f:Math.round(+x.f||0)}))}));
 const list=(Array.isArray(r.list)?r.list:[]).slice(0,80).map(x=>({s:SECS.includes(x.section)?x.section:'Otros',n:String(x.name||'').slice(0,60),q:String(x.qty||'').slice(0,30)})).filter(x=>x.n);
 if(!days.length){toast('No me salió bien la semana. Dale otra vez.');return}
 put('week',{at:Date.now(),intro:String(r.intro||'').slice(0,300),prep:String(r.prep||'').slice(0,500),days,list,chk:{}});
 toast('Semana y lista del súper listas.');
}
function renderWeek(){
 const w=week(),box=$('#week');
 if(!w){box.innerHTML='';return}
 const today=new Date().getDay();
 const order=[...w.days.keys()].sort((a,b)=>((w.days[a].dow+6)%7)-((w.days[b].dow+6)%7));
 const left=w.list.filter(x=>!w.chk[x.n]).length;
 box.innerHTML=`<p style="margin-top:14px">${esc(w.intro)}</p><div class="grid2" style="margin-top:6px">
  <div>${order.map(i=>{const d=w.days[i],isT=d.dow===today,tot=d.meals.reduce((a,m)=>a+m.kcal,0);return `<details class="pday${isT?' today':''}"${isT?' open':''}><summary><span>${cap(DOWL[d.dow])}${isT?' <span class="tag">Hoy</span>':''}</span><span class="sm mut">${fmt(tot)} kcal</span></summary>${d.meals.map((m,j)=>`<div class="row"><div class="nm"><b>${esc(ML[m.meal])}:</b> ${esc(m.name)}<small>${esc(m.items.join(', '))}</small><small>P ${fmt(m.p)} · C ${fmt(m.c)} · G ${fmt(m.f)}</small></div><span class="kc">${fmt(m.kcal)}</span><button class="btn sm" type="button" data-wk="${i}-${j}">Me lo comí</button></div>`).join('')}</details>`}).join('')}
  ${w.prep?`<div class="goalbox"><span>Para cocinar el domingo</span>${esc(w.prep)}</div>`:''}</div>
  <div><div class="inline" style="justify-content:space-between;align-items:center;margin-top:10px"><h3>Lista del súper</h3><span class="sm mut">${left?`Faltan ${left}`:'¡Todo comprado!'}</span></div>
  ${SECS.filter(s=>w.list.some(x=>x.s===s)).map(s=>`<p class="sec">${s}</p>${w.list.filter(x=>x.s===s).map(x=>`<button class="chk" type="button" data-wchk="${esc(x.n)}" aria-pressed="${!!w.chk[x.n]}"><i></i><span>${esc(x.n)}</span><small>${esc(x.q)}</small></button>`).join('')}`).join('')}
  <div class="inline" style="margin-top:12px"><button class="btn" type="button" data-act="wshare">Compartir lista</button><button class="btn gh" type="button" data-act="wreset">Destildar todo</button></div></div>
 </div>`;
}

/* --- acciones de los extras --- */
document.addEventListener('click',async e=>{
 const t=e.target.closest('button,a[data-act]');if(!t)return;
 const ds=t.dataset;
 if(ds.close){closeDlg(ds.close);return}
 if(ds.ci){const k=dkey(),d=clone(day(k));const was=d.ci?.[ds.ci]===+ds.v;d.ci={...(d.ci||{}),[ds.ci]:was?0:+ds.v};const full=CIQ.every(q=>d.ci[q[0]]);put('d-'+k,d);if(full&&!was)toast('Check-in listo. Tu coach ya lo sabe.');return}
 if(ds.halt){SOSX.halt=ds.halt;$('#sos-halt').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));$('#sos-tip').textContent=HALT[ds.halt][1];return}
 if(ds.sos){
  if(ds.sos==='coach'){sosLog('coach');closeDlg('sos');const h=SOSX.halt?HALT[SOSX.halt][0].toLowerCase():'';ask(`Estoy con un antojo fuerte${h?` (creo que es ${h})`:''}. Ayudame a no tirar todo por la borda.`);return}
  sosLog(ds.sos);$('#sos-acts').hidden=true;$('#sos-run').hidden=true;$('#sos-done').hidden=false;clearInterval(SOSX.t);
  $('#sos-msg').textContent=ds.sos==='paso'?'¡Eso! Le ganaste a la ola. Cada vez que lo hacés, la próxima es más fácil.':'Está bien. Comé algo planificado, sentado, despacio y sin culpa, y anotalo. Un antojo no rompe tu semana; lo que la rompe es el “ya fue”.';
  return;
 }
 if(ds.cb){const c=combos().find(x=>x.id===ds.cb);if(c)addMeals(c.items);return}
 if(ds.cbx){const before=combos();put('combos',{list:before.filter(x=>x.id!==ds.cbx)});toast('Combo borrado.',()=>put('combos',{list:before}));return}
 if(ds.pld){const d=+ds.pld;plDays=plDays.includes(d)?plDays.filter(x=>x!==d):[...plDays,d];renderPlanCfg();return}
 if(ds.pex){const pl=clone(plan());const dk=dkey();if(!pl)return;if(pl.ses?.date!==dk)pl.ses={date:dk,done:{}};pl.ses.done[ds.pex]=!pl.ses.done[ds.pex];put('plan',pl);return}
 if(ds.pfin){finishDay(+ds.pfin);return}
 if(ds.wk){const [i,j]=ds.wk.split('-').map(Number);const m=week()?.days[i]?.meals[j];if(m){S.meal=m.meal;addMeals([{n:m.name,q:m.items.join(', ').slice(0,80),k:m.kcal,p:m.p,c:m.c,f:m.f}])}return}
 if(ds.wchk){const w=clone(week());w.chk[ds.wchk]=!w.chk[ds.wchk];put('week',w);return}
 if(ds.phx){let rec=null;try{rec=await phOp('readonly',st=>st.get(ds.phx));await phOp('readwrite',st=>st.delete(ds.phx))}catch{toast('No pude borrar la foto.');return}renderPh();toast('Foto borrada.',async()=>{try{await phOp('readwrite',st=>st.put(rec));renderPh()}catch{}});return}
 switch(ds.act){
  case 'sos':openSOS();break;
  case 'rep':weeklyReport(t);break;
  case 'plan':makePlan(t);break;
  case 'week':makeWeek(t);break;
  case 'scan':openScan();break;
  case 'scanclear':S.scan=null;renderScan();break;
  case 'scserv':$('#sc-g').value=S.scan.serv;scTot();break;
  case 'scadd':{const p=S.scan,v=scVals();if(!(v.g>0)){toast('¿Cuántos gramos comiste?');return}
   const prods={...(S.docs.prods||{})};const keys=Object.keys(prods);if(keys.length>200)delete prods[keys[0]];
   prods[p.code]={code:p.code,n:p.n,b:p.b,qty:p.qty,serv:p.serv,g:v.g,...v.per};S.docs.prods=prods;
   S.scan=null;addMeals([{n:p.n+(p.b?` (${p.b})`:''),q:`${fmt(v.g)} g`,k:v.k,p:v.p,c:v.c,f:v.f}]);renderScan();break}
  case 'labelphoto':$('#desc').value=`Tabla nutricional del producto con código ${S.scan?.code||''}. Comí: `;S.scan=null;renderScan();$('#photo').click();break;
  case 'manual':S.scan=null;renderScan();$('#mn').scrollIntoView({behavior:'smooth',block:'center'});$('#mn').focus({preventScroll:true});break;
  case 'cbsave':{const n=$('#cb-n').value.trim(),src=$('#cb-src').value;if(!n){toast('Ponele un nombre al combo.');$('#cb-n').focus();return}
   const items=(day().meals||[]).filter(m=>src==='all'||m.m===src).map(({n,q,k,p,c,f})=>({n,q,k,p,c,f}));
   put('combos',{list:[...combos(),{id:newId(),n:n.slice(0,40),items}]});$('#cb-n').value='';toast(`Combo “${n}” guardado.`);break}
  case 'meas':{const m={};MS.forEach(([k])=>{const v=+$('#ms-'+k).value;if(v>0&&v<300)m[k]=+v.toFixed(1)});if(!Object.keys(m).length){toast('Escribí al menos una medida en cm.');return}
   const k=dkey(),d=clone(day(k));d.meas={...(d.meas||{}),...m};put('d-'+k,d);MS.forEach(([k])=>$('#ms-'+k).value='');toast('Medidas guardadas.');break}
  case 'wshare':{const w=week();const txt='Lista del súper (Fuego)\n'+SECS.filter(s=>w.list.some(x=>x.s===s&&!w.chk[x.n])).map(s=>`\n${s}\n`+w.list.filter(x=>x.s===s&&!w.chk[x.n]).map(x=>`- ${x.n}${x.q?': '+x.q:''}`).join('\n')).join('\n');
   try{if(navigator.share){await navigator.share({title:'Lista del súper',text:txt})}else{await navigator.clipboard.writeText(txt);toast('Lista copiada. Pegala donde quieras.')}}catch(err){if(err?.name!=='AbortError')toast('No pude compartirla.')}break}
  case 'wreset':{const w=clone(week());const before=w.chk;w.chk={};put('week',w);toast('Lista destildada.',()=>{const x=clone(week());x.chk=before;put('week',x)});break}
 }
});
document.addEventListener('change',e=>{
 const el=e.target;if(!el.dataset?.pkg)return;
 const [di,ei]=el.dataset.pkg.split('-').map(Number);const pl=clone(plan());if(!pl?.days[di]?.ex[ei])return;
 pl.days[di].ex[ei].kg=Math.max(0,Math.round((+el.value||0)*2)/2);put('plan',pl);
});

/* ---------- arranque ---------- */
/* --- 11. avisos con la app cerrada (Web Push + QStash) --- */
const VAPID_PUB='BH-Dim2H4sYeChLQHpNxwum3ZnITsJEA0yCb7mx5rJjkbjssiCMgca9PVszV-1pFoVWIXik1xzsTapRvhljPXFw';
const PUSHK='fuego.push';
const pushCfg=()=>{try{return JSON.parse(ls(PUSHK,'')||'null')}catch{return null}};
const pushSave=c=>lsSet(PUSHK,JSON.stringify(c));
const canPush='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const b64u=s=>{const r=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
const PKINDS={fast:'Fin del ayuno',win:'Ventana: cuando abre y 30 min antes de cerrar',water:'Agua, dos veces en tu ventana',ci:'Check-in a las 21',wt:'Pesarte a las 8'};
function wantedPushes(c){
 const p=prof();if(!p)return [];
 const P=persona(),f=fastInfo(),now=Date.now(),lim=now+26*36e5,out=[],K=c.kinds||{};
 const at=(off,min)=>{const d=new Date();d.setDate(d.getDate()+off+Math.floor(min/1440));d.setHours(Math.floor(min%1440/60),min%60,0,0);return +d};
 const add=(t,tag,body,url='./#hoy')=>{if(t>now+6e4&&t<lim)out.push({at:t,tag,title:P.n,body,url})};
 const fastEnd=f.on?f.on+f.proto*36e5:0;
 if(K.fast&&fastEnd)add(fastEnd,'fast',`¡Cumpliste tus ${f.proto} h de ayuno! Rompelo con proteína y anotalo.`,'./#comer');
 const winLen=(24-f.proto)*60;
 for(const off of [0,1]){
  const dd=day(dkey(new Date(at(off,0))));
  const open=at(off,f.ws),close=at(off,f.ws+winLen);
  if(K.win){if(!(fastEnd&&Math.abs(fastEnd-open)<45*6e4))add(open,'win-open','Se abrió tu ventana de comida. Arrancá con proteína.','./#comer');add(close-30*6e4,'win-close','En 30 minutos cierra la cocina. ¿Llegaste a tu proteína?')}
  if(K.water&&(dd.water||0)<8)[120,240].filter(m=>m<winLen-30).forEach((m,i)=>add(at(off,f.ws+m),'water'+i,'Tomá un vaso de agua. Si estás ayunando, con una pizca de sal.'));
  if(K.ci&&!CIQ.every(q=>dd.ci?.[q[0]]))add(at(off,21*60),'ci','¿Cómo te fue hoy? Hacé el check-in, son 20 segundos.');
  if(K.wt&&!dd.weight)add(at(off,8*60),'wt','Buen día. Pesate antes de desayunar, con el baño hecho.');
 }
 return out;
}
let pushT=null,pushBusy=false;
function queuePush(){clearTimeout(pushT);pushT=setTimeout(syncPush,2500)}
async function pushSub(){try{const reg=await navigator.serviceWorker.ready;return await reg.pushManager.getSubscription()}catch{return null}}
async function pushPost(sub,add,cancel){
 const r=await fetch('api/sync',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),add,cancel})});
 if(!r.ok)throw r.status;return r.json();
}
async function syncPush(){
 const c=pushCfg();if(!c?.on||!canPush||pushBusy)return;
 pushBusy=true;
 try{
  const sub=await pushSub();if(!sub){c.err='perm';pushSave(c);return}
  const want=new Map(wantedPushes(c).map(w=>[w.tag+'@'+w.at,w]));
  const have=c.ids||{},now=Date.now();
  for(const k of Object.keys(have))if(+k.split('@')[1]<now)delete have[k];
  const add=[...want.keys()].filter(k=>!have[k]),cancel=Object.keys(have).filter(k=>!want.has(k));
  if(add.length||cancel.length){
   const j=await pushPost(sub,add.map(k=>want.get(k)),cancel.map(k=>have[k]));
   cancel.forEach(k=>delete have[k]);add.forEach((k,i)=>{if(j.ids?.[i])have[k]=j.ids[i]});
  }
  c.ids=have;c.err=null;pushSave(c);
 }catch(e){c.err=e===503||e===502?'config':'net';pushSave(c)}
 finally{pushBusy=false;renderPush()}
}
function renderPush(){
 const c=pushCfg(),on=!!c?.on,box=$('#push-kinds');if(!box)return;
 const K=c?.kinds||{fast:true,win:true,water:true,ci:true,wt:true};
 box.innerHTML=Object.entries(PKINDS).map(([k,l])=>`<label style="flex-direction:row;display:flex;align-items:center;gap:10px;color:var(--ink);font-size:15px;font-weight:600"><input type="checkbox" data-pk="${k}" ${K[k]?'checked':''} style="width:24px;min-height:24px;height:24px;flex:none">${l}</label>`).join('');
 $('#b-push').textContent=on?'Apagar avisos':'Activar avisos';$('#b-push').className=on?'btn gh':'btn r';$('#b-push-test').hidden=!on;
 const n=Object.keys(c?.ids||{}).length;
 $('#push-msg').textContent=!canPush?(ios&&!standalone?'En iPhone primero agregá la app a la pantalla de inicio (Compartir → Agregar a inicio) y abrila desde ese ícono.':'Este navegador no permite avisos.')
  :!on?'':c.err==='config'?'El servidor de avisos todavía no está configurado.':c.err==='perm'?'Se perdió el permiso de notificaciones. Tocá “Apagar” y volvé a activarlos.':c.err==='net'?'No pude hablar con el servidor de avisos. Reintento cuando vuelvas a abrir la app.':`Activados. ${n} ${n===1?'aviso programado':'avisos programados'} para las próximas 24 horas.`;
}
$('#b-push').addEventListener('click',async()=>{
 const c=pushCfg();
 if(c?.on){const ids=Object.values(c.ids||{});c.on=false;c.ids={};pushSave(c);renderPush();try{const sub=await pushSub();if(sub){if(ids.length)await pushPost(sub,[],ids);await sub.unsubscribe()}}catch{}toast('Avisos apagados.');return}
 if(!canPush){renderPush();return}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){toast('Sin permiso no te puedo avisar. Habilitalo en los ajustes del navegador.');return}
 try{const reg=await navigator.serviceWorker.ready;if(!await reg.pushManager.getSubscription())await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUB)})}
 catch{toast('No pude activar los avisos en este navegador.');return}
 const kinds={};document.querySelectorAll('[data-pk]').forEach(i=>kinds[i.dataset.pk]=i.checked);
 pushSave({on:true,kinds,ids:{}});await syncPush();
 if(!pushCfg()?.err)toast('Avisos activados.');
});
$('#b-push-test').addEventListener('click',async()=>{
 const sub=await pushSub();if(!sub){toast('Primero activá los avisos.');return}
 try{await pushPost(sub,[{at:Date.now()+45e3,tag:'test',title:persona().n,body:'Prueba de aviso. Si ves esto, funciona. 🔥',url:'./#hoy'}],[]);toast('Te llega en menos de un minuto. Podés cerrar la app.')}
 catch(e){toast(e===503||e===502?'El servidor de avisos todavía no está configurado.':'No pude programar la prueba.')}
});
document.addEventListener('change',e=>{const k=e.target.dataset?.pk;if(!k)return;const c=pushCfg()||{kinds:{fast:true,win:true,water:true,ci:true,wt:true},ids:{}};c.kinds={...(c.kinds||{}),[k]:e.target.checked};pushSave(c);queuePush()});

S.mode='local';S.docs=lsLoad();
try{navigator.storage?.persist?.()}catch{}
addEventListener('storage',e=>{if(e.key===LS){S.docs=lsLoad();render()}});
$('#f-key').addEventListener('submit',async e=>{
 e.preventDefault();
 const ck=$('#ai-key').value.trim(),gk=$('#ai-gkey').value.trim();
 if(ck)lsSet('fuego.key',ck);if(gk)lsSet('fuego.gkey',gk);
 lsSet('fuego.model',$('#ai-model').value);lsSet('fuego.gmodel',$('#ai-gmodel').value);lsSet('fuego.prov',$('#ai-prov').value);lsSet('fuego.auto',$('#ai-auto').checked?'1':'0');
 $('#ai-key').value='';$('#ai-gkey').value='';client=null;switchedNote=false;updateAI();
 if(!anyKey()){$('#ai-msg').textContent='Falta al menos una API key.';return}
 $('#ai-msg').textContent='Probando…';
 const res=[];
 for(const p of ['claude','gemini'])if(hasKey(p)){try{await PROV[p].test();res.push(`${PN[p]}: conectado`)}catch(err){res.push(`${PN[p]}: ${errMsg(err)}`)}}
 $('#ai-msg').textContent=res.join(' · ');
});
$('#b-key-del').addEventListener('click',()=>{lsSet('fuego.key',null);lsSet('fuego.gkey',null);client=null;updateAI();$('#ai-msg').textContent='Keys borradas de este teléfono.'});
$('#b-export').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify({app:'fuego',v:1,at:new Date().toISOString(),docs:S.docs})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`fuego-respaldo-${dkey()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 $('#bk-msg').textContent='Respaldo descargado. Guardalo en tu nube o mandátelo por mail.';
});
$('#imp').addEventListener('change',async e=>{
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 try{
  const d=JSON.parse(await f.text());
  if(d?.app!=='fuego'||!d.docs||typeof d.docs!=='object')throw 0;
  const before=S.docs;S.docs=d.docs;lsSave();S.pfFilled=false;S.pfDirty=false;fillProfile();render();
  toast('Respaldo restaurado.',()=>{S.docs=before;lsSave();S.pfFilled=false;fillProfile();render()});
 }catch{toast('Ese archivo no es un respaldo de Fuego.')}
});
let deferredInstall=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios&&!standalone)$('#b-install').hidden=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('#b-install').hidden=false});
addEventListener('appinstalled',()=>{$('#b-install').hidden=true;deferredInstall=null});
$('#b-install').addEventListener('click',async()=>{
 if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice.catch(()=>{});deferredInstall=null;$('#b-install').hidden=true}
 else{$('#toast-t').textContent='En Safari tocá el botón Compartir y después “Agregar a inicio”.';$('#toast-b').hidden=true;$('#toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{$('#toast').hidden=true},8000)}
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
setInterval(()=>{if(!document.hidden)renderHero()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();queuePush()}});
const ro=new ResizeObserver(()=>drawW());ro.observe($('#wbox'));
updateAI();route();renderPush();syncPush();
