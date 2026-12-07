const languageKey='bussola-atlas-language';
let language='pt-BR';

const staticTranslations=new Map([
  ['Maquete 3D · Bússola de Fluxo Urbano','3D scale model · Urban Flow Compass'],
  ['GRUPO 12 · PROTÓTIPO FUNCIONAL','GROUP 12 · FUNCTIONAL PROTOTYPE'],
  ['Bússola de Fluxo Urbano','Urban Flow Compass'],
  ['Modelo 3D da maquete física · Base de 600 × 400 mm','3D model of the physical prototype · 600 × 400 mm base'],
  ['Montagem, peças, materiais e funcionamento','Assembly, components, materials and operation'],
  ['Montagem MDF','MDF assembly'],
  ['Ver colagens','View decals'],
  ['Colagens','Decals'],
  ['Atlas 3D','3D atlas'],
  ['Montagem','Build'],
  ['Com servo','With servo'],
  ['Um sensor','One sensor'],
  ['A · LEDs no USB','A · LEDs on USB'],
  ['B · LEDs no power bank','B · LEDs on power bank'],
  ['Colagem impressa','Printed decals'],
  ['Peças desta montagem','Parts in this build'],
  ['Código, guia e ligações desta montagem','Code, guide and wiring for this build'],
  ['Partes do atlas','Atlas sections'],
  ['Grupo 12 · protótipo funcional','Group 12 · functional prototype'],
  ['Entenda a montagem física','Explore the physical assembly'],
  ['MDF 3 mm · maquete didática','3 mm MDF · teaching scale model'],
  ['Órbita, elevação e corte','Orbit, elevation and section'],
  ['Grupo 12 · Projetos I · 2026.2','Group 12 · Projetos I · 2026.2'],
  ['Anatomia 3D','3D anatomy'],
  ['Pranchas do atlas','Atlas sheets'],
  ['Ficha da maquete','Scale model data'],
  ['Chapa','Sheet'],
  ['Rotas','Routes'],
  ['Escopo','Scope'],
  ['Maquete didática','Teaching scale model'],
  ['GRUPO 12 · PROJETOS I · 2026.2','GROUP 12 · PROJETOS I · 2026.2'],
  ['Modelo didático da montagem. A simulação não substitui os ensaios físicos dos sensores e do mecanismo.','Teaching model of the assembly. The simulation does not replace physical tests of the sensors and the mechanism.'],
  ['Modo apresentação','Presentation mode'],
  ['ENTENDA A MONTAGEM FÍSICA','EXPLORE THE PHYSICAL ASSEMBLY'],
  ['Como a maquete funciona','How the scale model works'],
  ['Explorar a montagem','Explore the assembly'],
  ['Etapas da apresentação','Presentation steps'],
  ['Proposta','Concept'],
  ['Maquete','Scale model'],
  ['Passagens','Passages'],
  ['Por dentro','Inside the model'],
  ['Explorar peça','Explore a component'],
  ['1 · Proposta','1 · Concept'],
  ['2 · Maquete','2 · Scale model'],
  ['3 · Passagens','3 · Passages'],
  ['4 · Por dentro','4 · Inside the model'],
  ['5 · Explorar peça','5 · Explore a component'],
  ['← Anterior','← Previous'],
  ['Próxima →','Next →'],
  ['Encerrar guia e ver montagem','End tour and view assembly'],
  ['Modelo 3D interativo da bancada','Interactive 3D model of the test bench'],
  ['Carregando modelo 3D local…','Loading the local 3D model…'],
  ['WebGL não está disponível ou o modelo não pôde ser carregado. Os dados das peças continuam acessíveis. Use navegador com WebGL ou consulte os arquivos locais.','WebGL is unavailable or the model failed to load. Component information remains available. Use a browser with WebGL support or open the local files.'],
  ['Câmera aguardando modelo','Camera waiting for the model'],
  ['Isométrico','Isometric'],
  ['Frente','Front'],
  ['Trás','Back'],
  ['Esquerda','Left'],
  ['Direita','Right'],
  ['Cima','Top'],
  ['Baixo','Bottom'],
  ['Aproximar câmera','Zoom in'],
  ['Afastar câmera','Zoom out'],
  ['Visão geral','Overview'],
  ['Órbita 360°','360° orbit'],
  ['Elevação','Elevation'],
  ['Corte vertical','Vertical section'],
  ['Ativar corte','Enable section'],
  ['Arraste com botão esquerdo ou meio: orbitar · botão direito/Shift: deslocar · roda/pinça: zoom · toque: selecionar · setas: órbita · +/−: zoom. Em cima/baixo, use giro para inspecionar a fiação.','Drag with the left or middle button to orbit · right button/Shift to pan · wheel/pinch to zoom · tap to select · arrow keys to orbit · +/− to zoom. Orbit in the top or bottom view to inspect the wiring.'],
  ['Acompanhe as ligações','Trace the wiring'],
  ['Abra os chicotes por circuito e siga cada ponta. A vista inferior mostra o percurso sob a base; use as câmeras acima para examinar os conectores.','Filter the harnesses by circuit and follow each wire. The bottom view shows the routing under the base. Use the camera controls above to inspect the connectors.'],
  ['Todos os fios','All wires'],
  ['Rota A','Route A'],
  ['Rota B','Route B'],
  ['Rota C','Route C'],
  ['Alimentação','Power'],
  ['Voltar à montagem','Back to assembly'],
  ['Conferir uma ligação','Inspect a connection'],
  ['Aguardando catálogo','Waiting for the catalog'],
  ['Origem e destino de cada fio','Wire sources and destinations'],
  ['Tabela de ligações e perfis do código','Wiring table and code profiles'],
  ['Movimentação dos alvos da maquete','Moving the scale-model targets'],
  ['Pausar','Pause'],
  ['Zerar','Reset'],
  ['Iniciar auto','Start auto'],
  ['Mover alvo A','Move target A'],
  ['Mover alvo B','Move target B'],
  ['Mover alvo C','Move target C'],
  ['Manter alvo presente','Hold target in place'],
  ['Modo maquete — o ponteiro vai para a rota de cada passagem','Bench mode — the pointer moves to the route of every passage'],
  ['Passagens A 0 · B 0 · C 0 · ponteiro: neutro','Passages A 0 · B 0 · C 0 · pointer: neutral'],
  ['Tempo: 0,0 s · modo maquete · servo 15°','Time: 0.0 s · bench mode · servo 15°'],
  ['Entrada 9 cm, saída 12 cm; alvo ideal a 8 cm e fundo a 14 cm. Os alvos retornam elevados 80 mm, sem registrar a volta. Esta é uma demonstração lógica com distâncias ideais: não simula acústica, ecos, alimentação, torque ou segurança.','Detection starts at 9 cm and clears at 12 cm. The ideal target and background distances are 8 cm and 14 cm. Targets are lifted 80 mm on the way back so the return is not counted. This demonstration uses ideal distances and does not simulate acoustics, echoes, power, torque or safety.'],
  ['Montagem e camadas','Assembly and layers'],
  ['Abrir construção','Open assembly'],
  ['Reintegrar tudo','Restore all parts'],
  ['Transparência de inspeção','Inspection transparency'],
  ['Peças selecionáveis','Selectable components'],
  ['Filtrar peças','Filter components'],
  ['Buscar peça','Find a component'],
  ['Árvore de peças','Component tree'],
  ['Selecione uma peça','Select a component'],
  ['Clique na cena ou na árvore para examinar função, dimensões, material e montagem.','Click in the scene or the component tree to review the function, dimensions, materials and assembly.'],
  ['Orçamento adicional','Additional costs'],
  ['Carregando catálogo local…','Loading the local catalog…'],
  ['Custos compartilhados aparecem uma única vez. Estimativas de referência, sem compra automática; confira frete e materiais excluídos.','Shared costs are counted once. These are estimates only. Check shipping and any excluded materials.'],
  ['Como demonstrar o fluxo','How to demonstrate flow'],
  ['O objeto amarelo é um alvo plano rígido de MDF, 100×60×3 mm, com pega — parece um cartão, mas não é eletrônico. Ele representa uma passagem. Na maquete física, uma pessoa do grupo segura a pega e desloca esse alvo manualmente pela via; a animação reproduz essa operação. Na proposta, ele cruza a região de leitura representada na altura de 60 mm, a 80 mm da face do sensor. Cada passagem livre → ocupado conta uma vez; parado não acumula pessoas fictícias.','The yellow object is a rigid 100 × 60 × 3 mm MDF target with a handle. It looks like a card and has no electronics. It represents one passage. A group member uses the handle to move the target along the route by hand, as shown in the animation. In the proposed model, the target passes through the sensing region at a height of 60 mm, 80 mm from the sensor face. Each change from clear to occupied counts once. A stationary target does not add counts.'],
  ['O centro do alvo percorre Y = 70 a 275 mm, com a borda inferior a 30 mm acima da base. Retire o alvo para voltar: na animação ele sobe 80 mm antes de retornar. Na bancada, a movimentação é manual; não há motor de transporte.','The target center moves from Y = 70 to 275 mm, with its lower edge 30 mm above the base. Lift the target for the return. In the animation it rises 80 mm before moving back. On the bench, the target moves by hand without a transport motor.'],
  ['O anteparo a 140 mm fornece uma referência de caminho livre. Ele não garante isolamento acústico. Sensores são disparados em sequência e a interferência ainda precisa ser medida na bancada.','The backstop at 140 mm provides a clear-route reference. It does not guarantee acoustic isolation. The sensors are triggered in sequence, and interference still needs to be measured on the bench.'],
  ['Conexões elétricas','Electrical connections'],
  ['Servo: sinal D9','Servo: signal D9'],
  ['HC: 5 V e GND da UNO via protoboard. Servo: fonte regulada externa de 5 V, com GND comum à UNO. Não unir o positivo da fonte externa ao 5 V da UNO. A UNO recebe USB.','HC-SR04: 5 V and GND from the UNO through the breadboard. Servo: external regulated 5 V supply with a shared ground to the UNO. Do not connect the external supply positive terminal to the UNO 5 V pin. The UNO is powered over USB.'],
  ['Selecione Chicotes e conexões e use Baixo ou Abrir construção para acompanhar o percurso.','Select Wire harnesses and connections, then choose Bottom or Open assembly to follow the routing.'],
  ['Montagem completa em Blender','Complete Blender assembly'],
  ['Maquete offline','Offline scale model'],
  ['Diagnóstico','Diagnostics'],
  ['GLB em metros: 1 unidade = 1 m. Dimensões da UI em mm. O modelo é proposta de montagem, não arquivo de corte nem teste físico aprovado.','The GLB uses meters: one unit equals 1 m. The interface shows dimensions in mm. The model is an assembly proposal. It does not provide cutting files or certify physical testing.'],
]);

