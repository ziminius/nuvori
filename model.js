(function(root){
  'use strict';
  const policy=typeof module!=='undefined'&&module.exports?require('./store-config.js'):root.NUVORI_STORE;
  const MINIMUM_ORDER=policy.minimumOrder;
  function normalizeCart(cart,products){
    if(!Array.isArray(cart)) return [];
    const valid=[];
    for(const row of cart){
      if(!row || typeof row!=='object') continue;
      const product=products.find(p=>p.id===row.id);
      if(!product) continue;
      const legacyIndex=(product.legacyOptions||[]).indexOf(row.option);
      const aliases=product.optionAliases||{};
      const alias=Object.prototype.hasOwnProperty.call(aliases,row.option)?aliases[row.option]:undefined;
      const option=product.options.includes(row.option)?row.option:alias||product.options[legacyIndex];
      if(!option) continue;
      const qty=Math.min(20,Math.max(1,Math.floor(Number(row.qty)||1)));
      const key=product.id+'|'+option;
      const duplicate=valid.find(x=>x.key===key);
      if(duplicate){duplicate.qty=Math.min(20,duplicate.qty+qty);continue;}
      valid.push({key,id:product.id,option,qty,selected:row.selected!==false});
    }
    return valid;
  }
  function totals(cart,products,coupon=''){
    const rows=cart.filter(r=>r.selected!==false).map(r=>({...r,product:products.find(p=>p.id===r.id)})).filter(r=>r.product);
    const subtotal=rows.reduce((sum,r)=>sum+r.product.price*r.qty,0);
    const discount=coupon==='HELLO10'&&subtotal>=policy.couponMinimum?Math.min(policy.couponCap,Math.floor(subtotal*policy.couponRate)):0;
    const minimumRemaining=Math.max(0,MINIMUM_ORDER-subtotal);
    return {rows,quantity:rows.reduce((sum,r)=>sum+r.qty,0),subtotal,discount,shipping:0,total:subtotal-discount,minimumRemaining,canCheckout:rows.length>0&&minimumRemaining===0};
  }
  const api={normalizeCart,totals,MINIMUM_ORDER};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.NuvoriModel=api;
})(typeof window!=='undefined'?window:globalThis);
