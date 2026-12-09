import {bindModelFullscreen} from './fullscreen.mjs?v=fullscreen-0812f';
import * as THREE from 'three';
import {iluminarMaquete} from '../maquete-luz.mjs';
import {prepareExplosion} from '../montagem-explodida.mjs';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createModel,advance,setStableBlocked} from '../anatomy/model.mjs';
import {targetPose} from '../anatomy/mechanism.mjs';
import {bindTheme,getThemeBackground} from './appearance.mjs';
import {bindTouchControls} from '../atlas-touch.mjs?v=tema-0812g';
import {VARIANTS,buildVariantExtras,filterNets} from './variantes.mjs';
import {loadCollage} from './colagem.mjs';
import {bindLanguage,t,isEnglish,getLanguage,englishGuideSteps,englishDimensionLabels,englishReason} from './i18n.mjs';
import {englishCatalog} from './catalog-en.mjs';

const $=s=>document.querySelector(s), money=n=>Number(n).toLocaleString(getLanguage(),{style:'currency',currency:'BRL'});
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const describe=v=>v==null?t('A conferir','To be confirmed'):typeof v==='object'?Array.isArray(v)?v.map(describe).join(' × '):Object.entries(v).map(([k,x])=>`${k}: ${describe(x)}`).join(' · '):String(v);
const still=matchMedia('(prefers-reduced-motion: reduce)');
const bootstrap=$('#atlas-data')?JSON.parse($('#atlas-data').textContent):null;
const modelUrl='modelos/bancada-completa.glb?v=rosa-padrao-2026-12-07';
let catalog={items:[]},manifest={},renderer,scene,camera,controls,model,selected=null,isolated=null,opened=false;
let meshCount=0,loadError=null,fullscreenFallback=false,detailedItem=null;
bindTheme(background=>{if(scene)scene.background=background?new THREE.Color(background):null;});
let atlasReturnState=null;
let explodeModel=null;
let exploded=false;
const requestedVariant=new URLSearchParams(location.search).get('montagem');
let variant=VARIANTS[requestedVariant]?requestedVariant:'servo',extras=null,gltfRef=null,collage=null,collageOn=false,collageLoading=null;
const variantHiddenNames=new Set(),collageCovered=new Set();
const groups=new Map(), originalMaterials=new Map(), hiddenGroups=new Set();
const cameraButtons=[...document.querySelectorAll('[data-view]')];
const cameraViews={iso:[.86,.53,-.91],front:[.3,.23,-1.05],back:[.3,.23,.65],left:[-.65,.23,-.2],right:[1.25,.23,-.2],top:[.3,1.1,-.1999],bottom:[.3,-.9,-.2001]};
let cameraPreset=null,cameraMotion=null;
const stage=$('#stage'), pointer=new THREE.Vector2(),raycaster=new THREE.Raycaster();
const stageWrap=$('.stage-wrap');
const fullToolbar=document.createElement('div');
fullToolbar.className='model-toolbar';
fullToolbar.innerHTML='<button id="model-fullscreen" aria-pressed="false">Tela cheia</button><span class="fullscreen-tools" hidden><button id="fullscreen-reset">Visão geral</button><button id="fullscreen-demo">Demo A1 · B3 · C2</button></span><span id="fullscreen-status" role="status"></span>';
stageWrap.prepend(fullToolbar);
function syncFullscreen(){
  const on=document.fullscreenElement===stageWrap||stageWrap.classList.contains('fullscreen-fallback');
  $('#model-fullscreen').textContent=on?t('Sair da tela cheia','Exit full screen'):t('Tela cheia','Full screen');
  $('#fullscreen-reset').textContent=t('Visão geral');
  $('#fullscreen-status').textContent=fullscreenFallback&&on?t('Visualização ampliada · Esc para sair','Expanded view · Esc to exit'):'';
  $('#model-fullscreen').setAttribute('aria-pressed',String(on));
  $('.fullscreen-tools').hidden=!on;
  document.body.classList.toggle('model-fullscreen-open',on);
}
bindModelFullscreen({host:stageWrap,button:$('#model-fullscreen'),stage,onChange:()=>{syncFullscreen();window.dispatchEvent(new Event('resize'));if(model&&!isolated)focus(model);}});
$('#fullscreen-reset').onclick=()=>$('#view-all').click();
$('#fullscreen-demo').onclick=()=>$('#demo').click();
document.addEventListener('fullscreenchange',syncFullscreen);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&stageWrap.classList.contains('fullscreen-fallback')){stageWrap.classList.remove('fullscreen-fallback');syncFullscreen();}});
// Cancel browser autoscroll on the model only; keep OrbitControls receiving the drag.
for(const type of ['pointerdown','mousedown','auxclick'])stage.addEventListener(type,event=>{if(event.button===1)event.preventDefault();},{capture:true,passive:false});
const structuralLayers={base:['base'],carenagem:['totem'],compartimentos:['carenagem_uno','carenagem_protoboard','carenagem_fonte'],sensores:['sensor_A','sensor_B','sensor_C','anteparo_A','anteparo_B','anteparo_C'],alvos:['alvo_A','alvo_B','alvo_C'],eletronica:['arduino','protoboard','servo'],cabos:['cabos','fonte'],indicador:['ponteiro']};
const layerTitles={base:'Base e reforços',carenagem:'Carenagem do totem',compartimentos:'Compartimentos técnicos',sensores:'Sensores e anteparos',alvos:'Alvos planos',eletronica:'UNO, protoboard e servo',cabos:'Cabos e alimentação',indicador:'Ponteiro e horn'};
const englishLayers={base:'Base and reinforcements',carenagem:'Compass housing',compartimentos:'Equipment covers',sensores:'Sensors and backstops',alvos:'Flat targets',eletronica:'UNO, breadboard and servo',cabos:'Wiring and power',indicador:'Pointer and servo horn'};
const shellPattern=/base_MDF|tampa|painel|coluna|caixa|parede|disco|totem_frente|totem_traseira|lateral/i;
let ghost=false;
let wiringFilter='all',wiringNet='';
const wireBindings=new Map();
let step=0,playing=true,auto=false,autoAt=0,autoIndex=0,queue=[],stopAt=null,complete=false,state=createModel(10),servoAngle=15,clock=0,lastFrame=0,hits=[],live=null;
let pointerRoute=null;
const actors=Array.from({length:3},(_,route)=>({route,elapsed:0,active:false,present:false,y:70,lift:0}));
for(let i=0;i<3;i++)setStableBlocked(state,i,false);

