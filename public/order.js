function makeOrderMessage(lines,buyer,formatMoney){
  const priced=lines.filter(line=>line.v.price!==null);
  const subtotal=priced.reduce((sum,line)=>sum+line.qty*line.v.price,0);
  const rows=lines.map(({p,v,qty})=>{
    const amount=v.price===null?'por cotizar':formatMoney(v.price*qty)+' ('+formatMoney(v.price)+' c/u)';
    return qty+' × '+p.name+' ('+v.name+') — '+amount;
  });
  const amounts=[priced.length?'Subtotal de productos con precio: '+formatMoney(subtotal):'Precio de los productos: por confirmar'];
  if(priced.length!==lines.length)amounts.push('Incluye presentaciones por cotizar.');
  amounts.push('Envío: por confirmar.');
  const delivery=['Nombre: '+buyer.name,'Ciudad: '+buyer.city,'Dirección: '+buyer.address];
  if(buyer.note)delivery.push('Indicaciones: '+buyer.note);
  return ['Hola, Atlas Market. Quisiera hacer este pedido:',...rows,'',...amounts,'',...delivery,'','Quedo atento para confirmar disponibilidad, pago y entrega.'].join('\n');
}
