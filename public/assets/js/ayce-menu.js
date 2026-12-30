/* Dine-in only. AS v12, pages 1 (lunch) and 2 (dinner).
   Photo keys are relative to menu-demo/. The dine-in-v2/ set shows table portions.
   Leave the key empty for text-only entries rather than showing a different dish.
   Phones keep a photo for a day, so a replaced photo gets a new file name. */
window.getDineInMenu = function (meal) {
  const dinner = meal === 'dinner';

  function item(name, photo, portion = '', desc = '', flags = '') {
    return { name, photo, portion, desc, flags };
  }

  // Eight-piece rolls are photographed on long plates, shorter ones as square table portions.
  // A key that names its own folder keeps it: a five-piece roll photographed on a long plate.
  function special(name, photo, desc, flags = '', pieces = 8) {
    const folder = photo.includes('/') ? '' : pieces === 8 ? 'long-plates/' : 'dine-in-v2/';
    return item(name + ' Roll', photo && folder + photo, pieces + ' pcs', desc, flags);
  }

  // Read each AS v12 column top to bottom, then move right. Shared dishes
  // keep the same photo and portion even when their lunch and dinner positions differ.
  function specialRolls() {
    const tokyo = special('Tokyo', 'tokyo-roll-8-pcs',
      'Spicy tuna and avocado topped with tuna, eel sauce and wasabi sauce.', 'Raw');
    const hotGirl = special('Hot Girl', 'hot-girl-roll-dark-plate-8-pcs',
      'Shrimp tempura and mango topped with spicy tuna and chef’s special sauce.', 'Raw');
    const orlando = special('Orlando', 'orlando-roll-dark-plate-8-pcs',
      'Shrimp tempura topped with salmon and avocado, with eel sauce and spicy mayo.', 'Raw');
    const mtFuji = special('Mt Fuji', 'mt-fuji-roll-8-pcs',
      'Steamed shrimp, smoked salmon and avocado topped with krabmeat and spicy mayo.', 'Raw');
    const dynamite = special('Dynamite', 'dynamite-roll-8-pcs',
      'Spicy krab, cream cheese and cucumber topped with salmon and avocado, with eel and wasabi sauces.', 'Raw');
    const tiger = special('Tiger', 'tiger-roll-8-pcs',
      'Shrimp tempura and krabmeat topped with spicy tuna, avocado and eel sauce.', 'Raw');
    const rainbow = special('Rainbow', 'rainbow-roll-8-pcs',
      'Krabmeat, avocado and cucumber topped with tuna, salmon and white fish.', 'Raw');
    const ucf = special('UCF', 'ucf-roll-8-pcs',
      'Shrimp tempura, krabmeat and cream cheese in soy paper with eel sauce and spicy mayo.');
    const snowWhite = special('Snow White', 'snow-white-roll-8-pcs',
      'Chicken tempura and cream cheese topped with krabmeat and spicy mayo.');
    const godzilla = special('Godzilla', 'long-plates/godzilla-roll-5-pcs', 'Spicy krab, cream cheese and jalapeño, deep fried and served with ' +
      (dinner ? 'spicy mayo and eel sauce.' : 'chef’s special sauce.'), 'Deep fried', 5);
    const monster = special('Monster', 'monster-roll-5-pcs',
      'Steamed shrimp, krabmeat, cream cheese and avocado in soy paper, deep fried with eel sauce and spicy mayo.', 'Deep fried', 5);
    const aj = special('AJ', 'aj-roll-8-pcs',
      'Shrimp tempura topped with spicy krab and eel sauce.');
    const firecracker = special('Firecracker', 'firecracker-roll-5-pcs',
      'White fish, jalapeño and cream cheese, deep fried with eel sauce and spicy mayo.', 'Raw · Deep fried', 5);

    return dinner ? [
      rainbow,
      special('Red Dragon', 'red-dragon-roll-8-pcs',
        'Shrimp tempura, cucumber and avocado topped with tuna, eel sauce and spicy mayo.', 'Raw'),
      special('Amazing', 'amazing-roll-dark-plate-8-pcs',
        'Spicy crawfish, avocado and mango topped with spicy tuna and sweet chili sauce.', 'Raw'),
      tokyo,
      special('Honeymoon', 'honeymoon-roll-dark-plate-8-pcs',
        'Spicy salmon topped with tuna, salmon and avocado, with spicy mayo and wasabi mayo.', 'Raw'),
      special('Salmon Lover', 'salmon-lover-roll-8-pcs',
        'Spicy salmon, krabmeat and cucumber topped with salmon, crunch and spicy mayo.', 'Raw'),
      special('Naruto', 'naruto-roll-5-pcs',
        'Salmon, tuna, yellowtail, krabmeat and avocado wrapped in thinly sliced cucumber with ponzu sauce.', 'Raw', 5),
      special('Surf and Turf', 'surf-and-turf-roll-8-pcs',
        'Shrimp tempura and asparagus topped with medium-rare steak and eel sauce.', 'Raw'),
      special('Sweet Mango', 'sweet-mango-roll-8-pcs',
        'Shrimp tempura and cucumber topped with sliced mango and mango sauce.'),
      orlando, tiger,
      special('Rollins', 'rollins-roll-8-pcs',
        'Eel and mango topped with spicy krab, eel sauce and spicy mayo.'),
      ucf,
      item('Rock N Roll', 'long-plates/rock-n-roll-8-pcs', '8 pcs',
        'Shrimp tempura, spicy krabmeat and avocado in soy paper with eel sauce and spicy mayo.'),
      special('Crazy Dragon', 'crazy-dragon-roll-8-pcs',
        'Shrimp tempura and seaweed salad topped with eel and avocado, with eel sauce and spicy mayo.'),
      snowWhite, monster, godzilla,
      hotGirl, aj,
      special('First Kiss', 'first-kiss-roll-8-pcs',
        'Half salmon over shrimp tempura, half tuna over eel and avocado. Served with eel sauce and spicy mayo.', 'Raw'),
      dynamite, mtFuji,
      special('Sunshine', 'sunshine-roll-8-pcs',
        'Spicy krab and jalapeño topped with salmon and spicy mayo.', 'Raw'),
      special('Four Season', 'four-season-roll-5-pcs',
        'Fresh salmon, tuna, white fish and cream cheese, deep fried with eel sauce and spicy mayo.', 'Raw · Deep fried', 5),
      special('King of the Sea', 'king-of-the-sea-roll-8-pcs',
        'Tuna, salmon and avocado topped with yellowtail and fresh jalapeño, with Japanese yuzu sauce and sriracha.', 'Raw'),
      firecracker
    ] : [
      tokyo,
      special('Temptation', 'temptation-roll-8-pcs',
        'Shrimp tempura and cucumber topped with spicy tuna, spicy mayo and eel sauce.', 'Raw'),
      hotGirl, orlando, mtFuji, dynamite, tiger, rainbow,
      ucf, snowWhite,
      special('Green Dragon', 'green-dragon-roll-8-pcs',
        'Shrimp tempura and cream cheese topped with avocado and eel sauce.'),
      special('Double Crunch', 'double-crunch-roll-8-pcs',
        'Sweet potato tempura and cream cheese topped with spicy krab, eel sauce and spicy mayo.'),
      godzilla, monster, aj,
      special('Dragon', 'dragon-roll-8-pcs',
        'Eel and cucumber topped with sliced avocado and eel sauce.'),
      firecracker
    ];
  }

  function roll(name, photo, desc = '', flags = '', pieces = 6) {
    return item(name + ' Roll', photo, pieces + ' pcs or 1 hand roll', desc, flags);
  }

  function standardRolls() {
    const tunaCucumber = roll('Tuna Cucumber', 'dine-in-v2/tuna-cucumber-roll-6-pcs', '', 'Raw');
    const tunaAvocado = roll('Tuna Avocado', 'dine-in-v2/tuna-avocado-roll-6-pcs', '', 'Raw');
    const salmonAvocado = roll('Salmon Avocado', 'dine-in-v2/salmon-avocado-roll-6-pcs', '', 'Raw');
    const alaska = roll('Alaska', 'dine-in-v2/alaska-roll-6-pcs', 'Salmon, cucumber and avocado.', 'Raw');
    const philadelphia = roll('Philadelphia', 'dine-in-v2/philadelphia-roll-6-pcs', 'Smoked salmon, cream cheese and cucumber.', 'Raw');
    const salmon = roll('Salmon', 'raw-rolls-salmon-roll', '', 'Raw');
    const tuna = roll('Tuna', 'raw-rolls-tuna-roll', '', 'Raw');
    const spicySalmon = roll('Spicy Salmon', 'dine-in-v2/spicy-salmon-roll-6-pcs', '', 'Raw');
    const spicyTuna = roll('Spicy Tuna', 'dine-in-v2/spicy-tuna-roll-6-pcs', '', 'Raw');
    const chickenTempura = roll('Chicken Tempura', 'dine-in-v2/chicken-tempura-roll-5-pcs', '', '', 5);
    const shrimpTempura = roll('Shrimp Tempura', 'dine-in-v2/shrimp-tempura-roll-5-pcs', '', '', 5);
    const crunchyCalifornia = item('Crunchy California Roll', 'long-plates/crunchy-california-roll-8-pcs',
      dinner ? '8 pcs or 1 hand roll' : '8 pcs · Classic only', '', 'Deep fried');
    const avocado = roll('Avocado', 'vegetable-rolls-avocado-roll');
    const cucumber = roll('Cucumber', 'vegetable-rolls-cucumber-roll');
    const sweetPotato = roll('Sweet Potato', 'vegetable-rolls-sweet-potato-roll');
    const avocadoCucumber = roll('Avocado & Cucumber', 'vegetable-rolls-cucumber-and-avocado-roll');
    const asparagus = roll('Asparagus', 'vegetable-rolls-asparagus-roll');
    const japanesePickleRadish = roll('Japanese Pickle Radish', 'vegetable-rolls-japanese-pickle-radish-roll');
    const california = roll('California', 'cooked-rolls-california-roll', 'Krabmeat, cucumber and avocado.');
    const crunchy = roll('Crunchy', 'dine-in-v2/crunchy-roll-6-pcs', 'Krabmeat, avocado and crunch.');
    const salmonSkin = roll('Salmon Skin', 'dine-in-v2/salmon-skin-roll-6-pcs');
    const spicyKrabmeat = roll('Spicy Krabmeat', 'cooked-rolls-spicy-crab-roll');
    const krabmeat = roll('Krabmeat', 'dine-in-v2/krabmeat-roll-6-pcs');

    return dinner ? [
      california, avocado, cucumber, crunchy, avocadoCucumber, roll('Mango Avocado', 'dine-in-v2/mango-avocado-roll-6-pcs'), sweetPotato,
      asparagus, japanesePickleRadish,
      tunaAvocado, salmonSkin, tunaCucumber, tuna, salmon, spicyTuna, spicySalmon, alaska,
      philadelphia, krabmeat, roll('Spider', 'dine-in-v2/spider-roll-6-pcs'),
      roll('Krabmeat Cheese', 'dine-in-v2/krabmeat-cheese-roll-6-pcs'), crunchyCalifornia, salmonAvocado, spicyKrabmeat, chickenTempura,
      shrimpTempura
    ] : [
      tunaCucumber, tunaAvocado, salmonAvocado, alaska, philadelphia, salmon, tuna, spicySalmon,
      spicyTuna, chickenTempura, shrimpTempura, crunchyCalifornia,
      avocado, cucumber, sweetPotato, avocadoCucumber, asparagus, japanesePickleRadish, california,
      crunchy,
      roll('Boston', 'cooked-rolls-boston-roll', 'Steamed shrimp, cucumber, avocado and mayo.'),
      salmonSkin, spicyKrabmeat, krabmeat
    ];
  }

  function pieces(style) {
    function piece(name, filename, raw = false) {
      // Both original sashimi roe photos already show a single serving.
      const shared = style === 'sashimi' && ['smelt-roe-masago', 'salmon-roe-ikura'].includes(filename);
      const folder = shared ? '' : 'dine-in-v2/';
      return item(name, filename && folder + style + '-' + filename, '1 pc', '', raw ? 'Raw' : '');
    }
    const sushi = style === 'sushi';
    const tuna = piece('Tuna', sushi ? 'tuna-maguro' : 'tuna', true);
    const salmon = piece('Salmon', sushi ? 'salmon-sake' : 'salmon', true);
    const yellowtail = piece('Yellowtail', sushi ? 'yellowtail-hamachi' : 'yellowtail', true);
    const whiteTuna = piece('White Tuna (Escolar)', 'white-tuna-escolar', true);
    const tilapia = piece('Tilapia (Tai)', 'tilapia-tai', true);
    const spicyTuna = piece('Spicy Tuna', sushi ? 'spicy-tuna-gunkan' : 'spicy-tuna-on-cucumber', true);
    const avocado = piece('Avocado', sushi ? 'avocado' : 'avocado-leaf-stone-plate');
    const shrimp = piece('Shrimp', sushi ? 'shrimp-ebi' : 'shrimp');
    const eel = piece('Eel', 'eel-unagi');
    const beanCurd = piece('Bean Curd (Tofu Skin)', 'bean-curd-inari');
    const tamago = piece('Tamago (Sweet Egg)', 'egg-tamago');
    const krabmeat = piece('Krabmeat (Kani)', 'crab-stick-kani');

    return dinner ? [
      tuna, salmon, yellowtail, whiteTuna, tilapia,
      piece('Fish Egg (Masago)', 'smelt-roe-masago', true), spicyTuna, piece('Spicy Salmon', sushi ? 'spicy-salmon-gunkan' : 'spicy-salmon-on-cucumber', true),
      piece('Surf Clam', sushi ? 'surf-clam-akagai' : 'surf-clam', true),
      piece('Scallop', sushi ? 'scallop-hotatekai' : 'scallop', true),
      piece('Octopus', 'octopus-tako', true),
      piece('Mackerel', sushi ? 'mackerel-saba' : 'mackerel', true),
      piece('Smoked Salmon', 'smoked-salmon', true),
      piece('Squid', sushi ? 'squid-ika' : 'squid', true),
      piece('Salmon Roe (Ikura)', 'salmon-roe-ikura', true),
      piece('Sweet Shrimp', sushi ? 'sweet-shrimp-amaebi' : 'sweet-shrimp', true),
      avocado, eel, krabmeat, shrimp, tamago, beanCurd
    ] : [
      tuna, salmon, yellowtail, whiteTuna, tilapia, spicyTuna, avocado,
      shrimp, eel, beanCurd, tamago, krabmeat, piece('Spicy Kani', '')
    ];
  }

  function appetizers() {
    const edamame = item('Edamame', 'dine-in-v2/edamame-dark-dish');
    const spicyEdamame = item('Spicy Edamame', 'dine-in-v2/spicy-edamame-dark-dish');
    const goldenBun = item('Golden Bun', 'dine-in-v2/golden-bun-2-pcs', '2 pcs');
    const tunaTataki = item('Tuna Tataki', 'dine-in-v2/tuna-tataki-light-plate-2-pcs', '2 pcs', '', 'Raw');
    const pepperTuna = item('Pepper Tuna', 'dine-in-v2/pepper-tuna-microgreens-2-pcs', '2 pcs', '', 'Raw');
    const springRoll = item('Spring Roll', 'dine-in-v2/spring-roll-2-pcs', '2 pcs');
    const gyoza = item('Gyoza', 'dine-in-v2/gyoza-dark-plate-4-pcs', '4 pcs');
    const shumai = item('Shumai', 'dine-in-v2/shumai-3-pcs', '3 pcs');
    const sesameBalls = item('Sesame Balls', 'dine-in-v2/sesame-balls-2-pcs', '2 pcs');

    return dinner ? [
      edamame, spicyEdamame, springRoll,
      item('Fried Calamari', 'dine-in-v2/fried-calamari-parsley-4-pcs', '4 pcs'), shumai, gyoza, goldenBun,
      item('Salmon Tartar', 'dine-in-v2/salmon-tartar', '2 oz', '', 'Raw'),
      item('Tuna Tartar', 'dine-in-v2/tuna-tartar', '2 oz', '', 'Raw'),
      item('Yellowtail Jalapeño', 'dine-in-v2/yellowtail-jalapeno-dark-plate-2-pcs', '2 pcs', '', 'Raw'),
      item('Salmon Mango', 'dine-in-v2/salmon-mango-microgreens-2-pcs', '2 pcs', '', 'Raw'), tunaTataki,
      pepperTuna, item('White Tuna (Escolar) Jalapeño', 'dine-in-v2/white-tuna-jalapeno-dark-plate-2-pcs', '2 pcs', '', 'Raw'),
      item('Green Mussel', 'dine-in-v2/green-mussel-2-pcs', '2 pcs'),
      item('Creamy Shrimp', 'dine-in-v2/creamy-shrimp-4-pcs', '4 pcs'), sesameBalls,
      item('Takoyaki (Octopus Ball)', 'dine-in-v2/takoyaki-dark-plate-2-pcs', '2 pcs')
    ] : [
      edamame, spicyEdamame, goldenBun, tunaTataki, pepperTuna,
      springRoll, gyoza, shumai, sesameBalls
    ];
  }

  function soupsAndSalads() {
    const misoSoup = item('Miso Soup', 'soup-miso-soup');
    const clearSoup = item('Clear Soup', 'dine-in-v2/clear-soup-full-bowl');
    const houseSalad = item('House Salad', 'dine-in-v2/house-salad-lettuce-carrot-red-cabbage');
    const avocadoSalad = item('Avocado Salad', 'dine-in-v2/avocado-salad-dark-bowl');
    const spicyKaniSalad = item('Spicy Kani Salad', 'dine-in-v2/spicy-kani-salad-dark-bowl');
    const seaweedSalad = item('Seaweed Salad', 'dine-in-v2/seaweed-salad-dark-bowl');
    const salmonSkinSalad = item('Salmon Skin Salad', 'dine-in-v2/salmon-skin-salad-full-bowl');
    const cucumberSalad = item('Cucumber Salad', 'dine-in-v2/cucumber-salad-dark-dish');

    return dinner ? [
      misoSoup, clearSoup, houseSalad, cucumberSalad,
      seaweedSalad, avocadoSalad, salmonSkinSalad, spicyKaniSalad
    ] : [
      misoSoup, clearSoup, houseSalad, avocadoSalad, spicyKaniSalad,
      seaweedSalad, salmonSkinSalad, cucumberSalad
    ];
  }

  function hibachi() {
    const chicken = item('Chicken Hibachi', 'dine-in-v2/chicken-hibachi-dark-plate');
    const shrimp = item('Shrimp Hibachi', 'dine-in-v2/shrimp-hibachi-dark-plate');
    const vegetables = item('Vegetable Hibachi', 'dine-in-v2/vegetable-hibachi-dark-plate', '', 'Broccoli, carrot, onion and zucchini.');
    if (!dinner) return [chicken, shrimp, vegetables];
    return [
      chicken, item('Salmon Hibachi', 'dine-in-v2/salmon-hibachi-dark-plate'), shrimp,
      item('Steak Hibachi', 'dine-in-v2/steak-hibachi-dark-plate'), vegetables
    ];
  }

  function friedRice() {
    const chicken = item('Chicken Fried Rice', 'dine-in-v2/chicken-fried-rice');
    const shrimp = item('Shrimp Fried Rice', 'dine-in-v2/shrimp-fried-rice');
    const steak = item('Steak Fried Rice', 'dine-in-v2/steak-fried-rice-dark-plate');
    const vegetables = item('Vegetable Fried Rice', 'dine-in-v2/vegetable-fried-rice', '', 'Broccoli, carrot, zucchini and cabbage.');
    if (!dinner) return [chicken, shrimp, steak, vegetables];
    return [
      shrimp, chicken, steak, item('Combo Fried Rice', 'dine-in-v2/combo-fried-rice'),
      item('Pineapple Fried Rice', 'dine-in-v2/pineapple-fried-rice'), vegetables
    ];
  }

  function noodles(type) {
    const options = dinner ? ['Steak', 'Shrimp', 'Chicken', 'Combo', 'Vegetable'] : ['Chicken', 'Shrimp', 'Steak', 'Vegetable'];
    return options.map(option => {
      const name = option + ' ' + type;
      const photo = 'dine-in-v2/' + name.toLowerCase().replace(' ', '-');
      return item(name, photo, '', option === 'Vegetable' ? 'Broccoli, carrot, zucchini and cabbage.' : '');
    });
  }

  const kids = [item('Chicken Nuggets', 'dine-in-v2/chicken-nuggets-2-pcs', '2 pcs'), item('French Fries', 'kids-menu-french-fries')];
  if (dinner) kids.push(item('Chicken Katsu', 'katsu-chicken-katsu'));
  const iceCream = item('Ice Cream', 'dessert-ice-cream', '', 'Vanilla, chocolate or strawberry.');
  const dessert = { id: 'dessert', title: 'Dessert', items: dinner ? [
    item('Fried Banana', 'dine-in-v2/fried-banana-4-pcs', '4 pcs'),
    item('Fried Oreo', 'dine-in-v2/fried-oreo-whipped-cream-2-pcs', '2 pcs'),
    item('Fried Cheesecake', 'dine-in-v2/fried-cheesecake'), iceCream
  ] : [iceCream] };

  // The lunch ice cream is beside Kids' favorites. Dinner desserts follow the kitchen.
  const sections = [
    { id: 'soups', title: 'Soup & salad', items: soupsAndSalads() },
    { id: 'starters', title: 'Appetizers', items: appetizers() },
    { id: 'sushi', group: dinner ? 'Sushi & sashimi' : 'Sushi', title: 'Sushi', note: '1 piece per order, served over rice.', items: pieces('sushi') }
  ];
  if (dinner) {
    sections.push({ id: 'sashimi', group: 'Sushi & sashimi', title: 'Sashimi', note: '1 piece per order, without rice.', items: pieces('sashimi') });
  }
  sections.push(
    { id: 'rolls', group: 'Rolls', title: dinner ? 'Regular rolls & hand rolls' : 'Classic rolls & hand rolls',
      note: 'Choose a cut roll or a single cone-style hand roll unless noted.', items: standardRolls() },
    { id: 'kids', title: 'Kids’ favorites', items: kids }
  );
  if (!dinner) sections.push(dessert);
  sections.push(
    { id: 'drinks', title: 'Drinks', items: [
      'Coke', 'Diet Coke', 'Coke Zero', 'Sprite', 'Fanta', 'Pink Lemonade', 'Sweet Tea', 'Unsweet Tea', 'Hot Tea'
    ].map(name => item(name, 'drinks-' + name.toLowerCase().replace(' ', '-'))) },
    { id: 'special', title: 'Special rolls', note: 'Portions per order · Tap a dish for details.', items: specialRolls() },
    { id: 'hibachi', group: 'Kitchen', title: 'Hibachi', note: 'No side of rice or vegetables included.', items: hibachi() },
    { id: 'tempura', group: 'Kitchen', title: 'Tempura', items: [
      item('Chicken Tempura', 'apps-kitchen-chicken-tempura-appetizer'),
      item('Shrimp Tempura', 'long-plates/shrimp-tempura'),
      item('Kani (Krabmeat) Tempura', 'apps-kitchen-crab-stick-tempura'),
      item('Vegetable Tempura', 'dine-in-v2/vegetable-tempura-dark-plate', '', 'Onion, broccoli, sweet potato, zucchini and mushroom.')
    ] },
    { id: 'fried-rice', group: 'Kitchen', title: 'Fried rice', items: friedRice() },
    { id: 'udon', group: 'Kitchen', title: 'Stir-fried udon noodles', items: noodles('Udon') },
    { id: 'soba', group: 'Kitchen', title: 'Stir-fried soba noodles', items: noodles('Soba') }
  );
  if (dinner) sections.push(dessert);
  return sections;
};
