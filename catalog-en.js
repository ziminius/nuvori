/* English storefront copy. Product IDs, image paths, prices and quantities stay shared.
   The Korean authoring catalog and image-generation guides remain available as source material. */
(() => {
  const categories={'수납·정리':'Storage','키친·다이닝':'Kitchen','조명·가전':'Lighting','패브릭·소품':'Home Textiles','데코·리빙':'Home Decor','욕실·청소':'Bath & Cleaning','여행·외출':'Travel','디지털·소품':'Desk Accessories',Textiles:'Home Textiles','Home decor':'Home Decor','Bath & cleaning':'Bath & Cleaning','Tech accessories':'Desk Accessories'};
  window.NUVORI_CATEGORY_ALIASES=categories;
  const originals={
    'stack-tray':{name:'Stack & Sort Modular Trays',subtitle:'A little place for every little thing.',tag:'This week’s find',alt:'Butter-yellow and lilac three-tier trays holding notes, stationery, and charging cables',options:['Butter yellow · 3 tiers','Lilac · 3 tiers'],sizes:'W 24 × D 16 × H 18 cm',material:'ABS, silicone pads',description:'Give scattered desk essentials a place of their own. Stack three open trays your way, then reach for what you need.',features:['Modular trays that stack in any order','Open compartments for easy visibility','Silicone pads help protect your desk'],galleryLabels:['Main image','Before & after organizing','Set overview'],badge:'3-tier set',detail:'Three tiers in one set. Get scattered stationery sorted.'},
    'mellow-lamp':{name:'Mellow Portable Table Lamp',subtitle:'A little soft light at the end of the day.',tag:'A calmer evening',alt:'Plum portable lamp with desk and bedside lighting scenes',options:['Plum','Cream'],sizes:'Diameter 18 × H 28 cm',material:'Metal, ABS',description:'Bring a gentle glow to a reading nook or bedside corner. A rounded, rechargeable lamp that moves wherever you need it.',features:['Three brightness settings','Rechargeable for easy portability','Soft, diffused light'],badge:'Rechargeable',detail:'No trailing cord. Place it wherever you need a little light.'},
    'amber-glass':{name:'Amber Everyday Glasses, Set of 2',subtitle:'Make an ordinary glass of water a little special.',tag:'Better as a pair',alt:'Two amber glass mugs with drinks and a close-up of the handle',options:['Amber · set of 2'],sizes:'Diameter 8 × H 10 cm / 320 ml',material:'Soda-lime glass',description:'Warm amber glass catches the light beautifully. Rounded handles and a comfortable everyday size make this pair a natural table favorite.',features:['Easy-to-hold rounded handles','Everyday 320 ml capacity','Two-glass set'],badge:'Set of 2',detail:'Two glasses in one set. Everyday amber favorites.'},
    'pocket-tote':{name:'Pocket Walk Canvas Tote',subtitle:'An easy companion for days out.',tag:'Grab & go',alt:'Canvas tote with lilac handles holding a book, bottle, and umbrella, with stitching close-up',options:['Natural / lilac','Natural / olive'],sizes:'W 34 × H 36 × D 10 cm',material:'100% cotton',description:'Room for a book, a water bottle, and your everyday little favorites. A generous front pocket keeps essentials close at hand.',features:['Front pocket for quick-access essentials','Sturdy cotton canvas','Comfortable shoulder handles'],badge:'Big pocket',detail:'Room for the essentials, with an extra front pocket.'},
    'round-clock':{name:'Round Silent Desk Clock',subtitle:'Time, without the rush.',tag:'Quiet presence',alt:'Sage-mint desk clock shown from the front and on a desk',options:['Sage mint','Off-white'],sizes:'W 13 × H 14 × D 5 cm',material:'ABS, glass',description:'A clean face and a quiet rhythm for your desk or shelf. A compact clock that fits comfortably into everyday spaces.',features:['Quiet movement reduces ticking noise','Simple, easy-to-read dial','Compact size for desks and shelves'],badge:'Silent',detail:'Easy to read at a glance. A little clock for any corner.'},
    'soft-cushion':{name:'Soft Ribbed Cushion',subtitle:'A softer place to pause.',tag:'A cozy corner',alt:'Terracotta ribbed cushion with fabric close-up and separate cover and insert',options:['Terracotta','Oatmeal'],sizes:'W 40 × H 40 cm',material:'Polyester / insert included',description:'Rich ribbed texture and warm color add an inviting touch to the sofa. The cover and cushion insert come together in one set.',features:['Soft ribbed fabric','Removable, washable cover','Cushion insert included'],badge:'Insert included',detail:'No separate insert to find. Cover and cushion together.'},
    'day-tumbler':{name:'Day Off Stainless Steel Tumbler',subtitle:'Your favorite drink, ready to go.',tag:'An everyday ritual',alt:'Butter-yellow tumbler with stainless steel interior, lid, and gasket details',options:['Butter / olive','Cream / plum'],sizes:'Diameter 8 × H 19 cm / 450 ml',material:'304 stainless steel, PP, silicone',description:'At home or on the move, keep your favorite drink close. A comfortable everyday tumbler with a lid that comes apart for cleaning.',features:['Practical 450 ml capacity','Double-wall vacuum construction','Disassembles for cleaning'],badge:'450 ml',detail:'Take it apart, rinse, repeat. An everyday tumbler.'},
    'mini-shelf':{name:'Little Wood Desk Shelf',subtitle:'A little landscape for your desktop.',tag:'Desk refresh',alt:'Wood desk shelf with books, a plant, and a keyboard, alongside a desk without the shelf',options:['Natural wood'],sizes:'W 42 × D 18 × H 20 cm',material:'Laminated rubberwood',description:'Line up favorite books and little objects, then use the space underneath. A warm wood shelf that makes more of your desktop.',features:['Sized for smaller desks','Warm natural wood grain','Useful storage space underneath'],badge:'Space saver',detail:'Use the space above and below. Make more of your desk.'}
  };
  // id, name, color, exact contents, size, material, silhouette / use.
  const additions=[
    ['fold-basket','Foldable Fabric Storage Basket','Oatmeal / olive handles','1 basket','32 × 24 × 20 cm','Polyester, PP reinforcement','A rectangular fabric basket with short side handles and a fold-flat design.'],
    ['drawer-divider','Adjustable Drawer Dividers, 4-Pack','Off-white','4 dividers','Adjustable length 28–44 cm / H 10 cm','ABS, EVA pads','Slim extendable dividers separate socks, accessories, and drawer essentials.'],
    ['clear-shoe-box','Clear Front-Opening Shoe Boxes, 3-Pack','Clear / white frame','3 boxes','Each 34 × 24 × 18 cm','PP, PET','Stackable transparent shoe boxes with front-opening doors.'],
    ['under-shelf-basket','Slide-On Under-Shelf Basket','Cream','1 basket','28 × 25 × 14 cm','Powder-coated steel','A wire basket with two slide-on arms for using the space beneath a shelf.'],
    ['sink-caddy','Draining Sink Caddy','Sage / cream','1 holder and 1 removable tray','21 × 10 × 12 cm','PP','A compact sink organizer with drainage slots and a separate drip tray.'],
    ['silicone-spatula-set','Silicone Kitchen Tools, 4-Piece Set','Sage and cream / wooden handles','1 turner, 1 spoon, 1 rice paddle, 1 brush','Length approximately 26–30 cm','Silicone, beechwood','Four practical kitchen utensils with soft silicone heads and warm wooden handles.'],
    ['food-container-set','Clear Food Containers, Set of 3','Clear / pale-mint lids','3 containers with matching lids','450 / 800 / 1,300 ml','PP, silicone','Three different-sized clear containers with matching lids for a tidier refrigerator.'],
    ['bag-sealer','Mini Rechargeable Bag Sealer','Butter yellow / white','1 sealer and 1 USB cable','10 × 4 × 4 cm','ABS, metal heating element','A compact handheld bag sealer for everyday snack packets.'],
    ['bathroom-shelf','Draining Bathroom Corner Shelf','Off-white','1 triangular shelf and 2 mounting pads','26 × 26 × 7 cm','PP, adhesive pads','A triangular corner shelf with drainage slots for everyday bathroom bottles.'],
    ['soap-drain-tray','Two-Piece Draining Soap Tray','Mint / cream','1 draining top and 1 base tray','13 × 9 × 3 cm','PP','A slotted soap platform rests above a separate removable catch tray.'],
    ['microfiber-towels','Everyday Microfiber Hand Towels, 5-Pack','2 cream / 2 sage / 1 lilac','5 hand towels','Each 30 × 30 cm','Polyester, nylon','Five small, soft hand towels with a visible looped microfiber texture.'],
    ['travel-bottles','Soft Travel Bottles, Set of 4','Mint / lilac / cream / peach','4 bottles and 1 clear pouch','Each 60 ml','Silicone, PP','Four soft squeeze bottles with flip-top caps in a clear travel pouch.'],
    ['lint-roller','Lint Roller + 2 Refills','Cream / olive handle','1 roller handle, 1 fitted roll, 2 refill rolls','Roll width 10 cm / total length 21 cm','PP, adhesive paper','A practical handheld lint roller with two spare adhesive rolls.'],
    ['gap-cleaning-brush','Crevice Cleaning Brushes, 2-Pack','White / sage','2 brushes','Each 23 cm long','PP, PET bristles','Two narrow long-handled brushes reach into everyday household gaps.'],
    ['spray-mop','Slim Spray Mop','Light gray / sage','1 mop with integrated bottle and 1 microfiber pad','Handle 120 cm / head width 32 cm','Aluminum, PP, polyester','A slim flat mop with an integrated refillable spray bottle and removable fabric pad.'],
    ['dish-sponge-set','Double-Sided Dish Sponges, 6-Pack','Pale yellow / dark olive','6 sponges','Each 10 × 7 × 3 cm','Polyurethane, polyester','Six rectangular dish sponges with contrasting soft and scouring surfaces.'],
    ['phone-stand','Foldable Adjustable Phone Stand','Off-white / lilac pads','1 stand','Base 9 × 10 cm / adjustable height 12–16 cm','ABS, aluminum, silicone pads','A folding tabletop phone stand with adjustable height and viewing angle.'],
    ['cable-clips','Silicone Cable Clips, 6-Pack','2 cream / 2 sage / 2 lilac','6 clips','Each 3 cm in diameter','Silicone, adhesive backing','Six small slotted clips keep individual charging cables in place.'],
    ['desk-mat','Wide Reversible Desk Mat','Sage / cream','1 mat','80 × 40 cm','PU, cork composite layer','A broad two-sided desktop mat with rounded corners and a smooth surface.'],
    ['usb-night-light','Mini USB Light Bar','Cream / warm light','1 light bar and 1 USB cable','18 × 2.5 cm','ABS, PC','A slim USB-powered bar light for a small desk or bedside corner.'],
    ['packing-cubes','Travel Packing Cubes, Set of 3','Sage / cream mesh','3 different-sized cubes','Small 20 × 15 / medium 28 × 20 / large 35 × 25 cm','Polyester, mesh','Three zippered packing cubes with mesh panels for organizing a suitcase.'],
    ['zip-pouch-set','Translucent Zip Pouches, 5-Pack','Frosted clear / cream zips','5 pouches','2 small, 2 medium, 1 large','EVA, PP','Five translucent flat zip pouches organize toiletries and small travel essentials.'],
    ['slipper-pair','Cushioned Everyday House Slippers','Lilac / cream soles','1 pair','One size: 250–270 mm','Polyester, EVA','A pair of softly rounded fabric house slippers with cushioned soles.'],
    ['plant-pot-set','Mini Ceramic Planters, Set of 2','Cream / terracotta','2 pots and 2 saucers / plants not included','Diameters 9 and 11 cm','Ceramic','Two matte cylindrical ceramic planters with separate rounded saucers.']
  ];
  const extraCopy={
    'fold-basket':['Fold it flat. Keep clutter contained.','Foldable'],
    'drawer-divider':['Give socks, accessories, and everyday essentials a space of their own.','4-pack'],
    'clear-shoe-box':['See your shoes. Reach them from the front.','3-pack'],
    'under-shelf-basket':['Make room under a shelf without rearranging everything.','Slide-on'],
    'sink-caddy':['Keep sponges and brushes together by the sink.','Removable tray'],
    'silicone-spatula-set':['Four kitchen basics, ready for everyday cooking.','4-piece set'],
    'food-container-set':['Three sizes for a more organized fridge.','3-piece set'],
    'bag-sealer':['A pocket-sized helper for opened snack bags.','Rechargeable'],
    'bathroom-shelf':['Put that empty bathroom corner to work.','Corner shelf'],
    'soap-drain-tray':['Keep your soap above the drips.','2-piece design'],
    'microfiber-towels':['Five soft towels for everyday use.','5-pack'],
    'travel-bottles':['Pack your everyday toiletries in travel-friendly bottles.','4 bottles + pouch'],
    'lint-roller':['Roll away everyday lint, then swap in a fresh refill.','2 extra refills'],
    'gap-cleaning-brush':['Get into the little gaps a bigger brush misses.','2-pack'],
    'spray-mop':['Spray, wipe, and get on with your day.','Pad included'],
    'dish-sponge-set':['Soft on one side. Ready to scrub on the other.','6-pack'],
    'phone-stand':['Find your angle for calls, videos, and everyday scrolling.','Folds flat'],
    'cable-clips':['Keep charging cables from slipping behind your desk.','6-pack'],
    'desk-mat':['More room for your keyboard, mouse, and everyday work.','Reversible'],
    'usb-night-light':['A little warm light for your desk or bedside.','USB-powered'],
    'packing-cubes':['Sort your suitcase before you zip it up.','3-piece set'],
    'zip-pouch-set':['Keep the small stuff together, at home or on the go.','5-pack'],
    'slipper-pair':['A softer step around the house.','1 pair'],
    'plant-pot-set':['Two little pots for your favorite corner.','Pots + saucers']
  };
  const extraById=Object.fromEntries(additions.map(([id,name,color,set,sizes,material,description])=>[id,{name,options:[color+' · '+set],subtitle:extraCopy[id][0],tag:extraCopy[id][1],sizes,material,description:description+' In the box: '+set+'.',features:['Includes: '+set,'Size: '+sizes,'Material: '+material],alt:name+' in '+color+'; '+set,badge:extraCopy[id][1],detail:extraCopy[id][0]}]));
  const sellers={'stack-tray':'Sort & Store','mellow-lamp':'Light Factory','amber-glass':'Kitchen Hot Deals','pocket-tote':'Daily Bag Direct','round-clock':'Everyday Lab 24','soft-cushion':'Home Fabric Outlet','day-tumbler':'Living Value Direct','mini-shelf':'Wood & Tool'};
  const extraSellers=['Everyday Value Depot','Kitchen Hot Deals','Everyday Lab 24','Daily Finds Market'];
  const photoColors={
    'fold-basket':'Charcoal / black handles','drawer-divider':'Off-white','clear-shoe-box':'Clear / black frame','under-shelf-basket':'Cream',
    'sink-caddy':'Blue','silicone-spatula-set':'Red / orange / green / blue with wooden handles','food-container-set':'Clear / red lids','bag-sealer':'Pink / white',
    'bathroom-shelf':'White','soap-drain-tray':'Orange / white','microfiber-towels':'2 blue / 2 yellow / 1 pink','travel-bottles':'Cream / peach / light blue / lilac',
    'lint-roller':'Red / white','gap-cleaning-brush':'Black / lime','spray-mop':'Teal / gray','dish-sponge-set':'Yellow / dark green',
    'phone-stand':'Black / silver','cable-clips':'2 red / 2 blue / 2 yellow','desk-mat':'Navy / mustard','usb-night-light':'Black / warm light',
    'packing-cubes':'Orange / black mesh','zip-pouch-set':'Frosted clear / multicolor zips','slipper-pair':'Red / gray soles','plant-pot-set':'White / green'
  };
  window.NUVORI_PRODUCTS.forEach((p,i)=>{
    const copy=originals[p.id]||extraById[p.id];
    if(!copy)throw new Error('Missing English product copy: '+p.id);
    p.legacyOptions=[...p.options];
    p.category=categories[p.category]||p.category;
    Object.assign(p,copy,{brand:'Nuvori Select',delivery:'Standard delivery: 2–3 days after dispatch'});
    const previousEnglishOptions=[...p.options];
    if(photoColors[p.id]){
      p.options=p.options.map(o=>photoColors[p.id]+' · '+o.split(' · ').slice(1).join(' · '));
      p.alt=p.name+' in '+photoColors[p.id]+'; '+p.options[0].split(' · ').slice(1).join(' · ');
    }
    p.optionAliases=Object.fromEntries([...p.legacyOptions.map((o,j)=>[o,p.options[j]]),...previousEnglishOptions.map((o,j)=>[o,p.options[j]])]);
    p.priceKRW=p.price;p.originalKRW=p.original;
    const localPrice=window.NUVORI_STORE.prices[p.id];
    if(!localPrice)throw new Error('Missing US catalog price: '+p.id);
    p.price=localPrice.sale;
    p.original=localPrice.compare;
    const c=window.NUVORI_CAMPAIGN.products[p.id];
    Object.assign(c,{seller:sellers[p.id]||extraSellers[(i-8)%4],headline:p.name,sub:p.subtitle,badge:p.badge,ribbon:'Value set',detail:p.detail});
  });
})();
