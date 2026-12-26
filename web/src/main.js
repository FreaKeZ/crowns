const canvas=document.querySelector("#world");
const ctx=canvas.getContext("2d");
const ui={day:document.querySelector("#day-label"),clock:document.querySelector("#clock-label"),gold:document.querySelector("#gold"),food:document.querySelector("#food"),wood:document.querySelector("#wood"),stone:document.querySelector("#stone"),name:document.querySelector("#kingdom-name"),castle:document.querySelector("#castle-level"),population:document.querySelector("#population"),army:document.querySelector("#army"),continent:document.querySelector("#continent"),coords:document.querySelector("#coords"),toast:document.querySelector("#toast"),note:document.querySelector("#action-note"),found:document.querySelector("#found-button"),house:document.querySelector("#house-button")};
const TILE=18,COLS=112,ROWS=72,CONTINENTS=[{x:26,y:19,rx:12,ry:17,name:"Aurória"},{x:83,y:18,rx:11,ry:16,name:"Valdória"},{x:28,y:55,rx:16,ry:11,name:"Eldória"},{x:84,y:54,rx:16,ry:12,name:"Drakmor"}];
let world=[],seed=0,selected=null,capital=null,buildings=[],resources={gold:120,food:100,wood:80,stone:40},day=1,night=false,elapsed=0,zoom=1,offset={x:0,y:0},drag=null,hover=null,buildMode=false,selectedBuild=null,gamePaused=false,timeScale=1,soldiers=0,activeTab="reino",relations={Aurória:0,Eldória:0,Drakmor:0};
const rand=(n)=>{let x=Math.sin(n*127.1+seed*311.7)*43758.5453;return x-Math.floor(x)};
function generateWorld(){day=1;night=false;elapsed=0;soldiers=0;relations={Aurória:0,Eldória:0,Drakmor:0};resources={gold:120,food:100,wood:80,stone:40};updateResourceUI();seed=Math.floor(Math.random()*999999);world=[];buildings=[];capital=null;selected=null;document.body.classList.remove("kingdom-founded");document.querySelectorAll(".build-item").forEach(b=>b.classList.remove("selected"));for(let y=0;y<ROWS;y++){let row=[];for(let x=0;x<COLS;x++){let continent=-1;for(let i=0;i<CONTINENTS.length;i++){let c=CONTINENTS[i],dx=(x-c.x)/c.rx,dy=(y-c.y)/c.ry,angle=Math.atan2(dy,dx),edge=1+.16*Math.sin(angle*3+i)+.10*Math.cos(angle*5+i*2)+(.5-rand(x*17+y*71+i*103))*.30;if(dx*dx+dy*dy<edge*edge){continent=i;break}}let land=continent>=0,roll=rand(x*37+y*131+continent*19),resource=land?(roll<.32?"forest":roll<.39?"stone":roll<.44?"ore":roll<.51?"food":""):"";row.push({land,continent,resource,variation:rand(x*83+y*29),beach:false});}world.push(row)}for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(world[y][x].land){for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)if(!world[y+oy][x+ox].land)world[y][x].beach=true}centerCamera();ui.name.textContent="Reino ainda não fundado";ui.castle.textContent="—";ui.population.textContent="—";ui.army.textContent="0/50";ui.continent.textContent="—";ui.house.disabled=true;ui.found.disabled=false;selectedBuild=null;buildMode=false;ui.day.textContent="☀ DIA 1";renderTab();notify("Novo mundo descoberto. Escolha um território para fundar sua capital.");draw()}
function resize(){let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
function mapSize(){return{w:canvas.clientWidth,h:canvas.clientHeight}}
function centerCamera(){let s=mapSize(),c=CONTINENTS[0],viewW=(c.rx*2+8)*TILE,viewH=(c.ry*2+8)*TILE;zoom=Math.max(.55,Math.min(1.35,Math.min(s.w/viewW,s.h/viewH)));offset={x:s.w/2-c.x*TILE*zoom,y:s.h/2-c.y*TILE*zoom}}
function screenToTile(px,py){return{x:Math.floor((px-offset.x)/(TILE*zoom)),y:Math.floor((py-offset.y)/(TILE*zoom))}}
function tileToScreen(x,y){return{x:offset.x+x*TILE*zoom,y:offset.y+y*TILE*zoom}}
function validSite(x,y){if(x<1||y<1||x>=COLS-1||y>=ROWS-1||!world[y]?.[x]?.land)return false;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)if(!world[y+oy][x+ox].land)return false;return true}
function draw(){if(!canvas.width)return;let w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle="#102536";ctx.fillRect(0,0,w,h);let step=TILE*zoom;if(step<1)return;let x0=Math.max(0,Math.floor(-offset.x/step)-1),y0=Math.max(0,Math.floor(-offset.y/step)-1),x1=Math.min(COLS,Math.ceil((w-offset.x)/step)+1),y1=Math.min(ROWS,Math.ceil((h-offset.y)/step)+1);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){let c=world[y][x],p=tileToScreen(x,y),s=step;if(c.land){let shades=["#6eaa55","#75b65b","#5f9e4d","#80bd62"];ctx.fillStyle=c.beach?"#e5d18b":shades[Math.floor(c.variation*4)];if(c.resource==="forest"&&!c.beach)ctx.fillStyle="#5b984d";if(c.resource==="stone")ctx.fillStyle="#aaa99a";if(c.resource==="ore")ctx.fillStyle="#98704a";if(c.resource==="food")ctx.fillStyle="#b5a45b"}else{ctx.fillStyle=(Math.floor(x/3+y/3)%2)?"#3188b7":"#2d80ae"}ctx.fillRect(p.x,p.y,Math.ceil(s-.55),Math.ceil(s-.55));if(c.land&&c.resource==="forest"&&s>9&&!c.beach){ctx.fillStyle="#315e38";ctx.beginPath();ctx.moveTo(p.x+s*.5,p.y+s*.12);ctx.lineTo(p.x+s*.16,p.y+s*.78);ctx.lineTo(p.x+s*.82,p.y+s*.78);ctx.closePath();ctx.fill();ctx.fillStyle="#477d42";ctx.beginPath();ctx.moveTo(p.x+s*.5,p.y+s*.28);ctx.lineTo(p.x+s*.24,p.y+s*.72);ctx.lineTo(p.x+s*.75,p.y+s*.72);ctx.closePath();ctx.fill();ctx.fillStyle="#60452b";ctx.fillRect(p.x+s*.45,p.y+s*.7,s*.1,s*.17)}else if(c.land&&c.resource&&s>8){ctx.fillStyle=c.resource==="stone"?"#e1dfc9":c.resource==="ore"?"#d8a06b":"#e0ca78";ctx.fillRect(p.x+s*.35,p.y+s*.35,Math.max(2,s*.3),Math.max(2,s*.3))}}
if(selected){let p=tileToScreen(selected.x,selected.y);ctx.strokeStyle="#f4d783";ctx.lineWidth=2;ctx.strokeRect(p.x+1,p.y+1,step-2,step-2)}
if(capital){let p=tileToScreen(capital.x,capital.y);ctx.fillStyle="#f0d27c";ctx.beginPath();ctx.arc(p.x+step/2,p.y+step/2,Math.max(3,step*.32),0,Math.PI*2);ctx.fill();ctx.fillStyle="#713d32";ctx.fillRect(p.x+step*.35,p.y+step*.35,step*.3,step*.3)}
for(let b of buildings){let p=tileToScreen(b.x,b.y);ctx.fillStyle="#d6bd8a";ctx.fillRect(p.x+step*.2,p.y+step*.2,step*.6,step*.6);ctx.fillStyle="#6e4436";ctx.fillRect(p.x+step*.2,p.y+step*.2,step*.6,step*.2)}
if(hover&&hover.x>=0&&hover.y>=0&&hover.x<COLS&&hover.y<ROWS){let p=tileToScreen(hover.x,hover.y);ctx.strokeStyle="#ffffff66";ctx.lineWidth=1;ctx.strokeRect(p.x,p.y,step,step)}}
function notify(text){ui.toast.textContent=text;ui.note.textContent=text}
function updateCoords(t){if(t.x>=0&&t.y>=0&&t.x<COLS&&t.y<ROWS){ui.coords.textContent=`X: ${t.x} · Y: ${t.y}`;let c=world[t.y][t.x];if(c.land){let names=["Aurória","Valdória","Eldória","Drakmor"];ui.continent.textContent=names[c.continent]}}else ui.coords.textContent="X: — · Y: —"}
function foundKingdom(){if(capital){notify("Seu reino já foi fundado.");return}if(!selected||!validSite(selected.x,selected.y)){notify("Selecione uma área terrestre ampla e fértil.");return}capital={...selected};document.body.classList.add("kingdom-founded");ui.name.textContent="VALDORIA";ui.castle.textContent="Nível 1 / 5";ui.population.textContent="7 ALDEÕES + 0 SOLDADOS";ui.army.textContent=soldiers+" / 50";ui.continent.textContent=CONTINENTS[world[capital.y][capital.x].continent].name;ui.found.disabled=true;ui.house.disabled=false;notify("Seu reino foi fundado. Que comece a expansão!");draw()}
const BUILDINGS={
 "CASA":{key:"casa",cost:{wood:10,stone:5},population:2},
 "FAZENDA":{key:"fazenda",cost:{wood:18},production:{food:2}},
 "MOINHO":{key:"moinho",cost:{wood:24,gold:12},production:{food:1}},
 "SERRARIA":{key:"serraria",cost:{wood:24},production:{wood:1}},
 "MINA":{key:"mina",cost:{wood:18,gold:12},production:{stone:1}},
 "DEPÓSITO":{key:"deposito",cost:{wood:18},capacity:50},
 "QUARTEL":{key:"quartel",cost:{wood:36,gold:24,stone:12}},
 "TORRE DE DEFESA":{key:"torre",cost:{wood:24,stone:18}},
 "MURO DE PEDRA":{key:"muro",cost:{stone:13}},
 "CABANA DE CAÇA":{key:"caca",cost:{wood:18},production:{food:1}},
 "DOCA":{key:"doca",cost:{wood:30,stone:10},beach:true}
};
const resourceNames={food:"comida",wood:"madeira",gold:"ouro",stone:"pedra"};
function updateResourceUI(){
 for(const key of Object.keys(resources)){if(ui[key])ui[key].textContent=resources[key]}
 const lines=[...document.querySelectorAll(".kingdom-panel .stat-line")];
 const stock=lines.find(line=>line.textContent.includes("ESTOQUE ATUAL"))?.querySelector("strong");
 if(stock)stock.textContent=`${resources.food} · ${resources.wood} · ${resources.gold} · ${resources.stone} / 200`;
}
function selectBuilding(button){
 const label=button.querySelector("span")?.textContent?.trim();
 if(!label||!BUILDINGS[label])return;
 if(!capital){notify("Funde seu reino antes de construir.");return}
 selectedBuild=BUILDINGS[label];buildMode=true;
 document.querySelectorAll(".build-item").forEach(b=>b.classList.toggle("selected",b===button));
 const cost=Object.entries(selectedBuild.cost).map(([k,v])=>`${v} ${resourceNames[k]}`).join(" e ");
 notify(`Selecione um terreno para ${label.toLowerCase()}. Custo: ${cost}.`);
}
function buildHouse(){const button=[...document.querySelectorAll(".build-item")].find(b=>b.querySelector("span")?.textContent.trim()==="CASA");if(button)selectBuilding(button)}