export const getLanguage=()=>language;
export const isEnglish=()=>language==='en';
export const t=(pt,en=staticTranslations.get(pt))=>isEnglish()?(en??pt):pt;

export function bindLanguage(onChange){
  const gate=document.querySelector('#language-toggle');
  const staticNodes=[];
  const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode;
    const original=node.nodeValue;
    const label=original.trim();
    if(staticTranslations.has(label))staticNodes.push([node,original,label]);
  }
  const attributes=[];
  for(const node of document.querySelectorAll('[aria-label],[placeholder],[title]')){
    for(const name of ['aria-label','placeholder','title']){
      const label=node.getAttribute(name);
      if(staticTranslations.has(label))attributes.push([node,name,label]);
    }
  }

  function apply(value){
    language=value;
    document.documentElement.lang=language;
    for(const [node,original,label] of staticNodes){
      if(node.isConnected)node.nodeValue=original.replace(label,t(label));
    }
    for(const [node,name,label] of attributes)node.setAttribute(name,t(label));
    if(gate){
      const label=gate.querySelector('[data-language-label]')??gate;
      const text=[...label.childNodes].find(node=>node.nodeType===Node.TEXT_NODE&&node.nodeValue.trim());
      if(text)text.nodeValue=t('EN','PT-BR');
      else label.append(t('EN','PT-BR'));
      gate.setAttribute('aria-label',t('Mudar idioma para inglês','Switch language to Portuguese (Brazil)'));
      gate.setAttribute('title',gate.getAttribute('aria-label'));
      gate.lang=language;
    }
    onChange();
    document.dispatchEvent(new Event('atlas-language-change'));
  }

  let saved;
  try{saved=localStorage.getItem(languageKey);}catch{}
  gate?.addEventListener('click',()=>{
    const next=isEnglish()?'pt-BR':'en';
    try{localStorage.setItem(languageKey,next);}catch{}
    apply(next);
  });
  apply(saved==='en'?'en':'pt-BR');
  if(gate)gate.disabled=false;
}