async function loadData(){
  catalog=bootstrap?.catalog??await fetch('./catalog.json').then(r=>{if(!r.ok)throw Error(t('Catálogo HTTP ','Catalog HTTP ')+r.status);return r.json();});
  manifest=bootstrap?.manifest??await fetch('./scene-manifest.json').then(r=>{if(!r.ok)throw Error(t('Manifesto HTTP ','Manifest HTTP ')+r.status);return r.json();});
  renderTree();renderBudget();renderWiring();
}
function wiringNets(){const base=filterNets(manifest.wiring?.nets??[],variant);return VARIANTS[variant].output==='led'&&extras?base.concat(extras.nets):base;}
function wireLabel(value){
  return isEnglish()?value.replace(/Protoboard/gi,'Breadboard').replace(/FONTE/g,'SUPPLY'):value;
}
function wireEndpoints(net){return `${wireLabel(net.fromLabel??net.from)} → ${wireLabel(net.toLabel??net.to)}`;}
function circuitFor(net){if(net.circuit)return net.circuit;const id=net.id??net.name??'';const route=id.match(/HC_([ABC])_/);if(route)return route[1];return /servo/i.test(id)?'servo':'power';}
function wiringMatches(net){return (!wiringNet||net.id===wiringNet)&&(wiringFilter==='all'||circuitFor(net)===wiringFilter);}
function renderWiring(){
  wireBindings.clear();for(const net of wiringNets())for(const name of net.objectNames??[net.id])wireBindings.set(name,net);
  const matching=wiringNets().filter(net=>wiringFilter==='all'||circuitFor(net)===wiringFilter);
  const select=$('#wire-select');select.replaceChildren();const all=document.createElement('option');all.value='';all.textContent=t('Todas as ligações deste circuito','All connections in this circuit');select.append(all);
  for(const net of matching){const option=document.createElement('option');option.value=net.id;option.textContent=wireEndpoints(net);select.append(option);}select.value=wiringNet;
  const count=matching.filter(wiringMatches).length;
  $('#wire-readout').textContent=wiringNets().length?`${count} ${count===1?t('ligação selecionada','selected connection'):t('ligações selecionadas','selected connections')} · ${t('vermelho: alimentação · preto: GND · amarelo: TRIG · ciano: ECHO · laranja: sinal do servo','red: power · black: GND · yellow: TRIG · cyan: ECHO · orange: servo signal')}`:t('Catálogo de ligações aguardando o modelo.','Wiring catalog waiting for the model.');
  document.querySelectorAll('[data-circuit]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.circuit===wiringFilter)));
  $('#wire-endpoints').replaceChildren();for(const net of matching.filter(wiringMatches)){const row=document.createElement('p');row.textContent=`${wireEndpoints(net)}${net.function?' · '+t(net.function,net.function==='sinal'?'signal':'power'):''}`;$('#wire-endpoints').append(row);}
}
function inspectWiring(circuit='all',net=''){
  if(!model)return;atlasReturnState=null;$('#part-inspector').hidden=true;$('.stage-wrap').classList.remove('atlas-inspecting');isolated=null;selected=null;hiddenGroups.clear();opened=true;ghost=false;$('#ghost').checked=false;$('#clip-on').checked=false;updateClip();
  wiringFilter=circuit;wiringNet=net;renderWiring();applyVisibility();renderTree();document.querySelectorAll('#layers input').forEach(x=>x.checked=true);
  view('bottom');frameWiring();$('.stage-wrap').scrollIntoView({block:'start',behavior:still.matches?'auto':'smooth'});
}
function frameWiring(){
  model.updateWorldMatrix(true,true);const box=new THREE.Box3();
  model.traverse(o=>{const net=wireBindings.get(o.name);if(o.isMesh&&net&&wiringMatches(net))box.expandByObject(o);});
  if(box.isEmpty())return;const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
  const aspect=stage.clientWidth/stage.clientHeight,distance=Math.max(.12,Math.max(size.z,size.x/aspect)*.65/Math.tan(THREE.MathUtils.degToRad(camera.fov/2))+size.y/2+.025);
  camera.aspect=aspect;camera.updateProjectionMatrix();controls.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(0,-distance,-.0001));controls.update();cameraReadout();
}
function translated(original,overrides){
  if(overrides===undefined)return original;
  if(Array.isArray(overrides))return overrides.map((value,index)=>translated(original?.[index],value));
  if(overrides&&typeof overrides==='object'){
    const result={...original};
    for(const [key,value] of Object.entries(overrides))result[key]=translated(original?.[key],value);
    return result;
  }
  return overrides;
}
function localizedItem(item){
  return isEnglish()?translated(item,englishCatalog.items[item.id]):item;
}
function renderBudget(){
  if(!$('#budget'))return;
  const b=isEnglish()?translated(catalog.budget,englishCatalog.budget):catalog.budget??{};
  const min=b.minimumSubtotal??null,recommended=b.recommendedSubtotal??null;
  const quote=t('a cotar','quote required');
  $('#budget').innerHTML=`${min!==null?`<p>${t('Subtotal mínimo condicional','Conditional minimum subtotal')}<br><strong>${money(min)}</strong></p>`:''}${recommended!==null?`<p>${t('Subtotal recomendado','Recommended subtotal')}<br><strong>${money(recommended)}</strong></p>`:''}<p class="hint">${t(`Referências de ${escape(catalog.date)}; valores não fechados.`,`Reference prices as of ${escape(catalog.date)}. Amounts are estimates.`)}</p><p><b>${t('Condições:','Conditions:')}</b> ${escape(describe(b.minimumConditions))}</p><p><b>${t('Ainda sem preço:','Prices to confirm:')}</b> ${escape(describe(b.exclusions))}</p><details><summary>${t('Materiais, quantidades e fontes','Materials, quantities and sources')}</summary>${(b.lineItems??[]).map(x=>`<p>${escape(x.title)} · ${x.quantity??'?'} × ${x.unitBrl==null?quote:money(x.unitBrl)} = ${x.subtotal==null?quote:money(x.subtotal)}<br><small>${escape(x.notes)}</small>${x.source?` · <a href="${escape(x.source)}" target="_blank" rel="noopener">${t('Fonte','Source')}</a>`:''}</p>`).join('')}</details><p><a href="materiais-e-custos.md">${t('Orçamento detalhado','Detailed budget (Portuguese)')}</a></p>`;
}
function renderTree(){
  const query=$('#filter').value.trim().toLocaleLowerCase();
  $('#tree').replaceChildren();
  for(const sourceItem of catalog.items??[]){
    const item=localizedItem(sourceItem);
    if(VARIANTS[variant].hideGroups.includes(item.id))continue;
    if(query&&!`${item.id} ${sourceItem.title} ${item.title} ${englishCatalog.items[item.id]?.title??''}`.toLocaleLowerCase().includes(query))continue;
    const row=document.createElement('div');row.className='part-row';row.setAttribute('role','listitem');row.dataset.id=item.id;row.setAttribute('aria-current',String(selected===item.id));
    const check=document.createElement('input');check.type='checkbox';check.checked=!hiddenGroups.has(item.id);check.setAttribute('aria-label',t('Mostrar ','Show ')+item.title);check.addEventListener('change',()=>{check.checked?hiddenGroups.delete(item.id):hiddenGroups.add(item.id);applyVisibility();});
    const button=document.createElement('button');button.textContent=item.title;button.addEventListener('click',()=>select(item.id));row.append(check,button);$('#tree').append(row);
  }
}
function renderLayers(){
  $('#layers').replaceChildren();
  for(const[id,ids]of Object.entries(structuralLayers)){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=true;box.dataset.layer=id;const name=t(layerTitles[id],englishLayers[id]);box.setAttribute('aria-label',name);box.addEventListener('change',()=>{for(const part of ids)box.checked?hiddenGroups.delete(part):hiddenGroups.add(part);applyVisibility();renderTree();});label.append(box,' '+name);$('#layers').append(label);}
}
function localizeLayers(){
  for(const box of document.querySelectorAll('#layers [data-layer]')){
    const id=box.dataset.layer,name=t(layerTitles[id],englishLayers[id]);
    box.setAttribute('aria-label',name);
    box.nextSibling.nodeValue=' '+name;
  }
}
function getItem(id){return catalog.items?.find(x=>x.id===id);}
const dimensionLabels={pcbXYZ:'Placa: X × Y × Z',pcbCenterXYZ:'Centro da placa (X, Y, Z)',bodyCenterXYZ:'Centro do corpo (X, Y, Z)',outerPlanXY:'Dimensões externas (X × Y)',internalWidth:'Largura interna',width:'Largura',depth:'Profundidade',height:'Altura',thickness:'Espessura',reinforcements:'Reforços',dialDiameter:'Diâmetro do disco',dialCenterZ:'Centro do disco em Z',overallHeight:'Altura total',moduleApprox:'Módulo aproximado',facePosition:'Posição da face (X, Y, Z)',moduleDimensionsStatus:'Estado da medida',panel:'Painel',handle:'Pega',centerZ:'Centro em Z',presentDistance:'Distância com alvo',travelY:'Percurso em Y',returnLift:'Elevação de retorno',freeDistance:'Distância livre',boardApprox:'Placa aproximada',tray:'Bandeja',position:'Posição (X, Y, Z)',status:'Estado',sensorCableTotalLength:'Cabo total dos sensores',sensorRunsAllowance:'Reserva por chicote',remainingAllowance:'Reserva restante',kitJumpersLength:'Jumpers do kit',dimensions:'Dimensões',connector:'Conector',usefulRadius:'Raio útil',maxWidth:'Largura máxima',targetMassGramsLessThan:'Meta de massa inferior a',initialAxialClearance:'Folga axial inicial',tailLength:'Cauda',XYZ:'X × Y × Z',planXY:'Envelope X × Y',panelXYZ:'Painel: X × Y × Z',handleXYZ:'Pega: X × Y × Z',panelCenterZ:'Centro do painel em Z',handleCenterZ:'Centro da pega em Z',panelZ:'Limites do painel em Z',handleZ:'Limites da pega em Z',bodyXYZ:'Corpo: X × Y × Z',referenceUnoriented:'Referência sem orientação',axisConvention:'Convenção dos eixos',positionXY:'Posição X, Y',supportXYZ:'Suporte: X × Y × Z',footXYZ:'Pé: X × Y × Z',sensingCenterHeight:'Altura do centro de leitura',note:'Observação',feetDiameter:'Diâmetro dos pés',feetHeight:'Altura dos pés',undersideDepth:'Profundidade da parte inferior',lidThickness:'Espessura da tampa',wallHeight:'Altura da parede',wallThickness:'Espessura da parede'};
function dimensionValue(value,key=''){
  if(value==null)return t('Não informado — medir ou conferir.','Not specified — measure or verify.');
  if(typeof value==='number')return Number.isFinite(value)?`${value.toLocaleString(getLanguage())} ${/grams/i.test(key)?t('g (meta)','g (target)'):/angle|degree/i.test(key)?'°':'mm'}`:t('Medida pendente.','Measurement pending.');
  if(Array.isArray(value)){if(value.every(x=>typeof x==='number'))return `${value.map(x=>x.toLocaleString(getLanguage())).join(/travelY|panelZ|handleZ/.test(key)?t(' a ',' to '):' × ')} ${/grams/i.test(key)?'g':'mm'}`;return value.map(x=>dimensionValue(x,key)).join('; ');}
  if(typeof value==='object')return Object.entries(value).map(([name,v])=>`${dimensionLabel(name)}: ${dimensionValue(v,name)}`).join(' · ');
  return String(value);
}
function dimensionLabel(key){return t(dimensionLabels[key]??key,englishDimensionLabels[key]??key);}
function dimensionalRows(value){if(value==null)return `<p class="hint">${t('Dimensões pendentes: medir o componente recebido.','Dimensions pending. Measure the component received.')}</p>`;if(typeof value!=='object'||Array.isArray(value))return `<p>${escape(dimensionValue(value))}</p>`;return `<dl class="atlas-dimensions">${Object.entries(value).map(([key,v])=>{const d=dimensionValue(v,key);return `<div${String(d).length>26?' class="longo"':''}><dt>${escape(dimensionLabel(key))}</dt><dd>${escape(d)}</dd></div>`;}).join('')}</dl>`;}
function rememberAssembly(){if(atlasReturnState)return;atlasReturnState={opened,isolated,hidden:[...hiddenGroups],camera:camera?.position.clone(),target:controls?.target.clone(),cameraView:cameraPreset?.name,wiringFilter,wiringNet,ghost,clip:$('#clip-on').checked};}
function select(id){
  if(!getItem(id))return;
  rememberAssembly();wiringFilter='all';wiringNet='';renderWiring();ghost=false;$('#ghost').checked=false;selected=id;isolated=id;opened=false;hiddenGroups.delete(id);
  let ancestor=groups.get(id)?.parent;while(ancestor){hiddenGroups.delete(ancestor.name);ancestor=ancestor.parent;}
  $('#clip-on').checked=false;updateClip();renderTree();renderDetails();highlight();focus(groups.get(id));
  $('.stage-wrap').scrollIntoView({block:'start',behavior:still.matches?'auto':'smooth'});
}
function returnAssembly(){
  stopCameraMotion();
  const previous=atlasReturnState;atlasReturnState=null;isolated=previous?.isolated??null;opened=previous?.opened??false;
  if(previous){wiringFilter=previous.wiringFilter??'all';wiringNet=previous.wiringNet??'';renderWiring();ghost=previous.ghost;$('#ghost').checked=ghost;hiddenGroups.clear();for(const id of previous.hidden)hiddenGroups.add(id);$('#clip-on').checked=previous.clip;updateClip();}
  $('#part-inspector').hidden=true;$('.stage-wrap').classList.remove('atlas-inspecting');
  applyVisibility();renderTree();if(previous?.camera&&controls){camera.position.copy(previous.camera);controls.target.copy(previous.target);controls.update();setCameraPreset(previous.cameraView);cameraReadout();}else view('iso');
}
function renderDetails(activate=true,id=selected){
  const sourceItem=getItem(id);if(!sourceItem)return;
  detailedItem=id;
  const item=localizedItem(sourceItem);
  const summary=[
    [t('Função','Function'),item.function],
    [t('Por que esta peça é necessária','Why this part is needed'),item.necessity??item.function],
    [t('Material','Material'),item.material],
    [t('Kit / extras','Kit / extras'),item.kit],
    [t('Montagem e cuidados','Assembly and precautions'),item.assemblyNotes],
    ...(item.verification?[[t('Conferência do componente','Component verification'),item.verification]]:[])
  ].map(([title,value])=>`<div class="detail-row"><b>${title}</b><p>${escape(value==null||value===''?t('Informação pendente no catálogo; conferir antes de fabricar.','Catalog information pending. Check before fabrication.'):describe(value))}</p></div>`).join('');
  const measurements=`<div class="detail-row"><b>${t('Dimensões propostas e referências','Proposed dimensions and references')}</b>${dimensionalRows(item.dimensionsMm)}</div>${item.modelDimensionsMm?`<details class="atlas-measures" open><summary>${t('Medidas representadas no modelo (mm)','Dimensions shown in the model (mm)')}</summary>${dimensionalRows(item.modelDimensionsMm)}</details>`:''}${item.reservationEnvelope?`<details class="atlas-measures"><summary>${t('Reserva de montagem — não confundir com medida da peça','Assembly clearance — distinct from component dimensions')}</summary>${dimensionalRows(item.reservationEnvelope)}</details>`:''}`;
  $('#part-inspector').innerHTML=`<div class="atlas-part-heading"><span class="eyebrow">${t('Inspeção 3D · peça isolada','3D inspection · isolated component')}</span><h2 id="part-title" tabindex="-1">${escape(item.title)}</h2><button id="back-assembly">${t('← Voltar à montagem','← Back to assembly')}</button></div><p class="hint">${t('Gire, aproxime e examine a peça nesta cena. Dimensões são da proposta ou referências do catálogo; medir o exemplar real. Campos pendentes não são medidas confirmadas.','Orbit and zoom in to inspect this part. Dimensions are proposed or taken from the catalog. Measure the actual part. Pending dimensions are still unconfirmed.')}</p>${summary}${measurements}`;
  $('#back-assembly').onclick=returnAssembly;
  if(activate){$('#part-inspector').hidden=false;$('.stage-wrap').classList.add('atlas-inspecting');$('#part-title').focus({preventScroll:true});}
  $('#details').innerHTML=`<h2>${escape(item.title)}</h2><p>${t('Vista isolada e descrição abertas junto ao modelo 3D.','The isolated part and its description open next to the 3D model.')}</p><div class="buttons"><button id="focus-part">${t('Aproximar peça','Zoom to part')}</button><button id="un-isolate">${t('Voltar à montagem')}</button></div><details><summary>${t('Arquivos desta peça','Files for this part')}</summary><p><a href="modelos/${escape(item.id)}.blend" download>Blender</a> · <a href="modelos/${escape(item.id)}.glb" download>GLB</a></p></details>`;
  $('#focus-part').onclick=()=>{focus(groups.get(selected));$('.stage-wrap').scrollIntoView({block:'start',behavior:still.matches?'auto':'smooth'});};$('#un-isolate').onclick=returnAssembly;
}
function applyVisibility(){
  if(!model)return;
  for(const[id,g]of groups){g.visible=!isolated||id===isolated||isDescendantOf(g,groups.get(isolated))||isDescendantOf(groups.get(isolated),g);}
  model.traverse(o=>{if(!o.isMesh)return;let owner=o;while(owner&&!groups.has(owner.name))owner=owner.parent;const selectedGroup=groups.get(isolated);o.visible=!hiddenGroups.has(owner?.name)&&(!opened||!o.userData.shell)&&(!isolated||owner===selectedGroup||isDescendantOf(owner,selectedGroup));});
  model.traverse(o=>{if(!o.isMesh||!o.visible)return;const net=wireBindings.get(o.name);if(net&&!wiringMatches(net))o.visible=false;});
  model.traverse(o=>{if(!o.isMesh)return;const original=originalMaterials.get(o);if(!original)return;const mats=(Array.isArray(original)?original:[original]).map(m=>{const copy=m.clone();if(ghost&&(o.userData.shell||o.parent===groups.get('base')||o.parent===groups.get('totem'))){copy.transparent=true;copy.opacity=.18;copy.depthWrite=false;}return copy;});disposeTransientMaterials(o);o.material=Array.isArray(original)?mats:mats[0];});
  applyVariantVisibility();
  syncAssemblyLabel();
}
function applyVariantVisibility(){
  const hide=new Set(VARIANTS[variant].hideGroups);
  model.traverse(o=>{if(!o.isMesh)return;
    if(/^(rosa_faceta_|via_impresso_)/.test(o.name)){o.visible=false;return;}
    for(let p=o;p&&p!==model;p=p.parent){if(hide.has(p.name)||variantHiddenNames.has(p.name)){o.visible=false;break;}}
    if(o.userData.coating)o.visible=o.visible&&collageOn;
    else if(collageOn&&collageCovered.has(o))o.visible=false;
  });
  if(extras){if(VARIANTS[variant].output!=='led')extras.ledsGroup.traverse(o=>{if(o.isMesh)o.visible=false;});if(!VARIANTS[variant].powerBank||isolated)extras.powerGroup.traverse(o=>{if(o.isMesh)o.visible=false;});}
}
function syncAssemblyLabel(){$('#open-build').textContent=opened?t('Fechar construção','Close assembly'):t('Abrir construção');}
function isDescendantOf(object,parent){if(!object||!parent)return false;let o=object.parent;while(o){if(o===parent)return true;o=o.parent;}return false;}
function setExploded(next, frame=true) {
  if (!explodeModel) return;
  exploded=next;
  explodeModel(Number(next));
  syncExplosionLabel();
  if (frame) focus(groups.get(isolated) ?? model);
}
function syncExplosionLabel() {
  const button=$('#explode-parts');
  button.textContent=exploded?t('Reunir peças','Reassemble parts'):t('Explodir peças','Explode parts');
  button.setAttribute('aria-pressed',String(exploded));
}
function restoreAll(){atlasReturnState=null;$('#part-inspector').hidden=true;$('.stage-wrap').classList.remove('atlas-inspecting');hiddenGroups.clear();isolated=null;opened=false;setExploded(false,false);wiringFilter='all';wiringNet='';renderWiring();applyVisibility();renderTree();document.querySelectorAll('#layers input').forEach(x=>x.checked=true);view('iso');}
function disposeTransientMaterials(o){const original=originalMaterials.get(o);const originals=Array.isArray(original)?original:[original];for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!originals.includes(m))m.dispose();}
function highlight(){
  if(!model)return;applyVisibility();
  model.traverse(o=>{if(!o.isMesh||!o.material)return;});
  const group=groups.get(selected);if(group)group.traverse(o=>{if(!o.isMesh)return;const orig=o.material;const mats=(Array.isArray(orig)?orig:[orig]).map(mat=>{const m=mat.clone();if(m.emissive){m.emissive.set('#b18d40');m.emissiveIntensity=.23;}return m;});disposeTransientMaterials(o);o.material=Array.isArray(orig)?mats:mats[0];});
}
function fittedPose(object,direction,aspect){
  object.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(object);
  if(box.isEmpty())return null;
  const target=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
  if(!direction.length())direction.set(1,1,1).normalize();
  direction.normalize();
  const right=new THREE.Vector3().crossVectors(camera.up,direction).normalize();
  if(right.lengthSq()<.001)right.set(1,0,0);
  const up=new THREE.Vector3().crossVectors(direction,right).normalize();
  const vertical=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),horizontal=vertical*Math.max(aspect,.2);
  let distance=.08;
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    const corner=new THREE.Vector3(x,y,z).sub(target),depth=corner.dot(direction);
    distance=Math.max(distance,depth+Math.abs(corner.dot(right))*1.16/horizontal,depth+Math.abs(corner.dot(up))*1.16/vertical);
  }
  return {target,position:target.clone().addScaledVector(direction,distance+camera.near*2)};
}
function focus(object,layoutReady=false){if(!object||!camera||!controls)return;stopCameraMotion();if(!layoutReady){requestAnimationFrame(()=>focus(object,true));return;}camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();const pose=fittedPose(object,camera.position.clone().sub(controls.target).normalize(),camera.aspect);if(!pose)return;controls.target.copy(pose.target);camera.position.copy(pose.position);controls.update();cameraReadout();requestAnimationFrame(()=>{if(!camera||!controls)return;const aspect=stage.clientWidth/stage.clientHeight;if(Math.abs(aspect-camera.aspect)>.001){camera.aspect=aspect;camera.updateProjectionMatrix();}});}
function setCameraPreset(name){
  cameraPreset=name?{name,orientation:camera.quaternion.clone(),target:controls.target.clone()}:null;
  for(const button of cameraButtons)button.setAttribute('aria-pressed',String(button.dataset.view===name));
}
function stopCameraMotion(){cameraMotion=null;}
// Placas sobre a cena (roteiro à esquerda, câmera embaixo): o modelo é enquadrado na área livre.
function sceneInsets(){
  const s=stage.getBoundingClientRect();if(innerWidth<=900||!s.width)return{left:0,bottom:0};
  let left=0,bottom=0;const tour=$('#guided-tour'),cam=$('.camera-panel');
  const floating=el=>el&&el.offsetParent&&getComputedStyle(el).position==='absolute'&&getComputedStyle(el).visibility!=='hidden';
  if(floating(tour)){const r=tour.getBoundingClientRect();left=Math.max(0,r.right-s.left+12);}
  if(floating(cam)){const r=cam.getBoundingClientRect();bottom=Math.max(0,s.bottom-r.top+8);}
  return{left:Math.min(left,s.width*.45),bottom:Math.min(bottom,s.height*.4)};
}
function applyViewOffset(){
  if(!camera)return;const w=stage.clientWidth,h=stage.clientHeight,{left,bottom}=sceneInsets();
  if(!left&&!bottom)camera.clearViewOffset();else camera.setViewOffset(w,h,-left/2,bottom/2,w,h);
  camera.updateProjectionMatrix();
}
function assemblyPose(name){
  const target=new THREE.Vector3(.3,.07,-.2);
  const offset=new THREE.Vector3(...(cameraViews[name]??cameraViews.iso)).sub(target);
  const aspect=stage.clientWidth/stage.clientHeight;
  const {left,bottom}=sceneInsets(),w=stage.clientWidth||1,h=stage.clientHeight||1;
  const fit=Math.min(1.6,Math.max(1,Math.max(w/Math.max(1,w-left),h/Math.max(1,h-bottom))*.74));
  const distance=offset.length()*Math.max(1,1/aspect)*fit;
  offset.setLength(Math.min(distance,controls.maxDistance));
  return {target,position:offset.add(target)};
}
function view(name){if(!camera)return;stopCameraMotion();const {target,position}=assemblyPose(name);controls.target.copy(target);camera.position.copy(position);camera.up.set(0,1,0);controls.update();if(isolated&&groups.has(isolated))focus(groups.get(isolated),true);setCameraPreset(cameraViews[name]?name:'iso');cameraReadout();}
function moveToView(name){
  if(!camera||still.matches){view(name);return;}
  const {target,position}=assemblyPose(name);
  const group=groups.get(isolated);
  const pose=group?fittedPose(group,position.clone().sub(target).normalize(),stage.clientWidth/stage.clientHeight):null;
  const fromTarget=controls.target.clone();
  const toTarget=pose?.target??target;
  const from=new THREE.Spherical().setFromVector3(camera.position.clone().sub(fromTarget));
  const to=new THREE.Spherical().setFromVector3((pose?.position??position).clone().sub(toTarget));
  const angle=THREE.MathUtils.euclideanModulo(to.theta-from.theta+Math.PI,2*Math.PI)-Math.PI;
  setCameraPreset(null);
  cameraMotion={name,fromTarget,toTarget,from,to,angle,started:performance.now()};
}
function animateCameraAt(time){
  if(!cameraMotion)return;
  const t=THREE.MathUtils.clamp((time-cameraMotion.started)/220,0,1);
  const {name,fromTarget,toTarget,from,to,angle}=cameraMotion;
  if(t>=1){view(name);return;}
  const progress=t*t*(3-2*t);
  controls.target.lerpVectors(fromTarget,toTarget,progress);
  const offset=new THREE.Spherical(THREE.MathUtils.lerp(from.radius,to.radius,progress),THREE.MathUtils.lerp(from.phi,to.phi,progress),from.theta+angle*progress);
  camera.position.setFromSpherical(offset).add(controls.target);
}
function zoom(mult){if(!camera)return;stopCameraMotion();camera.position.sub(controls.target).multiplyScalar(mult).add(controls.target);controls.update();cameraReadout();}
function cameraReadout(){if(!controls)return;if(cameraPreset&&(camera.quaternion.angleTo(cameraPreset.orientation)>.0001||controls.target.distanceToSquared(cameraPreset.target)>1e-10))setCameraPreset(null);const az=THREE.MathUtils.radToDeg(controls.getAzimuthalAngle()),el=90-THREE.MathUtils.radToDeg(controls.getPolarAngle()),distance=camera.position.distanceTo(controls.target);$('#camera-readout').textContent=`${t('Azimute','Azimuth')} ${az.toFixed(1)}° · ${t('elevação','elevation')} ${el.toFixed(1)}° · ${t('distância','distance')} ${(distance*1000).toFixed(0)} mm`;$('#azimuth').value=az;$('#elevation').value=el;}
function sphericalFromInputs(){if(!camera)return;stopCameraMotion();setCameraPreset(null);const r=camera.position.distanceTo(controls.target),theta=THREE.MathUtils.degToRad(Number($('#azimuth').value)),phi=THREE.MathUtils.degToRad(90-Number($('#elevation').value));camera.position.copy(controls.target).add(new THREE.Vector3().setFromSphericalCoords(r,phi,theta));controls.update();cameraReadout();}
function updateClip(){if(!renderer)return;const enabled=$('#clip-on').checked,height=Number($('#clip').value)/100*.24-.03;renderer.clippingPlanes=enabled?[new THREE.Plane(new THREE.Vector3(0,-1,0),height)]:[];}
function pointerClick(event){if(!renderer||!model)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObject(model,true).find(x=>{let o=x.object;while(o){if(!o.visible)return false;o=o.parent;}return true;});if(!hit)return;let node=hit.object;while(node&&!getItem(node.name))node=node.parent;if(node)select(node.name);}
function syncSimulationControls(){
  const playButton=$('#play'),autoButton=$('#auto');
  playButton.textContent=playing?t('Pausar'):t('Retomar','Resume');
  playButton.setAttribute('aria-pressed',String(!playing));
  autoButton.textContent=auto?t('Parar auto','Stop auto'):t('Iniciar auto');
  autoButton.setAttribute('aria-pressed',String(auto));
}
function begin(route){if(actors[route].active||!VARIANTS[variant].routes.includes(route))return;if(complete){complete=false;stopAt=null;playing=true;syncSimulationControls();}const t=actors[route];Object.assign(t,{elapsed:0,active:true,present:false,y:70,lift:0});}
function reset(){state=createModel(10);for(let i=0;i<3;i++)setStableBlocked(state,i,false);for(const t of actors)Object.assign(t,{elapsed:0,active:false,present:false,y:70,lift:0});clock=0;servoAngle=15;hits=[];live=null;pointerRoute=null;queue=[];stopAt=null;complete=false;updateSimulation(0);}
function demo(){auto=false;reset();playing=true;stopAt=12;queue=[{at:0,r:0},{at:0,r:1},{at:0,r:2},{at:3.65,r:1},{at:3.65,r:2},{at:7.3,r:1}];syncSimulationControls();}
const guideSteps=[
  {title:'A montagem que o grupo vai construir',copy:'A maquete física reúne uma base de 60 × 40 cm, três células de leitura, alvos manuais, Arduino e um totem com ponteiro. O modelo 3D permite examinar como essas peças se montam. Na maquete, uma passagem isolada aciona o ponteiro para a rota correspondente. Se duas ou três rotas forem acionadas juntas, o ponteiro mantém o rumo anterior.'},
  {title:'Uma bancada de 600 × 400 mm',copy:'A cena apresenta a proposta da bancada em suas proporções, com medidas em milímetros e modelo 1:1 da montagem. Não é uma reprodução em escala de uma cidade: sensores, alvos e totem permitem demonstrar o mecanismo em mesa.'},
  {title:'Uma passagem por ciclo do alvo',copy:'O exemplo inicia agora: A recebe 1 passagem, B recebe 3 e C recebe 2. Cada alvo plano representa uma passagem por ciclo; não representa uma pessoa identificada. Na primeira rodada, as três passagens simultâneas mantêm o ponteiro. A última passagem acontece só em B e deixa o ponteiro em B (90°). Aguarde a pausa aos 12 segundos para conferir o resultado antes de avançar. Na montagem física, o alvo é movimentado pela pega: borda inferior a 30 mm, percurso do centro de Y = 70 a 275 mm e retorno elevado 80 mm. O movimento mostrado representa essa operação manual; não existe motor transportando os alvos.'},
  {title:'Da leitura ao movimento do ponteiro',copy:'A construção está aberta para observar os cabos, a UNO e o servo atrás do mostrador. Os sensores são lidos alternadamente pela UNO. Uma passagem isolada comanda o servo ao fim da rodada. Passagens simultâneas mantêm o último rumo. Gire a montagem ou use a vista de baixo para acompanhar o cabeamento. Ecos, interferência e comportamento elétrico ainda exigem ensaios físicos.'},
  {title:'Examine o sensor da rota A',copy:'O sensor A está isolado e enquadrado. Gire e aproxime a peça; a descrição junto ao modelo apresenta sua função, material e medidas de referência. Use “Voltar à montagem” para reintegrá-lo. Você também pode selecionar outras peças na cena ou na árvore.'}
];
let guideIndex=-1,guideTransitions=[];
function cancelGuideTransition(){
  for(const animation of guideTransitions)animation.cancel();
  guideTransitions=[];
}
function animateGuideContents(){
  cancelGuideTransition();
  if(still.matches||!$('#guide-title').animate)return;
  const frames=[{opacity:.6,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}];
  guideTransitions=[$('#guide-title'),$('#guide-copy')].map(element=>element.animate(frames,{duration:160,easing:'ease-out'}));
}
still.addEventListener('change',()=>{
  if(!still.matches)return;
  cancelGuideTransition();
  if(cameraMotion)view(cameraMotion.name);
});
function renderGuideText(){
  $('#guide-start').textContent=guideIndex<0?t('Explorar a montagem'):t('Recomeçar exploração','Restart tour');
  if(guideIndex<0)return;
  const entry=(isEnglish()?englishGuideSteps:guideSteps)[guideIndex];
  $('#guide-step-status').textContent=t(`Etapa ${guideIndex+1} de ${guideSteps.length}`,`Step ${guideIndex+1} of ${guideSteps.length}`);
  $('#guide-title').textContent=entry.title;
  $('#guide-copy').textContent=entry.copy;
}
function showGuideStep(index){
  if(!model)return;
  const previous=guideIndex;
  guideIndex=Math.max(0,Math.min(guideSteps.length-1,index));
  $('#guide-content').hidden=false;renderGuideText();
  if(guideIndex!==previous)animateGuideContents();
  $('#guide-prev').disabled=guideIndex===0;$('#guide-next').disabled=guideIndex===guideSteps.length-1;
  document.querySelectorAll('[data-guide-step]').forEach(button=>{if(Number(button.dataset.guideStep)===guideIndex)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
  restoreAll();ghost=false;$('#ghost').checked=false;$('#clip-on').checked=false;updateClip();applyVisibility();
  if(guideIndex===2){$('#hold').checked=false;demo();}
  if(guideIndex===3){opened=true;applyVisibility();view('iso');}
  if(guideIndex===4)select('sensor_A');
  $('#guide-title').focus({preventScroll:true});
}
function endGuide(){cancelGuideTransition();guideIndex=-1;$('#guide-content').hidden=true;renderGuideText();restoreAll();$('#guide-start').focus({preventScroll:true});}
$('#guide-start').onclick=()=>showGuideStep(0);
document.querySelectorAll('[data-circuit]').forEach(button=>button.onclick=()=>inspectWiring(button.dataset.circuit));
$('#wire-select').onchange=()=>inspectWiring(wiringFilter,$('#wire-select').value);
$('#wiring-close').onclick=restoreAll;
$('#guide-prev').onclick=()=>showGuideStep(guideIndex-1);
$('#guide-next').onclick=()=>showGuideStep(guideIndex+1);
$('#guide-end').onclick=endGuide;
document.querySelectorAll('[data-guide-step]').forEach(button=>button.onclick=()=>showGuideStep(Number(button.dataset.guideStep)));

function updateSimulation(dt){
  if(playing){clock=stopAt===null?clock+dt:Math.min(stopAt,clock+dt);advance(state,clock);
    const previousHits=hits.length;
    for(const t of actors){if(!t.active)continue;if($('#hold').checked&&t.present)continue;t.elapsed=Math.min(3.6,t.elapsed+dt);const p=targetPose(t.elapsed);t.y=p.y;t.lift=p.lift;if(p.present!==t.present){if(setStableBlocked(state,t.route,p.present))hits.push({at:clock,r:t.route});t.present=p.present;}if(t.elapsed>=3.6)t.active=false;}
    if (hits.length > previousHits && actors.filter(actor => actor.present).length === 1) {
      pointerRoute = hits.at(-1).r;
    }
    while(queue.length&&clock>=queue[0].at)begin(queue.shift().r);
    if(auto&&clock>=autoAt){const order=[0,1,2,1,2,1].filter(r=>VARIANTS[variant].routes.includes(r));const r=order[autoIndex++%order.length];begin(r);autoAt=clock+3.65;}
    if(stopAt!==null&&clock>=stopAt){complete=true;stopAt=null;playing=false;syncSimulationControls();}
  }
  for(const actor of actors){const g=groups.get('alvo_'+'ABC'[actor.route]);if(g){g.position.y=actor.lift/1000;g.position.z=-actor.y/1000;}}
  const angle=servoCommand();servoAngle=still.matches?angle:servoAngle+(angle-servoAngle)*(1-Math.exp(-dt/.25));const needle=groups.get('ponteiro');if(needle)needle.rotation.z=THREE.MathUtils.degToRad(servoAngle-90);
  if(extras){const lit=VARIANTS[variant].output==='led'?live:null;extras.leds.forEach((m,i)=>{const on=lit===i;m.emissiveIntensity=on?2.2:0;m.color.set(m.userData.base).multiplyScalar(on?1:.42);m.opacity=on?1:.92;extras.halos[i].material.opacity=on?.95:0;});}
  renderSimulation();
}
// Modo maquete (MODO_MAQUETE=true no firmware): cada passagem contada leva o ponteiro para a rota dela.
// A janela de 10 s fica para a escala real. Antes da primeira passagem: neutro (15°).
function recent(){const c=[0,0,0];for(const h of hits)c[h.r]++;return c;}
function liveWinner(){return VARIANTS[variant].output==='servo'?pointerRoute:(hits.at(-1)?.r??null);}
const servoCommand=()=>{live=liveWinner();return live===null?15:[40,90,140][live];};
function renderSimulation(){
  for(const {route,present,lift,active} of actors){
    const letter='ABC'[route],count=state.counts[route];
    const presence=present?t('presente · 8','present · 8'):t('livre · 14','clear · 14');
    const motion=lift>0?t('retorno elevado','raised for return'):active?t('deslizando','sliding'):t('estacionado','parked');
    const events=count===1?t('evento','event'):t('eventos','events');
    $('#state-'+letter).textContent=`${letter}: ${presence} ${t('cm ideais','cm ideal')} · ${count} ${events} · ${motion}`;
    document.querySelector(`[data-move="${route}"]`).disabled=active||!VARIANTS[variant].routes.includes(route);
  }
  const c=recent(),who=live===null?t('neutro','neutral'):t('via ','route ')+'ABC'[live];
  const output=VARIANTS[variant].output;
  $('#window-phase').textContent=output==='led'?t('Modo maquete — o LED da rota acende a cada passagem','Bench mode — the route LED lights on every passage'):output==='serial'?t('Teste de um sensor — a leitura aparece no Monitor Serial','Single-sensor test — readings show on the Serial Monitor'):t('Modo maquete — uma passagem isolada muda o ponteiro','Bench mode — one passage at a time moves the pointer');
  const shown=output==='led'?`${t('LED aceso:','LED lit:')} ${live===null?t('nenhum','none'):'ABC'[live]}`:output==='serial'?t('Monitor Serial a 9600 baud','Serial Monitor at 9600 baud'):`${t('ponteiro:','pointer:')} ${who}`;
  const result=`${t('Passagens','Passages')} A ${c[0]}${output==='serial'?'':` · B ${c[1]} · C ${c[2]}`} · ${shown}${complete?t(' · Exemplo concluído; resultado mantido.',' · Demo complete. Result retained.'):''}`;
  if($('#sim-status').textContent!==result)$('#sim-status').textContent=result;
  const time=t(clock.toFixed(1).replace('.',','),clock.toFixed(1));
  $('#sim-clock').textContent=output==='servo'?`${t('Tempo:','Time:')} ${time} s · ${t('modo maquete','bench mode')} · ${t('comando servo','servo command')} ${servoCommand()}° · ${t('ponteiro','pointer')} ${servoAngle.toFixed(0)}°`:output==='led'?`${t('Tempo:','Time:')} ${time} s · ${t('modo maquete','bench mode')} · D9 ${live===0?'HIGH':'LOW'} · D10 ${live===1?'HIGH':'LOW'} · D11 ${live===2?'HIGH':'LOW'}`:`${t('Tempo:','Time:')} ${time} s · TRIG D2 · ECHO D3 · ${actors[0].present?'8 cm':'14 cm'}`;
}
async function initScene(){
  scene=new THREE.Scene();const themeBackground=getThemeBackground();scene.background=themeBackground?new THREE.Color(themeBackground):null;
  camera=new THREE.PerspectiveCamera(42,1,.005,15);renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.localClippingEnabled=true;stage.append(renderer.domElement);
  controls=new OrbitControls(camera,renderer.domElement);controls.mouseButtons.MIDDLE=THREE.MOUSE.ROTATE;controls.mouseButtons.RIGHT=THREE.MOUSE.PAN;controls.enableDamping=true;controls.dampingFactor=.09;controls.minDistance=.045;controls.maxDistance=3;controls.minPolarAngle=.001;controls.maxPolarAngle=Math.PI-.001;controls.screenSpacePanning=true;controls.addEventListener('change',cameraReadout);controls.addEventListener('start',stopCameraMotion);
  bindTouchControls({host:stage,canvas:renderer.domElement,controls,camera,THREE,onMove:stopCameraMotion,afterMove:cameraReadout});
  iluminarMaquete(THREE, scene, renderer, { studio:true });
  const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();applyViewOffset();};const layout=new ResizeObserver(resize);layout.observe(stage);for(const el of [$('#guided-tour'),$('.camera-panel')])if(el)layout.observe(el);resize();view('iso');
  let down;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});renderer.domElement.addEventListener('pointerup',e=>{if(e.button===0&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)pointerClick(e);down=null;});
  const loader=new GLTFLoader();let gltf;if(bootstrap?.glbBase64){const b=Uint8Array.from(atob(bootstrap.glbBase64),c=>c.charCodeAt(0));gltf=await loader.parseAsync(b.buffer,'');}else gltf=await loader.loadAsync('./'+modelUrl);
  model=gltf.scene;gltfRef=gltf;$('#guide-start').disabled=false;scene.add(model);model.updateMatrixWorld(true);
  explodeModel=prepareExplosion(THREE,gltf,['arduino','protoboard','fonte','cabos','servo','ponteiro','pe_15_15','pe_15_385','pe_585_15','pe_585_385']);
  $('#explode-parts').disabled=false;
  for(const id of manifest.groups??catalog.items.map(x=>x.id)){const g=model.getObjectByName(id);if(g)groups.set(id,g);}
  try{extras=buildVariantExtras(THREE,model,manifest);model.add(extras.ledsGroup,extras.powerGroup);model.updateMatrixWorld(true);}catch(error){console.warn('Montagens sem motor:',error);extras=null;}
  model.traverse(o=>{if(o.isMesh){
    // MDF is a matte cut sheet; retain its authored color and all printed textures.
    for(const material of Array.isArray(o.material)?o.material:[o.material])if(material.name==='mdf'&&material.isMeshStandardMaterial)material.roughness=Math.max(material.roughness,.88);
    meshCount++;originalMaterials.set(o,o.material);o.userData.shell=shellPattern.test(o.name)&&isDescendantOf(o,groups.get('totem'));if(/base_MDF|tampa_tecnica|cobertura_tecnica/i.test(o.name))o.userData.shell=true;
  }});
  syncDataStatus();
  renderLayers();setVariant(variant,false);updateSimulation(0);$('#guide-start').disabled=false;
  for(const b of document.querySelectorAll('[data-variant]'))b.disabled=false;if($('#colagem'))$('#colagem').disabled=false;
  // Abra com o mesmo acabamento do Portal, mantendo o acesso à estrutura.
  if($('#colagem')&&new URLSearchParams(location.search).get('colagem')!=='0')toggleCollage();
}
function renderVariant(){
  const v=VARIANTS[variant];
  document.querySelectorAll('[data-variant]').forEach(b=>{
    b.setAttribute('aria-pressed',String(b.dataset.variant===variant));
    if(b.dataset.variant==='servoAutonomo')b.textContent=t(...VARIANTS.servoAutonomo.label);
  });
  $('#montagem-nota').textContent=t(...v.note);
  const list=$('#variant-parts');list.replaceChildren();
  for(const[pt,en,qty]of v.parts){const row=document.createElement('li');const name=document.createElement('span');name.textContent=t(pt,en);const q=document.createElement('b');q.textContent=typeof qty==='number'?`${qty} ×`:t(qty,qty.replace('pacote','pack'));row.append(q,name);list.append(row);}
  const link=$('#variant-folder');link.href=v.folder;link.textContent=t('Código, guia e ligações desta montagem','Code, guide and wiring for this build');
  const servoButton=document.querySelector('[data-circuit="servo"]');if(servoButton)servoButton.hidden=v.output!=='servo';
}
function setVariant(name,resetSim=true){
  if(!VARIANTS[name])return;variant=name;
  variantHiddenNames.clear();const kept=new Set(filterNets(manifest.wiring?.nets??[],variant).map(n=>n.id));
  for(const net of manifest.wiring?.nets??[])if(!kept.has(net.id))for(const n of net.objectNames??[net.id])variantHiddenNames.add(n);
  if(isolated&&VARIANTS[name].hideGroups.includes(isolated))returnAssembly();
  if(wiringFilter==='servo'&&VARIANTS[name].output!=='servo')wiringFilter='all';
  if(resetSim)reset();
  renderVariant();renderWiring();renderTree();if(model)applyVisibility();
  const url=new URL(location.href);if(name==='servo')url.searchParams.delete('montagem');else url.searchParams.set('montagem',name);history.replaceState(history.state,'',url);
}
async function toggleCollage(){
  const button=$('#colagem');
  if(!collage){
    if(exploded)setExploded(false,false);
    if(collageLoading)return;button.disabled=true;button.setAttribute('aria-busy','true');$('#load-status').textContent=t('Aplicando as colagens impressas…','Applying the printed decals…');
    collageLoading=loadCollage({THREE,gltf:gltfRef,model,renderer,partsUrl:new URL('../colagens-personalizadas/pecas.json',location.href).href});
    try{collage=await collageLoading;for(const node of collage.covered)node.traverse(o=>{if(o.isMesh)collageCovered.add(o);});}
    catch(error){collageLoading=null;button.disabled=false;button.removeAttribute('aria-busy');$('#load-status').textContent=t('As colagens não abriram: ','The decals did not load: ')+error.message;return;}
    button.disabled=false;button.removeAttribute('aria-busy');
  }
  collageOn=!collageOn;button.setAttribute('aria-pressed',String(collageOn));
  $('#load-status').textContent=collageOn?t(`Colagem impressa aplicada · ${collage.applied} de ${collage.expected} faces`,`Printed decals applied · ${collage.applied} of ${collage.expected} faces`):t('Montagem sem colagem','Build without decals');
  applyVisibility();
}
document.querySelectorAll('[data-variant]').forEach(b=>b.addEventListener('click',()=>setVariant(b.dataset.variant)));
$('#colagem')?.addEventListener('click',toggleCollage);
function syncDataStatus(){
  if(loadError){
    $('#load-status').textContent=t('Falha ao iniciar 3D: ','Could not start 3D: ')+loadError;
    $('#diagnostic').textContent=t(`Arquivo esperado ${modelUrl} · erro: ${loadError} · Catálogo ${catalog.items.length} itens`,`Expected file ${modelUrl} · error: ${loadError} · catalog: ${catalog.items.length} items`);
  }else if(model){
    $('#load-status').textContent=t(`Modelo carregado · ${meshCount} peças 3D · ${groups.size} grupos`,`Model loaded · ${meshCount} 3D components · ${groups.size} groups`);
    const file=bootstrap?t('GLB incorporado offline','embedded offline GLB'):new URL(modelUrl,location.href).href;
    $('#diagnostic').textContent=t(`Arquivo: ${file} · carregado · ${meshCount} meshes · ${groups.size} grupos · 1 BU = 1 m · dados em mm`,`File: ${file} · loaded · ${meshCount} meshes · ${groups.size} groups · 1 BU = 1 m · dimensions in mm`);
  }
}
function syncPresentation(){
  const on=document.body.classList.contains('presenting');
  $('#presentation').textContent=on?t('Voltar à inspeção','Back to inspection'):t('Modo apresentação');
  $('#presentation').setAttribute('aria-pressed',String(on));
}
function renderLanguage(){
  const panels=['#part-inspector','#details'].filter(selector=>$(selector));
  const expanded=panels.map(selector=>[...$(selector).querySelectorAll('details')].map(details=>details.open));
  if(catalog.items.length){renderTree();renderBudget();}
  renderVariant();
  if(manifest.wiring)renderWiring();
  if(detailedItem)renderDetails(false,detailedItem);
  for(const [index,selector] of panels.entries()){
    $(selector).querySelectorAll('details').forEach((details,i)=>{
      if(i<expanded[index].length)details.open=expanded[index][i];
    });
  }
  localizeLayers();syncPresentation();syncSimulationControls();syncFullscreen();syncAssemblyLabel();syncExplosionLabel();syncDataStatus();
  cameraReadout();renderGuideText();renderSimulation();
}

