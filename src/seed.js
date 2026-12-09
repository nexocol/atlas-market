const seed = {
  collections: [
    {id:'creatinas',name:'Creatinas',status:'active'},
    {id:'proteinas',name:'Proteínas',status:'active'},
    {id:'hidratacion',name:'Hidratación deportiva',status:'soon'},
    {id:'vitaminas',name:'Vitaminas',status:'soon'},
    {id:'accesorios',name:'Accesorios',status:'soon'}
  ],
  products: [
    {id:'nitro-tech',name:'Nitro-Tech',brand:'MuscleTech',collection:'proteinas',image:'/media/nitro.webp',back:'',details:'Combina proteína de suero y creatina monohidratada en una sola presentación. La presentación de 1.5 lb contiene 680 g.',preparation:'Mezcla la porción indicada en tu envase con agua o leche, utilizando un shaker. Consulta la etiqueta del sabor que elijas.',description:'Proteína de suero con creatina monohidratada. Su presentación de 1.5 lb está disponible en dos sabores.',variants:[{id:'chocolate',name:'1.5 lb · Chocolate',price:null},{id:'vainilla',name:'1.5 lb · Vainilla',price:null}]},
    {id:'platinum',name:'Platinum Creatine',brand:'MuscleTech',collection:'creatinas',image:'/media/platinum.webp',back:'/media/platinum-info.webp',details:'La fórmula contiene un solo ingrediente: creatina monohidratada micronizada. Esta presentación contiene 450 g y rinde 90 porciones.',preparation:'Mezcla con agua o con tu bebida preferida siguiendo las indicaciones del envase.',description:'Creatina monohidratada micronizada de un solo ingrediente. Su fórmula sin sabor se mezcla con agua o con tu bebida de preferencia.',variants:[{id:'90',name:'90 servicios · Sin sabor',price:150000}]},
    {id:'on-powder',name:'Micronized Creatine Powder',brand:'Optimum Nutrition',collection:'creatinas',image:'/media/on300.webp',back:'/media/on300-info.webp',details:'El formato de 300 g rinde 60 porciones y el de 600 g rinde 120. Puedes ampliar la etiqueta correspondiente a la presentación que elijas.',preparation:'El polvo sin sabor puede mezclarse en agua o en un batido. Sigue las indicaciones de la etiqueta de tu presentación.',description:'Creatina monohidratada micronizada, sin sabor. Elige entre dos tamaños de la misma fórmula.',variants:[{id:'300',name:'300 g · Sin sabor',price:120000,image:'/media/on300.webp',back:'/media/on300-info.webp'},{id:'600',name:'600 g · Sin sabor',price:178000,image:'/media/on600.webp',back:'/media/on600-info.webp'}]},
    {id:'iso100',name:'ISO100 Hydrolyzed',brand:'Dymatize',collection:'proteinas',image:'/media/iso.webp',back:'/media/iso-info.webp',details:'Fórmula de proteína de suero aislada e hidrolizada. Esta presentación contiene 620 g.',preparation:'Mezcla una medida según las indicaciones del envase con agua o tu bebida preferida.',description:'Proteína de suero aislada e hidrolizada. Envase de 620 g, sabor Cookies & Cream.',variants:[{id:'cookies',name:'1.3 lb · Cookies & Cream',price:null}]}
  ]
};

const gallerySeries = {
  'nitro-tech': ['nitro', 'Vainilla', ['Estudio carmesí','Mesa de roble','Después de entrenar','Piedra y luz','Luz de mañana']],
  'platinum': ['platinum', '450 g', ['Estudio en plata','En el comedor','En el gimnasio','Estudio índigo','Mesa de terrazo']],
  'on-powder': ['on', '', ['Estudio verde','Mesa de madera','Después de entrenar','Estudio en acero','En la cocina']],
  'iso100': ['iso', 'Cookies & Cream', ['Estudio marfil','En el comedor','Junto a la pista','Estudio azul','Luz de mañana']]
};
function campaignGallery(productId) {
  const series=gallerySeries[productId];
  if(!series)return [];
  const [prefix,description,stages]=series;
  return stages.map((stage,index)=>{
    const size=description||(index%2?'600 g':'300 g');
    const base='/gallery/'+prefix+'-'+(index+1);
    return {src:base+'.webp',thumb:base+'-sm.webp',label:stage+' · '+size};
  });
}

// Apply label data to the original presentations, including catalogs saved before these fields existed.
const originalLabels={
  'platinum':{'90':['90 servicios','450 g',450,90]},
  'nitro-tech':{'chocolate':['1.5 lb','680 g',680,null],'vainilla':['1.5 lb','680 g',680,null]},
  'on-powder':{'300':['300 g','300 g',300,60],'600':['600 g','600 g',600,120]},
  'iso100':{'cookies':['1.3 lb','620 g',620,20]}
};
function applyLabelFacts(productId,variant){
  const facts=originalLabels[productId]?.[variant.id];
  if(!facts)return;
  const [oldSize,size,grams,portions]=facts;
  const [label,...flavor]=variant.name.split(' · ');
  if(label!==oldSize&&label!==size)return;
  if(label===oldSize && variant.netWeightG===undefined)variant.name=[size,...flavor].join(' · ');
  if(variant.netWeightG===undefined)variant.netWeightG=grams;
  if(variant.servings===undefined)variant.servings=portions;
  if(variant.nutrition===undefined)variant.nutrition=labelNotes[productId]||'';

}

const labelNotes={
  'iso100':'Proteína por porción | 25 g\nTipo de proteína | Aislada e hidrolizada\nFuente | Suero de leche',
  'nitro-tech':'Proteína por porción | 30 g\nCreatina monohidratada por porción | 3 g\nFuente de proteína | Suero de leche',
  'platinum':'Creatina monohidratada por porción | 5 g\nTamaño de la porción | 5 g\nIngredientes | Creatina monohidratada micronizada',
  'on-powder':'Creatina monohidratada por porción | 5 g\nTamaño de la porción | 5 g\nIngredientes | Creatina monohidratada'
};

// Original catalog copy is also available to installations with saved catalogs.
const guideCopy={
  'nitro-tech':{
    benefits:'Proteína de suero y creatina en un solo batido.\nLa proteína ayuda a cubrir la ingesta diaria de quienes entrenan fuerza.',
    audience:'Para quienes prefieren combinar proteína y creatina en la misma porción.\nSi buscas una proteína de suero con sabor, puedes elegir entre chocolate y vainilla.'
  },
  platinum:{
    benefits:'Una fórmula de un solo ingrediente que puedes añadir a tu bebida habitual.\nEl polvo sin sabor permite mantener el sabor de tu mezcla.',
    audience:'Para quienes buscan creatina monohidratada sin sabor.\nUna opción si prefieres elegir tu proteína y tu creatina por separado.'
  },
  'on-powder':{
    benefits:'Creatina micronizada en polvo que puedes mezclar con agua o con un batido.\nLos dos tamaños mantienen la misma cantidad de creatina por porción.',
    audience:'Para quienes quieren añadir creatina a una bebida que ya toman.\nPuedes comparar el rendimiento de los dos envases antes de elegir.'
  },
  iso100:{
    benefits:'Aporta proteína de suero en un batido con sabor a Cookies & Cream.\nCombina proteína de suero aislada e hidrolizada.',
    audience:'Para quienes buscan complementar su alimentación con proteína de suero.\nSi prefieres un batido con sabor a galleta y crema, esta es la referencia del catálogo.'
  }
};
