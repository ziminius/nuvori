/* Integer USD cents. Curated US value-retail prices, independent of exchange rates. */
(function(root){
  const entries={
    'stack-tray':[999,1999], 'mellow-lamp':[1699,3399],
    'amber-glass':[699,1399], 'pocket-tote':[899,2399],
    'round-clock':[899,2199], 'soft-cushion':[799,1699],
    'day-tumbler':[999,2299], 'mini-shelf':[1999,3899],
    'fold-basket':[599,1099], 'drawer-divider':[499,799],
    'clear-shoe-box':[999,1699], 'under-shelf-basket':[699,1299],
    'sink-caddy':[399,699], 'silicone-spatula-set':[599,899],
    'food-container-set':[799,1499], 'bag-sealer':[599,999],
    'bathroom-shelf':[599,1099], 'soap-drain-tray':[249,499],
    'microfiber-towels':[599,999], 'travel-bottles':[499,699],
    'lint-roller':[299,599], 'gap-cleaning-brush':[199,399],
    'spray-mop':[1299,1899], 'dish-sponge-set':[299,499],
    'phone-stand':[499,899], 'cable-clips':[199,399],
    'desk-mat':[799,1399], 'usb-night-light':[499,799],
    'packing-cubes':[799,1299], 'zip-pouch-set':[399,699],
    'slipper-pair':[599,1099], 'plant-pot-set':[799,1399]
  };
  const prices=Object.freeze(Object.fromEntries(Object.entries(entries).map(([id,[sale,compare]])=>[id,Object.freeze({sale,compare})])));
  const policy={currency:'USD',locale:'en-US',prices,minimumOrder:1500,couponMinimum:3000,couponCap:300,couponRate:0.1};
  policy.money=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  if(typeof module!=='undefined'&&module.exports)module.exports=Object.freeze(policy);
  else root.NUVORI_STORE=Object.freeze(policy);
})(typeof window!=='undefined'?window:globalThis);