export const englishGuideSteps=[
  {title:'The assembly the group plans to build',copy:'The physical prototype uses a 60 × 40 cm base, three sensing stations, hand-operated targets, an Arduino and a vertical compass with a pointer. The 3D model shows how these parts fit together. The Compass compares passages on three routes over a 10-second window. It indicates the route with the most events when there is a winner. With no events, or a tie without an eligible previous winner, it stays neutral. This indicator does not guarantee safety or identify people.'},
  {title:'A 600 × 400 mm test bench',copy:'This scene shows the proposed bench at its intended physical size. Dimensions are in millimeters and the assembly model is 1:1. It does not reproduce a city at scale. The sensors, targets and compass demonstrate the mechanism on a tabletop.'},
  {title:'One passage per target cycle',copy:'The example starts now. A receives one passage, B receives three and C receives two. Each flat target represents one passage per cycle, without identifying a person. With every passage the pointer moves to that route; the last one is B, so it ends on B (90°). Wait for the pause at 12 seconds to verify the result. On the physical bench, move the target by its handle. The lower edge is 30 mm above the base, the center travels from Y = 70 to 275 mm, and the target rises 80 mm for the return. The animation represents this manual operation without a motor driving the targets.'},
  {title:'From sensor readings to pointer movement',copy:'The assembly is opened so you can see the cables, the UNO and the servo behind the dial. The sensors send readings to the UNO. With every counted passage, the servo moves the pointer to that route. At real scale, the decision uses the 10 s window. Orbit or use the bottom view to follow the wiring. Echoes, interference and electrical behavior still require physical testing.'},
  {title:'Inspect the route A sensor',copy:'The route A sensor is isolated and framed. Orbit and zoom to inspect it. The description next to the model gives its function, material and reference dimensions. Select “Back to assembly” to restore the complete model. You can also select other components in the scene or in the component tree.'},
];