function placeHouse(t){
 if(!buildMode||!selectedBuild)return false;
 const spec=selectedBuild;
 if(!world[t.y]?.[t.x]?.land||buildings.some(b=>b.x===t.x&&b.y===t.y)){notify("Local inválido ou já ocupado. Escolha outro terreno.");return true}
 if(spec.beach&&!world[t.y][t.x].beach){notify("A doca precisa ser construída em um terreno de praia. Selecione outro ponto da costa.");return true}
 const missing=Object.entries(spec.cost).filter(([k,v])=>resources[k]<v);
 if(missing.length){notify("Recursos insuficientes: "+missing.map(([k,v])=>`${v-resources[k]} ${resourceNames[k]}`).join(", ")+".");return true}
 buildMode=false;selectedBuild=null;document.querySelectorAll(".build-item").forEach(b=>b.classList.remove("selected"));
 for(const [k,v] of Object.entries(spec.cost))resources[k]-=v;
 buildings.push({...t,type:spec.key,production:spec.production||{},population:spec.population||0});
 updateResourceUI();
 const totalPopulation=7+buildings.reduce((n,b)=>n+(b.population||0),0);
 ui.population.textContent=`${totalPopulation} ALDEÕES + ${soldiers} SOLDADOS`;
 notify(`${spec.key.toUpperCase()} construída.`);renderTab();
 draw();return true
}
function zoomAt(factor,x,y){let before={x:(x-offset.x)/zoom,y:(y-offset.y)/zoom};zoom=Math.max(.22,Math.min(3.5,zoom*factor));offset.x=x-before.x*zoom;offset.y=y-before.y*zoom;draw()}
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,ox:offset.x,oy:offset.y,moved:false};canvas.classList.add("dragging")});
canvas.addEventListener("pointermove",e=>{let r=canvas.getBoundingClientRect(),t=screenToTile(e.clientX-r.left,e.clientY-r.top);hover=t;updateCoords(t);if(drag){let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;if(drag.moved){offset.x=drag.ox+dx;offset.y=drag.oy+dy;draw()}}else draw()});
canvas.addEventListener("pointerup",e=>{if(!drag)return;const moved=drag.moved;drag=null;canvas.classList.remove("dragging");if(moved)return;const r=canvas.getBoundingClientRect(),t=screenToTile(e.clientX-r.left,e.clientY-r.top);if(t.x<0||t.y<0||t.x>=COLS||t.y>=ROWS)return;if(capital){if(buildMode){placeHouse(t);return}selected=t;const b=buildings.find(v=>v.x===t.x&&v.y===t.y);notify(b?"Estrutura selecionada: "+b.type.toUpperCase()+".":world[t.y][t.x].land?"Terreno selecionado. Escolha uma construção no painel esquerdo.":"Área marítima.");draw();return}selected=t;notify(validSite(t.x,t.y)?"Território válido selecionado. Clique em FUNDAR REINO.":"Terreno inválido para capital. Procure uma área terrestre ampla.");draw()});canvas.addEventListener("pointercancel",()=>{drag=null;canvas.classList.remove("dragging")});
canvas.addEventListener("wheel",e=>{e.preventDefault();let r=canvas.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:.89,e.clientX-r.left,e.clientY-r.top)},{passive:false});
document.querySelector("#zoom-in").onclick=()=>zoomAt(1.2,canvas.clientWidth/2,canvas.clientHeight/2);
document.querySelector("#zoom-out").onclick=()=>zoomAt(.83,canvas.clientWidth/2,canvas.clientHeight/2);
document.querySelector("#center-map").onclick=()=>{centerCamera();draw();notify("Mapa centralizado.")};
const newWorldButton=document.querySelector("#new-world");if(newWorldButton)newWorldButton.onclick=()=>{if(confirm("Criar um novo mundo? O reino atual será perdido."))generateWorld()};
ui.found.textContent="♜ FUNDAR REINO";ui.found.onclick=foundKingdom;ui.house.onclick=buildHouse;
document.querySelector(".build-list").addEventListener("click",e=>{const button=e.target.closest(".build-item");if(!button||button.disabled)return;selectBuilding(button)});
const pauseButton=document.querySelector("#pause-button");
pauseButton.onclick=()=>{gamePaused=!gamePaused;pauseButton.textContent=gamePaused?"▶ CONTINUAR":"Ⅱ PAUSAR";pauseButton.setAttribute("aria-pressed",String(gamePaused));notify(gamePaused?"Jogo pausado.":"Jogo retomado.")};
const speed1=document.querySelector("#speed-1"),speed2=document.querySelector("#speed-2");
function setSpeed(value){timeScale=value;speed1.classList.toggle("active",value===1);speed2.classList.toggle("active",value===2);speed1.setAttribute("aria-pressed",String(value===1));speed2.setAttribute("aria-pressed",String(value===2));notify(`Velocidade ajustada para ${value}x.`)}
speed1.onclick=()=>setSpeed(1);speed2.onclick=()=>setSpeed(2);
document.querySelector("#fullscreen-button").onclick=async()=>{try{if(!document.fullscreenElement)await document.querySelector(".game-shell").requestFullscreen();else await document.exitFullscreen()}catch(e){notify("Tela cheia não está disponível neste navegador.")}};
document.querySelector("#settings-button").onclick=()=>notify("Configurações avançadas ainda não foram implementadas.");
function renderTab(){
 const note=document.querySelector("#tab-note");if(!note)return;
 if(activeTab==="reino"){note.textContent="Visão geral do reino. Selecione uma construção à esquerda e clique em um terreno livre no mapa.";return}
 if(activeTab==="exercito"){const barracks=buildings.some(b=>b.type==="quartel");note.innerHTML="<strong>EXÉRCITO REAL</strong><br>Soldados: "+soldiers+"/50<br>"+(barracks?"Quartel disponível.":"Construa um quartel para recrutar.")+"<br><button type=\"button\" data-action=\"recruit\" "+(!capital||!barracks||soldiers>=50?"disabled":"")+">RECRUTAR SOLDADO · 10 comida · 8 ouro</button>";return}
 if(activeTab==="diplomacia"){note.innerHTML="<strong>REINOS VIZINHOS</strong><br>"+Object.entries(relations).map(([name,value])=>"<div>"+name+": "+(value>=20?"Amigável":value<=-20?"Hostil":"Neutro")+" ("+value+") <button type=\"button\" data-action=\"gift\" data-kingdom=\""+name+"\" "+(!capital||resources.gold<15?"disabled":"")+">Enviar presente · 15 ouro</button></div>").join("");return}
 note.innerHTML="<strong>MERCADO DO REINO</strong><br>Troque recursos por ouro ou materiais."+["food","wood","stone"].map(key=>"<div>"+({food:"Comida",wood:"Madeira",stone:"Pedra"}[key])+": "+resources[key]+" <button data-action=\"sell\" data-resource=\""+key+"\" "+(resources[key]<10?"disabled":"")+">Vender 10 · +5 ouro</button><button data-action=\"buy\" data-resource=\""+key+"\" "+(resources.gold<8?"disabled":"")+">Comprar 10 · 8 ouro</button></div>").join("");
}
document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>{activeTab=button.dataset.tab;document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("selected",b===button));renderTab()}));
document.querySelector("#tab-note").addEventListener("click",e=>{
 const btn=e.target.closest("button[data-action]");if(!btn||btn.disabled)return;const action=btn.dataset.action;
 if(action==="recruit"){if(!buildings.some(b=>b.type==="quartel")){notify("Construa um quartel antes de recrutar.");return}if(soldiers>=50){notify("Limite de 50 soldados atingido.");return}if(resources.food<10||resources.gold<8){notify("Recursos insuficientes para recrutar.");return}resources.food-=10;resources.gold-=8;soldiers++;ui.army.textContent=soldiers+" / 50";ui.population.textContent=(7+buildings.reduce((n,b)=>n+(b.population||0),0))+" ALDEÕES + "+soldiers+" SOLDADOS";notify("Um soldado foi recrutado.");updateResourceUI();renderTab();return}
 if(action==="gift"){const name=btn.dataset.kingdom;if(resources.gold<15)return;resources.gold-=15;relations[name]=Math.min(100,relations[name]+10);notify("Presente enviado a "+name+". Relações melhoraram.");updateResourceUI();renderTab();return}
 const key=btn.dataset.resource;if(action==="sell"&&resources[key]>=10){resources[key]-=10;resources.gold+=5;notify("Venda realizada: 10 unidades por 5 de ouro")}else if(action==="buy"&&resources.gold>=8){resources.gold-=8;resources[key]+=10;notify("Compra realizada: 10 unidades por 8 de ouro")}updateResourceUI();renderTab();
});
document.querySelector("#help-button").onclick=()=>document.querySelector("#help-modal").classList.remove("hidden");document.querySelector("#close-help").onclick=()=>document.querySelector("#help-modal").classList.add("hidden");document.querySelector("#help-modal").addEventListener("click",e=>{if(e.target.id==="help-modal")e.currentTarget.classList.add("hidden")});
let last=performance.now();function tick(now){
 let dt=Math.min((now-last)/1000,.25);last=now;
 if(!gamePaused){elapsed+=dt*timeScale;
  while(elapsed>=120){elapsed-=120;night=!night;if(!night)day++;ui.day.textContent=`${night?"☾":"☀"} DIA ${day} · ${night?"NOITE":"DIA"}`;
   if(!night){for(const b of buildings)for(const [k,v] of Object.entries(b.production||{}))resources[k]=Math.min(200,resources[k]+v);updateResourceUI()}
  }
 }
 let seconds=Math.floor(elapsed);ui.clock.textContent=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
 requestAnimationFrame(tick)
}
window.addEventListener("resize",resize);renderTab();generateWorld();resize();requestAnimationFrame(tick);