setCameraPreset(null);
$('#explode-parts').onclick=()=>setExploded(!exploded);
cameraButtons.forEach(b=>b.onclick=()=>moveToView(b.dataset.view));$('#view-all').onclick=()=>{if(atlasReturnState)returnAssembly();else{isolated=null;applyVisibility();}view('iso');};$('#zoom-in').onclick=()=>zoom(.8);$('#zoom-out').onclick=()=>zoom(1.25);$('#azimuth').oninput=sphericalFromInputs;$('#elevation').oninput=sphericalFromInputs;$('#clip-on').onchange=updateClip;$('#clip').oninput=updateClip;
$('#presentation').onclick=()=>{document.body.classList.toggle('presenting');syncPresentation();view('iso');};$('#ghost').onchange=()=>{ghost=$('#ghost').checked;applyVisibility();};$('#filter').oninput=renderTree;$('#restore').onclick=restoreAll;$('#open-build').onclick=()=>{opened=!opened;applyVisibility();};$('#demo').onclick=demo;$('#reset').onclick=reset;$('#play').onclick=()=>{playing=!playing;if(complete){complete=false;stopAt=null;}syncSimulationControls();};$('#auto').onclick=()=>{auto=!auto;queue=[];stopAt=null;complete=false;if(auto)playing=true;autoAt=clock;syncSimulationControls();};document.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>begin(Number(b.dataset.move)));
bindLanguage(renderLanguage);
stage.addEventListener('keydown',event=>{if(['+','=','-'].includes(event.key)){zoom(event.key==='-'?1.15:.87);event.preventDefault();return;}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){$('#azimuth').value=Number($('#azimuth').value)+(event.key==='ArrowLeft'?-10:event.key==='ArrowRight'?10:0);$('#elevation').value=Number($('#elevation').value)+(event.key==='ArrowUp'?5:event.key==='ArrowDown'?-5:0);sphericalFromInputs();event.preventDefault();}});
try{await loadData();await initScene();const entry=new URLSearchParams(location.search),part=entry.get('part'),circuit=entry.get('circuit');if(part&&getItem(part))select(part);else if(['all','A','B','C','servo','power'].includes(circuit))inspectWiring(circuit);}catch(error){loadError=error.message;$('#fallback').hidden=false;syncDataStatus();console.error(error);}
function frame(time){const dt=lastFrame?Math.min((time-lastFrame)/1000,.05):0;lastFrame=time;if(!document.hidden){updateSimulation(dt);if(renderer&&scene){animateCameraAt(time);controls.update();renderer.render(scene,camera);}}requestAnimationFrame(frame);}requestAnimationFrame(frame);
