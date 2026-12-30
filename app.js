/* Nuvori — dependency-free, four-screen shopping prototype. */
(() => {
  'use strict';
  const products=window.NUVORI_PRODUCTS, M=window.NuvoriModel, campaign=window.NUVORI_CAMPAIGN, S=window.NUVORI_STORE;
  // Shuffle once per page load; navigation and cart updates retain this order.
  const browsingProducts=[...products];
  for(let i=browsingProducts.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [browsingProducts[i],browsingProducts[j]]=[browsingProducts[j],browsingProducts[i]];
  }
  const $=s=>document.querySelector(s);
  const money=S.money;
  const shortMoney=n=>money(n).replace(/\.00$/,'');
  const couponTerms=()=>`Orders ${shortMoney(S.couponMinimum)}+ · save up to ${shortMoney(S.couponCap)}`;
  const itemCount=n=>`${n} ${n===1?'item':'items'}`;
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
  const storage=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Session remains usable when storage is unavailable. */}};
  const state={cart:M.normalizeCart(read('nuvori.cart',[]),products),favorites:new Set(read('nuvori.favorites',[]).filter(id=>products.some(p=>p.id===id))),coupon:read('nuvori.coupon','')==='HELLO10'?'HELLO10':'',couponOwned:read('nuvori.couponOwned',false),option:null,qty:1,gallery:0,productId:null,checkoutDraft:{payment:'card'},buyNow:null,order:null};
  let toastTimer;
  const sessionRead=(key,fallback)=>{try{return sessionStorage.getItem(key)||fallback;}catch{return fallback;}};
  const sessionWrite=(key,value)=>{try{sessionStorage.setItem(key,value);}catch{}};
  const campaignDeadline=Number(sessionRead('nuvori.promo.deadline',String(Date.now()+28*60*1000)));
  sessionWrite('nuvori.promo.deadline',String(campaignDeadline));
  const promo=p=>campaign.products[p.id];
  const clock=()=>`<span class="deal-clock" data-countdown aria-label="Time left for this deal">00:28:00</span>`;
  function updateClocks(){const left=Math.max(0,Math.floor((campaignDeadline-Date.now())/1000));const text=left?[Math.floor(left/3600),Math.floor(left%3600/60),left%60].map(n=>String(n).padStart(2,'0')).join(':'):'Offer ended';document.querySelectorAll('[data-countdown]').forEach(el=>el.textContent=text);}
  const icons={
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    bag:'<path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
    heart:'<path d="M20.3 5.6a5 5 0 0 0-7.1 0L12 6.8l-1.2-1.2a5 5 0 0 0-7.1 7.1L12 21l8.3-8.3a5 5 0 0 0 0-7.1Z"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    truck:'<path d="M3 5h11v12H3V5Zm11 5h4l3 4v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    gift:'<path d="M3 9h18v4H3zm2 4h14v8H5zm7-4v12"/><path d="M12 9C3 8 5 1 9 4l3 5Zm0 0c9-1 7-8 3-5l-3 5Z"/>',
    spark:'<path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2Z"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
    shield:'<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m8 12 3 3 5-6"/>',
    leaf:'<path d="M20 3C7 1 2 8 5 15s16 7 15-12Z"/><path d="M3 21 16 8"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    card:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h4"/>',
    pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  const icon=(name,cls='')=>`<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.spark}</svg>`;
  const image=(p,cls='',src=p.image,alt=p.alt)=>`<img class="${cls}" src="${escape(src)}" alt="${escape(alt)}" loading="lazy" decoding="async" data-product-image="${p.id}" data-image-role="${src===p.image?'primary':'gallery'}">`;
  const off=p=>Math.round((1-p.price/p.original)*100);
  const homeLink=category=>'#/?category='+encodeURIComponent(category);
  const productLink=p=>'#/product/'+p.id;
  const go=hash=>{if(location.hash===hash)render();else location.hash=hash;};
  function route(){const [path,query='']=(location.hash.slice(1)||'/').split('?');const params=new URLSearchParams(query),category=params.get('category');if(window.NUVORI_CATEGORY_ALIASES[category])params.set('category',window.NUVORI_CATEGORY_ALIASES[category]);return {path,params};}
  function save(){storage('nuvori.cart',state.cart);storage('nuvori.coupon',state.coupon);storage('nuvori.couponOwned',state.couponOwned);storage('nuvori.favorites',[...state.favorites]);}
  function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3200);}
  function checkoutCart(){return state.buyNow?[state.buyNow]:state.cart;}
  function totals(checkout=false){return M.totals(checkout?checkoutCart():state.cart,products,state.coupon);}
  function poster(p,large=false){return `<div class="seller-poster has-generated-image photo-only ${large?'poster-large':''}">${image(p,'poster-main')}</div>`;}
  let shoppingCount=60+Math.floor(Math.random()*61);
  const shoppingNumber=()=>`<span data-shopping-count>${shoppingCount}</span>`;
  function updateShoppingCount(){
    const change=(1+Math.floor(Math.random()*4))*(Math.random()<0.5?-1:1);
    shoppingCount=Math.max(40,Math.min(160,shoppingCount+change));
    document.querySelectorAll('[data-shopping-count]').forEach(el=>el.textContent=shoppingCount);
    setTimeout(updateShoppingCount,7000+Math.floor(Math.random()*6001));
  }
  function campaignUI(){const {path}=route(),p=products.find(p=>p.id===state.productId)||products[0],c=promo(p);$('#campaign-ui').innerHTML=`<aside class="coupon-dock"><button data-action="coupon"><span>Special offer</span><strong>10<small>%</small></strong><span>Get coupon ↓</span></button><a href="#/cart">${icon('bag')} Cart</a></aside><div class="purchase-notice"><span class="notice-dot"></span><span><b>${path.startsWith('/product/')?c.viewers:shoppingNumber()} people</b> ${path.startsWith('/product/')?'are viewing this item':'are shopping now'}</span></div>${path==='/'?`<div class="sticky-sale"><span><b>Don’t miss your coupon</b> Offer ends in ${clock()}</span><button data-action="coupon">Get my discount ${icon('arrow')}</button></div>`:''}`;updateClocks();}
  function quantityControl(qty,kind,key=''){
    return `<div class="quantity" role="group" aria-label="Quantity"><button type="button" data-action="${kind}-minus" data-key="${escape(key)}" aria-label="Decrease quantity" ${qty<=1?'disabled':''}>${icon('minus')}</button><span aria-live="polite">${qty}</span><button type="button" data-action="${kind}-plus" data-key="${escape(key)}" aria-label="Increase quantity" ${qty>=20?'disabled':''}>${icon('plus')}</button></div>`;
  }
  function header(){
    const count=state.cart.reduce((s,r)=>s+r.qty,0),{path,params}=route(),category=params.get('category')||'All';
    $('#site-header').innerHTML=`<div class="announcement"><span>FREE SHIPPING on all orders <strong>${shortMoney(S.minimumOrder)} minimum · before coupons</strong></span><button data-action="coupon">Claim your 10% coupon ${icon('arrow')}</button></div>
    <header class="header"><div class="header-main wrap"><a class="wordmark" href="#/" aria-label="Nuvori home">nuvori<span class="logo-dot"></span><small>little finds</small></a>
      <form class="search" id="search-form" role="search"><input name="q" aria-label="Search products" placeholder="Search Nuvori" value="${escape(params.get('q')||'')}" maxlength="80"><button aria-label="Search">${icon('search')}</button></form>
      <div class="header-tools"><button class="tool" data-action="favorites" aria-label="View saved items">${icon('heart')}<span>Saved</span></button><a class="tool cart-tool" href="#/cart" aria-label="Cart ${itemCount(count)}">${icon('bag')}<span>Cart</span><b id="cart-count">${count}</b></a></div>
    </div><nav class="nav wrap" aria-label="Shop navigation"><a href="#/" class="${path==='/'&&!params.size?'active':''}">Trending deals</a><a href="#/?deals=1" class="${params.has('deals')?'active':''}">Ending soon<span class="nav-spark">HOT</span></a><span class="nav-divider"></span>${['Storage','Kitchen','Lighting','Home Textiles','Home Decor'].map(c=>`<a href="${homeLink(c)}" class="${category===c?'active':''}">${c}</a>`).join('')}<button class="nav-coupon" data-action="coupon">Get 10% off ${icon('gift')}</button></nav></header>`;
  }
  function footer(){
    $('#site-footer').innerHTML=`<section class="values"><div class="wrap values-grid"><div>${icon('leaf')}<span><strong>Everyday essentials</strong><small>Small prices. Everyday essentials.</small></span></div><div>${icon('truck')}<span><strong>Free shipping on every order</strong><small>${shortMoney(S.minimumOrder)} minimum before coupons</small></span></div><div>${icon('gift')}<span><strong>Welcome offer: 10% off</strong><small>${couponTerms()}</small></span></div></div></section>
    <footer class="footer wrap"><div><a class="wordmark" href="#/">nuvori<span class="logo-dot"></span></a><p>Everyday finds. More for your money.</p><span class="prototype-label">FICTIONAL STORE · DESIGN PROTOTYPE</span></div><div class="footer-right"><button data-action="about">About Nuvori</button><button data-action="delivery-info">Shipping & returns</button><button data-action="help">Help center</button><p>A design prototype featuring a fictional brand, products, and reviews.<br>No actual orders, payments, or deliveries take place. Product imagery is generated or illustrated; reviews, stock, visitor counts, and sales figures are fictional design data. Form entries are not sent to an external service.</p><small>© NUVORI DESIGN STUDY</small></div></footer>`;
  }
  function productCard(p,index=0){const liked=state.favorites.has(p.id),c=promo(p);return `<article class="product-card" style="--delay:${index*25}ms">
    <div class="product-visual ${p.tone}"><a href="${productLink(p)}" class="product-image-link" aria-label="View ${p.name}">${poster(p)}</a><button class="favorite ${liked?'is-liked':''}" data-action="favorite" data-id="${p.id}" aria-label="${liked?'Remove':'Save'} ${p.name}${liked?' from favorites':' to favorites'}" aria-pressed="${liked}">${icon('heart')}</button><button class="quick-add" data-action="quick-add" data-id="${p.id}" aria-label="Add ${p.name} to cart">${icon('plus')}</button></div>
    <div class="card-content"><div class="card-flags"><b>Today’s deal</b><span>Extra 10% off with coupon</span></div><h3><a href="${productLink(p)}">${p.name}</a></h3><div class="card-price"><span class="discount">${off(p)}<small>%</small></span><strong>${money(p.price)}</strong><del>${money(p.original)}</del></div><div class="card-meta"><span class="star">★</span> ${p.rating.toFixed(1)} <span class="review-count">(${p.reviews})</span><span class="meta-dot">·</span><span>${c.sold.toLocaleString('en-US')} sold</span></div><div class="stock-meter"><i style="width:${73+index%5*4}%"></i></div><div class="card-stock"><strong>Only ${c.stock} left</strong><span>${c.seller}</span></div></div></article>`;}
  function home(){
    const {params}=route(),q=params.get('q')||'',category=params.get('category')||'All',favorites=params.has('favorites'),deals=params.has('deals'),sort=params.get('sort')||'recommended';
    const filtered=q||category!=='All'||favorites||deals;
    let list=browsingProducts.filter(p=>(!q||`${p.name} ${p.category} ${p.subtitle}`.toLowerCase().includes(q.toLowerCase()))&&(category==='All'||p.category===category)&&(!favorites||state.favorites.has(p.id)));
    if(sort==='low')list.sort((a,b)=>a.price-b.price);else if(sort==='high')list.sort((a,b)=>b.price-a.price);else if(sort==='rating')list.sort((a,b)=>b.rating-a.rating);else if(deals)list.sort((a,b)=>off(b)-off(a));
    const title=q?`Search results for “${escape(q)}”`:favorites?'Your favorites':deals?'Last-chance deals':category!=='All'?category:'Deals you don’t want to miss';
    return `<div class="home-page wrap">${filtered?'':`<section class="deal-hero"><div class="deal-hero-copy"><span class="sale-eyebrow">NUVORI / TODAY’S PRICE RUSH</span><h1>Hurry!<br><em>Deals end soon</em></h1><div class="hero-rate"><span>SAVE UP TO</span><strong>${Math.max(...products.map(off))}<small>%</small></strong><b>OFF</b></div><a class="button rush-button" href="#/?deals=1">Shop flash deals ${icon('arrow')}</a></div><a class="hero-feature" href="#/product/stack-tray">${image(products[0])}<span class="hero-feature-price"><del>${money(products[0].original)}</del><strong>${money(products[0].price)}</strong></span><b class="hero-sticker">${off(products[0])}%<small>DEAL</small></b></a><div class="hero-benefits"><button data-action="coupon" class="hero-coupon"><span>Your welcome offer</span><strong>10<small>%</small></strong><b>Get 10% off ↓</b><small>${couponTerms()}</small></button><a href="#/?deals=1" class="hero-shipping"><span>Every order ships free</span><strong>FREE SHIPPING</strong><small>${shortMoney(S.minimumOrder)} minimum order</small>${icon('truck')}</a></div></section>
    <section class="flash-strip"><div><b>⚡ FLASH DEALS</b><span>Ends in</span>${clock()}</div><strong>Extra savings with your coupon</strong><button data-action="coupon">Get coupon ${icon('arrow')}</button></section><section class="benefit-tiles"><button data-action="coupon"><b>Welcome offer</b><span>Get 10% off</span>${icon('gift')}</button><a href="${homeLink('Storage')}"><b>Storage finds</b><span>Shop value sets</span>${icon('grid')}</a><a href="${homeLink('Kitchen')}"><b>Everyday kitchen picks</b><span>Shop kitchen essentials</span>${icon('spark')}</a><a href="#/?deals=1"><b>Ending soon</b><span>Last chance to save</span>${icon('clock')}</a></section>`}
    <section class="discovery" id="discover"><div class="section-head"><div><div class="eyebrow muted">${favorites?'YOUR SAVED DEALS':deals?'LAST CHANCE':'LOW PRICES / EVERYDAY FINDS'}</div><h${filtered?'1':'2'}>${title}<span class="heading-dot">!</span></h${filtered?'1':'2'}></div><span class="section-note"><span class="live-dot"></span>${shoppingNumber()} people shopping now </span></div>
    <div class="filter-row"><div class="filter-chips" role="group" aria-label="Product categories">${['All',...new Set(products.map(p=>p.category))].map(c=>`<button data-action="category" data-value="${c}" class="chip ${category===c?'selected':''}" aria-pressed="${category===c}">${c==='All'?icon('grid'):''}${c}</button>`).join('')}</div><label class="sort-label"><span>${itemCount(list.length)}</span><select id="sort-select" aria-label="Sort products"><option value="recommended" ${sort==='recommended'?'selected':''}>Recommended</option><option value="low" ${sort==='low'?'selected':''}>Price: low to high</option><option value="high" ${sort==='high'?'selected':''}>Price: high to low</option><option value="rating" ${sort==='rating'?'selected':''}>Top rated</option></select></label></div>
    ${list.length?`<div class="product-grid">${list.map(productCard).join('')}</div>`:`<div class="empty-state">${icon(favorites?'heart':'search')}<h2>${favorites?'No favorites yet':'No results found'}</h2><p>${favorites?'Select the heart on an item to save it here.':'Try a different search or browse all products.'}</p><a class="button dark" href="#/">Browse all products ${icon('arrow')}</a></div>`}</section>
    ${filtered?'':`<section class="rush-bottom"><div><span>Don’t pay full price</span><h2>Get an extra <em>10% off</em><br>with your coupon</h2><p>${couponTerms()}</p><button class="button dark" data-action="coupon">Get my discount ${icon('arrow')}</button></div><div>${poster(products[6])}</div><div>${poster(products[5])}</div></section>`}
    </div>`;
  }
  function breadcrumb(last){return `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a>${icon('chevron')}<span>${last}</span></nav>`;}
  function detail(id){
    const p=products.find(p=>p.id===id);if(!p)return notFound();
    if(state.productId!==id){state.productId=id;state.option=p.options[0];state.qty=1;state.gallery=0;}
    const gallery=[...new Set([p.image,...(p.gallery||[]),campaign.posterImages[p.id]].filter(Boolean))],galleryLabels=p.galleryLabels||['Main image'],liked=state.favorites.has(id),c=promo(p),partner=browsingProducts.find(q=>q.id!==id&&q.price+p.price>=S.minimumOrder)||browsingProducts.find(q=>q.id!==id);
    return `<div class="detail-page wrap">${breadcrumb(`<a href="${homeLink(p.category)}">${p.category}</a>${icon('chevron')}<span>${p.name}</span>`)}
      <section class="product-detail"><div class="detail-gallery"><div class="detail-image ${p.tone}">${state.gallery===0?poster(p,true):image(p,'',gallery[state.gallery],p.name+' '+(galleryLabels[state.gallery]||'Additional image'))}<span class="image-number">0${state.gallery+1} <i>/</i> 0${gallery.length}</span></div><div class="thumbnails">${gallery.map((src,i)=>`<button class="thumbnail ${i===state.gallery?'active':''}" data-action="gallery" data-index="${i}" aria-label="View ${galleryLabels[i]||'image '+(i+1)}" aria-pressed="${i===state.gallery}">${image(p,'',src,`${p.name} ${galleryLabels[i]||'Additional image '+(i+1)}`)}</button>`).join('')}<span>See what’s included</span></div><div class="seller-service"><b>${c.seller}</b><span>Sold by this seller</span></div></div>
      <div class="detail-info"><div class="detail-flash"><strong>⚡ Limited-time deal</strong><span>Ends in ${clock()}</span></div><div class="detail-brand">${c.seller} / HOT DEAL <button class="detail-favorite ${liked?'is-liked':''}" data-action="favorite" data-id="${p.id}" aria-label="${liked?'Unsave':'Save item'}" aria-pressed="${liked}">${icon('heart')}</button></div><h1>${p.name}</h1><p class="detail-subtitle">${c.detail}</p><div class="product-pressure"><span><b>${c.viewers} people</b> are viewing this item</span><span><b>Only ${c.stock} left</b></span></div><a class="detail-rating" href="#product-notes"><span class="star">★★★★★</span><strong>${p.rating.toFixed(1)}</strong><span>${p.reviews} reviews · ${c.sold.toLocaleString('en-US')} sold ${icon('chevron')}</span></a><div class="detail-pricing"><del>${money(p.original)}</del><div><span class="discount">${off(p)}<small>%</small></span><strong>${money(p.price)}</strong><span class="price-label">Deal price</span></div></div>
      <button class="detail-coupon" data-action="coupon"><span>${icon('gift')}<span>Save an extra <strong>10% with coupon</strong><small>${couponTerms()}</small></span></span><span>${state.couponOwned?'View coupon':'Get coupon'} ${icon('arrow')}</span></button>
      <dl class="product-facts"><div><dt>${icon('truck')} Shipping</dt><dd>${p.delivery}<small>Free shipping · ${shortMoney(S.minimumOrder)} minimum order before coupons</small></dd></div><div><dt>${icon('shield')} Returns</dt><dd>Returns accepted within 7 days of delivery<small>Return shipping fees apply for change-of-mind returns</small></dd></div></dl>
      <fieldset class="option-field"><legend>Color & options <span>Required</span></legend><div class="option-buttons">${p.options.map(o=>`<button class="option ${o===state.option?'selected':''}" data-action="option" data-value="${o}" aria-pressed="${o===state.option}">${o===state.option?icon('check'):''}${o}</button>`).join('')}</div></fieldset><div class="bundle-push"><span class="bundle-label">Build your order. Shipping is free.</span><div>${image(partner)}<span><b>${partner.name}</b><small>Combined total: ${money(p.price+partner.price)} / before coupons</small></span><button data-action="bundle-add" data-partner="${partner.id}">Add both to cart ${icon('plus')}</button></div></div>
      <div class="selected-product"><div><strong>${p.name}</strong><span>${state.option}</span></div><div>${quantityControl(state.qty,'detail')}<strong>${money(p.price*state.qty)}</strong></div></div><div class="detail-total"><span>Subtotal <small>Free shipping · ${shortMoney(S.minimumOrder)} minimum order</small></span><strong>${money(p.price*state.qty)}</strong></div><div class="purchase-actions"><button class="button outline" data-action="detail-add">${icon('bag')} Add to cart</button><button class="button dark" data-action="buy-now">Buy now ${icon('arrow')}</button></div><p class="purchase-note">Small prices. Everyday essentials.</p></div></section>
      <section class="product-notes" id="product-notes"><div class="detail-tabs"><a href="#product-notes" class="active">Product details</a><a href="#product-specs">Specifications</a><button data-action="delivery-info">Shipping & returns</button></div><div class="product-story"><div class="story-text"><span class="eyebrow">A CLOSER LOOK</span><h2>${p.subtitle}</h2><p>${p.description}</p><ul>${p.features.map(f=>`<li>${icon('check')}${f}</li>`).join('')}</ul></div><div class="story-photo">${image(p,'',gallery[1]||p.image,p.name+' detail')}</div></div><div class="specs" id="product-specs"><h3>Product specifications</h3><dl><div><dt>Product name</dt><dd>${p.name}</dd></div><div><dt>Material</dt><dd>${p.material}</dd></div><div><dt>Size / capacity</dt><dd>${p.sizes}</dd></div><div><dt>Brand</dt><dd>Nuvori Select</dd></div></dl></div></section>
      <section class="related"><div class="section-head"><div><span class="eyebrow muted">BETTER TOGETHER</span><h2>You may also like<span class="heading-dot">.</span></h2></div><a class="text-button" href="#/">View all ${icon('arrow')}</a></div><div class="product-grid">${browsingProducts.filter(x=>x.id!==id).slice(0,4).map(productCard).join('')}</div></section></div>`;
  }
  function steps(current){return `<ol class="steps" aria-label="Order steps">${['Cart','Checkout','Complete'].map((s,i)=>`<li class="${i+1===current?'current':i+1<current?'done':''}" ${i+1===current?'aria-current="step"':''}><span>${i+1<current?icon('check'):'0'+(i+1)}</span>${s}${i<2?icon('chevron'):''}</li>`).join('')}</ol>`;}
  function couponSelect(t){return `<label class="coupon-label" for="coupon-select">Coupon</label><select id="coupon-select" class="form-select"><option value="">No coupon</option><option value="HELLO10" ${state.coupon==='HELLO10'?'selected':''}>HELLO10 — 10% off (${shortMoney(S.couponMinimum)}+)</option></select><p class="field-note">${state.coupon==='HELLO10'&&t.subtotal<S.couponMinimum?`Add ${money(S.couponMinimum-t.subtotal)} more to use this coupon.`:`Min. spend ${shortMoney(S.couponMinimum)} · max. discount ${shortMoney(S.couponCap)}`}</p>`;}
  function summary(t,checkout=false){return `<aside class="order-summary" aria-labelledby="summary-title"><div class="summary-urgency">Offer ends in ${clock()}</div><div class="summary-title"><h2 id="summary-title">Order summary</h2><span>Don’t miss out. Check out before the offer ends.</span></div><dl class="summary-lines"><div><dt>Subtotal <span>(${itemCount(t.quantity)})</span></dt><dd>${money(t.subtotal)}</dd></div><div><dt>Discount</dt><dd class="saving">${t.discount?'- ':''}${money(t.discount)}</dd></div><div><dt>Shipping</dt><dd>${t.shipping?money(t.shipping):'Free'}</dd></div></dl><div class="summary-coupon">${couponSelect(t)}</div>${t.minimumRemaining?`<p class="minimum-order-note" role="status">Add <strong>${money(t.minimumRemaining)}</strong> more to reach the ${shortMoney(S.minimumOrder)} order minimum before coupons.</p>`:''}<div class="summary-total"><span>Total</span><strong>${money(t.total)}</strong></div>${checkout?`<label class="agree"><input type="checkbox" name="agree" form="checkout-form" required ${state.checkoutDraft.agree?'checked':''}><span>I have reviewed my order and agree to proceed.</span></label><button type="submit" form="checkout-form" class="button dark checkout-submit" ${!t.canCheckout?'disabled':''}>Place order · ${money(t.total)} ${icon('arrow')}</button>`:`<button class="button dark checkout-submit" data-action="checkout" ${!t.canCheckout?'disabled':''}>Checkout <span>${t.quantity}</span>${icon('arrow')}</button><p class="secure-note">${icon('gift')} Don’t forget your coupon</p>`}<div class="summary-caption">${shortMoney(S.minimumOrder)} minimum order before coupons. Free shipping on every eligible order.</div></aside>`;}
  function cart(){
    const t=totals(),all=state.cart.length>0&&state.cart.every(r=>r.selected!==false),rows=state.cart;
    const boosters=browsingProducts.filter(p=>!rows.some(r=>r.id===p.id)).slice(0,2);
    return `<div class="cart-page wrap">${breadcrumb('Cart')}<div class="page-heading"><div><span class="eyebrow muted">YOUR CART</span><h1>Cart<span class="heading-dot">.</span><small>${rows.reduce((s,r)=>s+r.qty,0)}</small></h1></div>${steps(1)}</div>
    ${!rows.length?`<div class="empty-state cart-empty"><span class="empty-bag">${icon('bag')}</span><span class="eyebrow muted">HOT DEALS ARE WAITING</span><h2>Your cart is empty</h2><p>Great deals are waiting. Find something you love.</p><a class="button dark" href="#/">Shop deals now ${icon('arrow')}</a></div>`:`<div class="cart-reserve-warning">${icon('clock')} Hurry! These deals won’t last. <strong>Offer ends in ${clock()}</strong></div><div class="shopping-layout"><section class="cart-content" aria-label="Cart items"><div class="cart-toolbar"><label><input type="checkbox" id="select-all" ${all?'checked':''}>Select all <span>(${rows.filter(r=>r.selected!==false).length}/${rows.length})</span></label><button data-action="remove-selected" class="subtle-button" ${!t.rows.length?'disabled':''}>Remove selected</button></div><div class="shipping-progress"><div>${icon('truck')}<span>${t.minimumRemaining?`Add <strong>${money(t.minimumRemaining)}</strong> more to reach the ${shortMoney(S.minimumOrder)} minimum`:'Minimum met. Your order ships FREE!'}<small>${t.minimumRemaining?'Reach the minimum to check out. Shipping is always free.':`${shortMoney(S.minimumOrder)} minimum before coupons · no shipping fees`}</small></span></div><div class="progress-track"><i style="width:${Math.min(100,t.subtotal/S.minimumOrder*100)}%"></i></div></div>${t.minimumRemaining?`<div class="cart-boost"><b>A little more to reach your minimum</b><div>${boosters.map(p=>`<button data-action="quick-add" data-id="${p.id}" aria-label="Add ${p.name} to cart">${image(p)}<span>${p.name}<strong>+ ${money(p.price)}</strong></span>${icon('plus')}</button>`).join('')}</div></div>`:''}
    <div class="cart-rows">${rows.map(row=>{const p=products.find(x=>x.id===row.id);return `<article class="cart-row ${row.selected===false?'unselected':''}"><label class="row-checkbox"><input type="checkbox" data-select-key="${escape(row.key)}" ${row.selected!==false?'checked':''} aria-label="Select ${p.name}"></label><a class="cart-image" href="${productLink(p)}">${image(p)}</a><div class="cart-product"><span class="card-brand">${p.brand}</span><h2><a href="${productLink(p)}">${p.name}</a></h2><p>${row.option}</p><span class="cart-delivery">${icon('truck')} Standard shipping</span>${quantityControl(row.qty,'cart',row.key)}</div><div class="cart-price"><del>${money(p.original*row.qty)}</del><strong>${money(p.price*row.qty)}</strong><span>${off(p)}% off</span></div><button class="remove-item" data-action="remove" data-key="${escape(row.key)}" aria-label="Remove ${p.name}">${icon('close')}</button></article>`;}).join('')}</div><a class="continue-link" href="#/">${icon('arrow')} Continue shopping</a><div class="cart-help"><strong>Cart details</strong><p>Coupons apply to selected items. Limit 20 per option.<br>Your cart is saved on this device. ${shortMoney(S.minimumOrder)} minimum order before coupons; shipping is free.</p></div></section>${summary(t)}</div>`}
    <section class="related"><div class="section-head"><div><span class="eyebrow muted">RECOMMENDED FOR YOU</span><h2>You may also like<span class="heading-dot">?</span></h2></div></div><div class="product-grid">${browsingProducts.filter(p=>!rows.some(r=>r.id===p.id)).slice(0,4).map(productCard).join('')}</div></section></div>`;
  }
  function field(name,label,placeholder,options={}){const {type='text',required=true,wide=false,autocomplete='',pattern='',maxlength='80'}=options;return `<label class="form-field ${wide?'wide':''}"><span>${label}${required?'<b aria-label="Required">*</b>':''}</span><input type="${type}" name="${name}" placeholder="${placeholder}" value="${escape(state.checkoutDraft[name]||'')}" ${required?'required':''} ${autocomplete?`autocomplete="${autocomplete}"`:''} ${pattern?`pattern="${pattern}"`:''} maxlength="${maxlength}"></label>`;}
  function checkout(){
    const t=totals(true);if(!t.rows.length)return `<div class="wrap">${breadcrumb('Checkout')}<div class="empty-state cart-empty">${icon('bag')}<h1>No items selected</h1><p>Select at least one item in your cart to check out.</p><a class="button dark" href="#/cart">Go to cart ${icon('arrow')}</a></div></div>`;
    if(!t.canCheckout)return `<div class="wrap">${breadcrumb('Checkout')}<div class="empty-state">${icon('truck')}<h1>${shortMoney(S.minimumOrder)} minimum order</h1><p>Add ${money(t.minimumRemaining)} more before coupons to place your order.<br>Every eligible order ships FREE.</p><a class="button dark" href="#/cart" data-action="back-to-cart">Back to cart ${icon('arrow')}</a><a class="text-button" href="#/">Continue shopping</a></div></div>`;
    return `<div class="checkout-page wrap">${breadcrumb('Checkout')}<div class="page-heading"><div><span class="eyebrow muted">REVIEW & PLACE YOUR ORDER</span><h1>Checkout<span class="heading-dot">.</span></h1></div>${steps(2)}</div><div class="checkout-loss"><span>⚡ Almost yours! Check out before these deals end</span><b>Ends in ${clock()}</b></div>
    <div class="shopping-layout"><form id="checkout-form" class="checkout-content"><section class="checkout-section"><div class="checkout-section-heading"><h2><span>01</span>Shipping address</h2></div><div class="form-grid">${field('name','Full name','First and last name',{autocomplete:'shipping name'})}${field('phone','Phone number','e.g. 202-555-0123',{type:'tel',autocomplete:'shipping tel',pattern:'[0-9+\\s\\-]{7,20}',maxlength:20})}${field('postcode','Postal code','Enter 5-digit postal code',{pattern:'[0-9]{5}',maxlength:5,autocomplete:'shipping postal-code'})}${field('address','Street address','Enter your address',{wide:true,autocomplete:'shipping address-line1',maxlength:160})}${field('addressDetail','Apartment, suite, etc.','Optional',{required:false,wide:true,autocomplete:'shipping address-line2',maxlength:100})}<label class="form-field wide"><span>Delivery instructions</span><select name="memo" class="form-select">${['Leave at the door','Call me before delivery','Leave with the concierge','Hand it to me'].map(m=>`<option ${state.checkoutDraft.memo===m?'selected':''}>${m}</option>`).join('')}</select></label></div></section>
    <section class="checkout-section"><div class="checkout-section-heading"><h2><span>02</span>Items in your order <small>${itemCount(t.quantity)}</small></h2><a class="subtle-button" href="#/cart" data-action="back-to-cart">${state.buyNow?'View cart':'Edit in cart'}</a></div><div class="checkout-items">${t.rows.map(row=>`<article class="checkout-item"><a href="${productLink(row.product)}" class="checkout-item-image">${image(row.product)}</a><div><span class="card-brand">${row.product.brand}</span><h3>${row.product.name}</h3><p>${row.option}<span> · </span>Qty: ${row.qty}</p></div><strong>${money(row.product.price*row.qty)}</strong></article>`).join('')}</div></section>
    <section class="checkout-section"><div class="checkout-section-heading"><h2><span>03</span>Payment method</h2></div><div class="payment-options">${[{v:'card',n:'Credit / debit card',i:'card'},{v:'simple',n:'Digital wallet',i:'spark'},{v:'bank',n:'Bank transfer',i:'shield'}].map(p=>`<label class="payment-option"><input type="radio" name="payment" value="${p.v}" ${state.checkoutDraft.payment===p.v?'checked':''}><span>${icon(p.i)}${p.n}</span></label>`).join('')}</div></section></form>${summary(t,true)}</div></div>`;
  }
  function notFound(){return `<div class="wrap empty-state"><span class="eyebrow muted">A LITTLE DETOUR</span><h1>Product not found</h1><p>This item may have moved or is no longer available.</p><a class="button dark" href="#/">Back to home ${icon('arrow')}</a></div>`;}
  function render({keepScroll=false}={}){
    const y=window.scrollY,{path}=route();
    document.title=(path.startsWith('/product/')?`${products.find(p=>p.id===path.split('/')[2])?.name||'Product'}`:path==='/cart'?'Cart':path==='/checkout'?'Checkout':'Everyday finds. Low prices.')+' | Nuvori';
    header();footer();$('#main').innerHTML=path==='/'?home():path.startsWith('/product/')?detail(path.split('/')[2]):path==='/cart'?cart():path==='/checkout'?checkout():notFound();
    campaignUI();
    if(keepScroll)window.scrollTo(0,y);else window.scrollTo(0,0);
  }
  function add(id,option,qty=1){
    const p=products.find(x=>x.id===id),key=id+'|'+option,found=state.cart.find(r=>r.key===key);
    if(found&&found.qty>=20){toast('Limit reached: 20 per option.');return false;}
    if(found){const next=found.qty+qty;if(next>20)toast('Quantity updated to the limit of 20.');found.qty=Math.min(20,next);found.selected=true;}
    else state.cart.push({key,id:p.id,option,qty,selected:true});
    save();return true;
  }
  function captureCheckout(){const f=$('#checkout-form');if(!f)return;for(const [key,value] of new FormData(f).entries())state.checkoutDraft[key]=value;state.checkoutDraft.agree=!!document.querySelector('[name="agree"]:checked');}
  function dialog(title,body,actions=''){const el=$('#info-dialog');el.className='';el.innerHTML=`<button class="dialog-close" data-action="close-dialog" aria-label="Close">${icon('close')}</button><div class="dialog-mark">${icon('spark')}</div><h2 id="dialog-title">${title}</h2>${body}<div class="dialog-actions">${actions||'<button class="button dark" data-action="close-dialog">Got it</button>'}</div>`;if(!el.open)el.showModal();}
  function showCoupon(){dialog('Don’t miss your 10% off!',`<span class="coupon-exclusive">Just for you</span><div class="coupon-ticket"><span>WELCOME OFFER</span><strong>10<small>%</small></strong><b>HELLO10</b><p>${couponTerms()}</p></div><div class="coupon-deadline">Your offer expires in ${clock()}</div><p class="coupon-nudge">Why pay more? Get your discount before it’s gone.</p>`,'<button class="button dark claim-coupon" data-action="claim-coupon">Get 10% off '+icon('arrow')+'</button><button class="decline-coupon" data-action="close-dialog">I’ll shop without the discount</button>');$('#info-dialog').classList.add('promo-dialog');updateClocks();}
  function removeItems(keys){const selected=new Set(keys);state.cart=state.cart.filter(r=>!selected.has(r.key));save();render({keepScroll:true});toast('Items removed from your cart.');}
  document.addEventListener('click',e=>{
    const anchor=e.target.closest('a[href^="#"]');
    if(anchor&&!anchor.getAttribute('href').startsWith('#/')){
      const target=document.getElementById(anchor.getAttribute('href').slice(1));
      if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth'});if(target.id==='main')target.focus({preventScroll:true});return;}
    }
    const button=e.target.closest('[data-action]');if(!button)return;
    const action=button.dataset.action,id=button.dataset.id,key=button.dataset.key;
    if(button.disabled)return;
    if(['back-to-cart'].includes(action)){captureCheckout();state.buyNow=null;return;}
    if(button.tagName==='A')e.preventDefault();
    switch(action){
      case 'coupon':showCoupon();break;
      case 'claim-coupon':captureCheckout();state.couponOwned=true;state.coupon='HELLO10';save();$('#info-dialog').close();render({keepScroll:true});toast(`Coupon saved. 10% off orders ${shortMoney(S.couponMinimum)}+ (up to ${shortMoney(S.couponCap)}).`);break;
      case 'bundle-add':{const partner=products.find(p=>p.id===button.dataset.partner);if(partner){add(state.productId,state.option,1);add(partner.id,partner.options[0],1);header();dialog('Both items added to cart',`<p>Your selected item and ${partner.name} have been added, one each.<br>Review your items and total in your cart.</p>`,'<button class="button outline" data-action="close-dialog">Explore more deals</button><a class="button dark" href="#/cart" data-action="go-cart">View cart '+icon('arrow')+'</a>');}break;}
      case 'close-dialog':$('#info-dialog').close();break;
      case 'favorites':go('#/?favorites=1');break;
      case 'favorite':{state.favorites.has(id)?state.favorites.delete(id):state.favorites.add(id);save();render({keepScroll:true});toast(state.favorites.has(id)?'Saved to your favorites.':'Removed from saved items.');break;}
      case 'quick-add':{const p=products.find(x=>x.id===id);if(add(id,p.options[0])){if(route().path==='/cart')render({keepScroll:true});else header();toast(`${p.name} added to your cart.`);}break;}
      case 'category':{const {params}=route();if(button.dataset.value==='All')params.delete('category');else params.set('category',button.dataset.value);go('#/?'+params);break;}
      case 'option':state.option=button.dataset.value;render({keepScroll:true});break;
      case 'gallery':state.gallery=Number(button.dataset.index);render({keepScroll:true});break;
      case 'detail-minus':case 'detail-plus':state.qty=Math.max(1,Math.min(20,state.qty+(action.endsWith('plus')?1:-1)));render({keepScroll:true});break;
      case 'detail-add':if(add(state.productId,state.option,state.qty)){header();dialog('Added to cart',`<p>${products.find(p=>p.id===state.productId).name}<br><span class="muted-text">${escape(state.option)} · ${itemCount(state.qty)}</span></p>`,'<button class="button outline" data-action="close-dialog">Continue shopping</button><a class="button dark" href="#/cart" data-action="go-cart">View cart '+icon('arrow')+'</a>');}break;
      case 'go-cart':$('#info-dialog').close();state.buyNow=null;go('#/cart');break;
      case 'buy-now':{const p=products.find(p=>p.id===state.productId);if(p.price*state.qty<S.minimumOrder){add(p.id,state.option,state.qty);state.buyNow=null;go('#/cart');toast(totals().canCheckout?'Minimum met. Your order ships free.':`Add ${money(totals().minimumRemaining)} more to reach the ${shortMoney(S.minimumOrder)} minimum.`);}else{state.buyNow={key:state.productId+'|'+state.option,id:state.productId,option:state.option,qty:state.qty,selected:true};go('#/checkout');}break;}
      case 'cart-plus':case 'cart-minus':{const row=state.cart.find(r=>r.key===key);if(row){row.qty=Math.max(1,Math.min(20,row.qty+(action.endsWith('plus')?1:-1)));save();render({keepScroll:true});}break;}
      case 'remove':removeItems([key]);break;
      case 'remove-selected':removeItems(state.cart.filter(r=>r.selected!==false).map(r=>r.key));break;
      case 'checkout':if(!totals().canCheckout){toast(`Add ${money(totals().minimumRemaining)} more to reach the order minimum.`);break;}state.buyNow=null;go('#/checkout');break;
      case 'about':dialog('Everyday essentials. Small prices.',`<p>Shop practical picks for your home, desk, kitchen, and days out.<br>At Nuvori, everyday essentials come at everyday low prices.</p>`);break;
      case 'delivery-info':dialog('Shipping & returns',`<div class="dialog-info"><h3>Standard shipping</h3><p>2–3 days after dispatch · FREE shipping<br>${shortMoney(S.minimumOrder)} minimum order before coupons. No shipping fees.</p><h3>Returns</h3><p>Returns accepted within 7 days of delivery<br>Return shipping fees apply for change-of-mind returns</p></div>`);break;
      case 'help':dialog('Shopping help',`<p>Choose your options and quantity, then select Add to cart.<br>Review your items, coupon, and shipping in your cart,<br>then continue to check out.</p>`);break;
      case 'finish-order':$('#info-dialog').close();state.order=null;go('#/');break;
    }
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='sort-select'){const {params}=route();params.set('sort',el.value);go('#/?'+params);}
    if(el.id==='select-all'){state.cart.forEach(r=>r.selected=el.checked);save();render({keepScroll:true});}
    if(el.dataset.selectKey){const row=state.cart.find(r=>r.key===el.dataset.selectKey);if(row)row.selected=el.checked;save();render({keepScroll:true});}
    if(el.id==='coupon-select'){captureCheckout();state.coupon=el.value==='HELLO10'?'HELLO10':'';if(state.coupon)state.couponOwned=true;save();render({keepScroll:true});}
    if(el.closest('#checkout-form')||el.name==='agree')captureCheckout();
  });
  document.addEventListener('invalid',e=>{
    const input=e.target;if(!input.matches('#checkout-form input, input[name="agree"]'))return;
    const missing={name:'Enter your full name.',phone:'Enter your phone number.',postcode:'Enter your postal code.',address:'Enter your street address.',agree:'Review and confirm your order to continue.'};
    const format={phone:'Enter a valid phone number, e.g. 202-555-0123.',postcode:'Enter a 5-digit postal code.'};
    input.setCustomValidity(input.validity.valueMissing?(missing[input.name]||'Complete this required field.'):(format[input.name]||'Check this field and try again.'));
  },true);
  document.addEventListener('input',e=>{if(e.target.matches('#checkout-form input, input[name="agree"]'))e.target.setCustomValidity('');});
  document.addEventListener('submit',e=>{
    if(e.target.id==='search-form'){e.preventDefault();const q=new FormData(e.target).get('q').trim();go(q?'#/?q='+encodeURIComponent(q):'#/');}
    if(e.target.id==='checkout-form'){
      e.preventDefault();captureCheckout();const t=totals(true);if(!t.canCheckout){toast(`Add ${money(t.minimumRemaining)} more to reach the ${shortMoney(S.minimumOrder)} minimum.`);return;}
      const orderNumber='NV-'+Date.now().toString().slice(-8);
      if(!state.buyNow){const keys=new Set(t.rows.map(r=>r.key));state.cart=state.cart.filter(r=>!keys.has(r.key));}
      state.buyNow=null;state.checkoutDraft={payment:'card'};state.order={number:orderNumber,quantity:t.quantity,total:t.total};save();header();
      dialog('Order placed!',`<p>Thanks! We’ve received your order.<br>Thank you for shopping with Nuvori.</p><div class="order-receipt"><span>Order number <strong>${orderNumber}</strong></span><span>Items in your order <strong>${itemCount(t.quantity)}</strong></span><span>Order total <strong>${money(t.total)}</strong></span></div>`,'<button class="button dark" data-action="finish-order">Continue shopping '+icon('arrow')+'</button>');
    }
  });
  document.addEventListener('error',e=>{const img=e.target;if(img.tagName==='IMG'&&!img.dataset.fallback){img.dataset.fallback='true';const p=products.find(p=>p.id===img.dataset.productImage);img.src=p?`assets/products/${p.id}.svg`:'assets/hero.svg';}},true);
  $('#info-dialog').addEventListener('click',e=>{if(e.target===$('#info-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
  $('#info-dialog').addEventListener('close',()=>{if(state.order){state.order=null;go('#/');}});
  window.addEventListener('hashchange',()=>{captureCheckout();if(route().path!=='/checkout')state.buyNow=null;$('#info-dialog').close();render();$('#main').focus({preventScroll:true});});
  save();render();
  setInterval(updateClocks,1000);
  setTimeout(updateShoppingCount,7000+Math.floor(Math.random()*6001));
  if(!sessionRead('nuvori.promo.v2.seen',''))setTimeout(()=>{if(route().path==='/'&&!$('#info-dialog').open){sessionWrite('nuvori.promo.v2.seen','1');showCoupon();}},900);
})();
