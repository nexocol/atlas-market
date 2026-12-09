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
    {id:'platinum',name:'Platinum Creatine',brand:'MuscleTech',collection:'creatinas',image:'/media/platinum.webp',back:'/media/platinum-info.webp',details:'La fórmula contiene un solo ingrediente: creatina monohidratada micronizada. Esta presentación rinde 90 servicios.',preparation:'Mezcla con agua o con tu bebida preferida siguiendo las indicaciones del envase.',description:'Creatina monohidratada micronizada de un solo ingrediente. Su fórmula sin sabor se mezcla con agua o con tu bebida de preferencia.',variants:[{id:'90',name:'90 servicios · Sin sabor',price:150000}]},
    {id:'on-powder',name:'Micronized Creatine Powder',brand:'Optimum Nutrition',collection:'creatinas',image:'/media/on300.webp',back:'/media/on300-info.webp',details:'El formato de 300 g rinde 60 servicios y el de 600 g rinde 120. Puedes ampliar la etiqueta correspondiente a la presentación que elijas.',preparation:'El polvo sin sabor puede mezclarse en agua o en un batido. Sigue las indicaciones de la etiqueta de tu presentación.',description:'Creatina monohidratada micronizada, sin sabor. Elige entre dos tamaños de la misma fórmula.',variants:[{id:'300',name:'300 g · Sin sabor',price:120000,image:'/media/on300.webp',back:'/media/on300-info.webp'},{id:'600',name:'600 g · Sin sabor',price:178000,image:'/media/on600.webp',back:'/media/on600-info.webp'}]},
    {id:'iso100',name:'ISO100 Hydrolyzed',brand:'Dymatize',collection:'proteinas',image:'/media/iso.webp',back:'/media/iso-info.webp',details:'Fórmula de proteína de suero aislada e hidrolizada. La presentación de 620 g corresponde al formato de 1.3 lb.',preparation:'Mezcla una medida según las indicaciones del envase con agua o tu bebida preferida.',description:'Proteína de suero aislada e hidrolizada. Envase de 620 g, sabor Cookies & Cream.',variants:[{id:'cookies',name:'1.3 lb · Cookies & Cream',price:null}]}
  ]
};