export const englishDimensionLabels={
  pcbXYZ:'Board: X × Y × Z',pcbCenterXYZ:'Board center (X, Y, Z)',bodyCenterXYZ:'Body center (X, Y, Z)',
  outerPlanXY:'External dimensions (X × Y)',internalWidth:'Internal width',width:'Width',depth:'Depth',height:'Height',
  thickness:'Thickness',reinforcements:'Reinforcements',dialDiameter:'Dial diameter',dialCenterZ:'Dial center on Z',
  overallHeight:'Overall height',moduleApprox:'Approximate module size',facePosition:'Face position (X, Y, Z)',
  moduleDimensionsStatus:'Measurement status',panel:'Panel',handle:'Handle',centerZ:'Center on Z',
  presentDistance:'Distance with target in place',travelY:'Travel along Y',returnLift:'Return lift',
  freeDistance:'Clear distance',boardApprox:'Approximate board size',tray:'Tray',position:'Position (X, Y, Z)',
  status:'Status',sensorCableTotalLength:'Total sensor cable length',sensorRunsAllowance:'Allowance per harness',
  remainingAllowance:'Remaining allowance',kitJumpersLength:'Kit jumper length',dimensions:'Dimensions',
  connector:'Connector',usefulRadius:'Usable radius',maxWidth:'Maximum width',targetMassGramsLessThan:'Target mass below',
  initialAxialClearance:'Initial axial clearance',tailLength:'Tail length',XYZ:'X × Y × Z',planXY:'X × Y envelope',
  panelXYZ:'Panel: X × Y × Z',handleXYZ:'Handle: X × Y × Z',panelCenterZ:'Panel center on Z',
  handleCenterZ:'Handle center on Z',panelZ:'Panel limits on Z',handleZ:'Handle limits on Z',bodyXYZ:'Body: X × Y × Z',
  referenceUnoriented:'Reference without orientation',axisConvention:'Axis convention',positionXY:'X, Y position',
  supportXYZ:'Support: X × Y × Z',footXYZ:'Foot: X × Y × Z',sensingCenterHeight:'Sensing center height',note:'Note',
  feetDiameter:'Foot diameter',feetHeight:'Foot height',undersideDepth:'Underside depth',
  lidThickness:'Lid thickness',wallHeight:'Wall height',wallThickness:'Wall thickness',
};

export function englishReason(reason){
  if(reason==='Aguardando primeiro fechamento')return 'Waiting for the first window to close';
  if(reason==='Neutro: sem passagens na janela')return 'Neutral: no passages in the window';
  if(reason==='Neutro: empate sem anterior elegível')return 'Neutral: tie without an eligible previous winner';
  const held=reason.match(/^Via ([ABC]) mantida:/);
  if(held)return `Route ${held[1]} retained: tied and previously selected`;
  const winner=reason.match(/^Maior fluxo na última janela: via ([ABC])$/);
  return winner?`Most passages in the last window: route ${winner[1]}`:reason;
}
