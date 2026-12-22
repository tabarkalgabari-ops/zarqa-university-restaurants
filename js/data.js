/* =========================================================
   Zarqa University campus food data — transcribed from the
   real menu photos in assets/menus (prices in JD).
   Edit this file to update prices / add outlets.
   ========================================================= */
(function () {
  // option label sets for items with more than one price
  const OPTS = {
    sm:  { ar: ['ساندويش', 'وجبة'], en: ['Sandwich', 'Meal'] },
    ml:  { ar: ['وسط', 'كبير'], en: ['Medium', 'Large'] },
    rl:  { ar: ['عادي', 'كبير'], en: ['Regular', 'Large'] },
    sml: { ar: ['صغير', 'وسط', 'كبير'], en: ['Small', 'Medium', 'Large'] },
    sd:  { ar: ['سنجل', 'دبل'], en: ['Single', 'Double'] },
    wm:  { ar: ['مع ماء', 'مع حليب'], en: ['With water', 'With milk'] },
  };

  const CATEGORIES = [
    { id: 'all',        emoji: '🍽️', ar: 'الكل',        en: 'All' },
    { id: 'breakfast',  emoji: '🥪', ar: 'فطور',        en: 'Breakfast' },
    { id: 'sandwiches', emoji: '🌯', ar: 'سندويشات',    en: 'Sandwiches' },
    { id: 'burgers',    emoji: '🍔', ar: 'برجر',        en: 'Burgers' },
    { id: 'shawarma',   emoji: '🥙', ar: 'شاورما',      en: 'Shawarma' },
    { id: 'fries',      emoji: '🍟', ar: 'بطاطا',       en: 'Fries' },
    { id: 'salads',     emoji: '🥗', ar: 'سلطات',       en: 'Salads' },
    { id: 'coffee',     emoji: '☕', ar: 'قهوة',        en: 'Coffee' },
    { id: 'hot',        emoji: '🍵', ar: 'مشروبات ساخنة', en: 'Hot drinks' },
    { id: 'cold',       emoji: '🧋', ar: 'مشروبات باردة', en: 'Cold drinks' },
    { id: 'desserts',   emoji: '🍰', ar: 'حلويات',      en: 'Desserts' },
    { id: 'bakery',     emoji: '🥐', ar: 'معجنات',      en: 'Bakery' },
  ];

  // item tuple: [nameAr, nameEn, price | [p1, p2, p3], extra?]
  // extra: { kcal, desc:{ar,en}, popular:true }
  const OUTLETS = [
    {
      id: 'snack-corner', emoji: '🍔', color: '#EA4335',
      name: { ar: 'كافتيريا الاقتصاد', en: 'Economics Cafeteria' },
      tagline: { ar: 'صاج وفرنسي، برجر، فرايز وسندويشات فطور', en: 'Saj & French bread, burgers, fries & breakfast' },
      location: { ar: 'كلية الاقتصاد والعلوم الإدارية', en: 'Faculty of Economics' },
      hours: [7.5, 16], prep: 10, photos: ['menu00.jpg'],
      sections: [
        { ar: 'السناكات (صاج / فرنسي)', en: 'Snacks (Saj / French)', cat: 'sandwiches', emoji: '🌯', opt: 'sm', items: [
          ['زنجر', 'Zinger', [1.75, 2.5], { popular: true }],
          ['زنجريتو', 'Zingerito', [2, 2.75]],
          ['زنجر بالكريمة', 'Creamy Zinger', [2, 2.75]],
          ['كوردن بلو', 'Cordon Bleu', [1.9, 2.75]],
          ['سكالوب', 'Chicken Escalope', [1.5, 2.5]],
          ['فاهيتا', 'Chicken Fajita', [1.75, 2.5]],
          ['مكسيكي', 'Mexican Chicken', [1.75, 2.5]],
          ['دجاج بالكريمة', 'Creamy Chicken', [1.75, 2.5]],
          ['هوت دوج', 'Hot Dog', [1.5, 2.5]],
        ] },
        { ar: 'برجر', en: 'Burgers', cat: 'burgers', emoji: '🍔', opt: 'sm', items: [
          ['برجر باربكيو', 'BBQ Burger', [2, 3], { popular: true }],
          ['برجر كلاسيك', 'Classic Burger', [2, 3]],
          ['برجر ماشروم', 'Mushroom Burger', [2, 3]],
          ['تشيكن بريست', 'Chicken Breast Burger', [2, 3]],
        ] },
        { ar: 'فرايز', en: 'Fries', cat: 'fries', emoji: '🍟', items: [
          ['فرايز تشكن', 'Chicken Fries', 2.5],
          ['هوت دوج فرايز', 'Hot Dog Fries', 2],
          ['كاسة بطاطا + جبنة', 'Fries Cup with Cheese', 1],
          ['بطاطا ويدجز', 'Potato Wedges', 1.5],
        ] },
        { ar: 'سندويشات فطور', en: 'Breakfast Sandwiches', cat: 'breakfast', emoji: '🥪', items: [
          ['بطاطا فرنسي', 'French Fries Sandwich', 1],
          ['بطاطا تورتيلا', 'Fries Tortilla Wrap', 1],
          ['جبنة صفراء', 'Yellow Cheese', 1],
          ['زيتون كشكوان', 'Olives & Kashkaval', 1.25],
          ['مكس أجبان', 'Mixed Cheese', 1.5],
          ['حلوم', 'Halloumi', 1.25],
          ['تيركي', 'Turkey', 1.5],
          ['سنيورة + لبنة', 'Mortadella & Labneh', 0.75, { popular: true }],
        ] },
      ],
    },
    {
      id: 'chicken-house', emoji: '🌯', color: '#FBBC04',
      name: { ar: 'كافتيريا المركزي', en: 'Central Cafeteria' },
      tagline: { ar: 'شيش طاووق، تندوري، زنجر وسندويشات أجبان', en: 'Shish tawook, tandoori, zinger & cheese sandwiches' },
      location: { ar: 'المبنى المركزي', en: 'Central building' },
      hours: [8, 16], prep: 10, photos: ['menu12.jpg'],
      sections: [
        { ar: 'سندويشات ووجبات', en: 'Sandwiches & Meals', cat: 'sandwiches', emoji: '🌯', opt: 'sm', items: [
          ['إيطالي', 'Italian Chicken', [1.75, 2.75]],
          ['شاورما إيطالي', 'Italian Shawarma', [1.75, 2.75]],
          ['مكسيكي', 'Mexican Chicken', [1.5, 2.5]],
          ['فاهيتا', 'Fajita', [1.75, 2.75]],
          ['شيش طاووق', 'Shish Tawook', [1.9, 2.75], { popular: true }],
          ['دجاج بالفطر', 'Chicken with Mushrooms', [1.75, 2.75]],
          ['دجاج كاري', 'Curry Chicken', [1.75, 2.75]],
          ['دجاج تندوري', 'Tandoori Chicken', [1.75, 2.5]],
          ['زنجر', 'Zinger', [1.75, 2.75]],
          ['سكالوب', 'Chicken Escalope', [1.75, 2.5]],
          ['برغر لحمة', 'Beef Burger', [1.75, 2.5]],
          ['كوردن بلو', 'Cordon Bleu', [1.9, 2.75]],
          ['هوت دوج', 'Hot Dog', [1.5, 2.5]],
          ['زنجر بالكريمة', 'Creamy Zinger', [2, 3]],
          ['زنجريتو', 'Zingerito', [2, 2.75]],
          ['برغريتو', 'Burgerito', [2, 2.75]],
          ['تشكن بافلو', 'Buffalo Chicken', [2, 2.75]],
          ['دجاج بالكريمة', 'Creamy Chicken', [2, 2.75]],
        ] },
        { ar: 'بطاطا وسندويشات أجبان', en: 'Fries & Cheese Sandwiches', cat: 'breakfast', emoji: '🧀', items: [
          ['علبة بطاطا + جبنة', 'Fries Box with Cheese', 1],
          ['سندويش بطاطا + جبنة', 'Fries & Cheese Sandwich', 1],
          ['كشكوان', 'Kashkaval Cheese', 1],
          ['جبنة صفراء', 'Yellow Cheese', 1],
          ['حلوم', 'Halloumi', 1.25],
          ['مكس أجبان', 'Mixed Cheese', 1.5],
          ['سنيورة مع لبنة', 'Mortadella with Labneh', 0.8],
          ['تيركي', 'Smoked Turkey', 1.25],
          ['تيركي + كشكوان', 'Turkey & Kashkaval', 1.5],
        ] },
      ],
    },
    {
      id: 'shawarma', emoji: '🥙', color: '#EA4335',
      name: { ar: 'بيت الشاورما', en: 'Shawarma House' },
      tagline: { ar: 'شاورما، برجر، كرسبي والأوفر دوز', en: 'Shawarma, burgers, crispy & the Overdose' },
      location: { ar: 'قرب المدرج الرئيسي', en: 'Near the main auditorium' },
      hours: [9, 17], prep: 8, photos: ['menu32.jpg'],
      sections: [
        { ar: 'الشاورما', en: 'Shawarma', cat: 'shawarma', emoji: '🥙', items: [
          ['ساندويش شاورما', 'Shawarma Sandwich', 1.5, { popular: true }],
          ['وجبة شاورما عادي', 'Regular Shawarma Meal', 2.5],
          ['وجبة شاورما سوبر', 'Super Shawarma Meal', 3.5],
          ['وجبة شاورما دبل', 'Double Shawarma Meal', 4.25],
        ] },
        { ar: 'برجر وسناكات', en: 'Burgers & Snacks', cat: 'burgers', emoji: '🍔', items: [
          ['برغر كلاسيك', 'Classic Burger', 2.25],
          ['برغر ماشروم', 'Mushroom Burger', 2.25],
          ['كرسبي', 'Crispy Chicken', 2.25],
          ['هوت دوج', 'Hot Dog', 2],
          ['علبة بطاطا', 'Box of Fries', 1],
        ] },
        { ar: 'العرض الخاص', en: 'Special', cat: 'sandwiches', emoji: '🔥', items: [
          ['الأوفر دوز', 'The Overdose', 2.25, { popular: true, desc: {
            ar: 'زنجر مع شرائح الشاورما، صوص الباربكيو، جبنة الشيدر والمايونيز الخاص',
            en: 'Zinger with shawarma slices, BBQ sauce, cheddar and special mayo' } }],
        ] },
      ],
    },
    {
      id: 'potato-lab', emoji: '🍟', color: '#FBBC04',
      name: { ar: 'بوتيتو لاب', en: 'Potato Lab' },
      tagline: { ar: 'قراطيس بطاطا، فرايز محمّل وكومبو', en: 'Fry cones, loaded fries & combos' },
      location: { ar: 'الكافتيريا الرئيسية', en: 'Main cafeteria' },
      hours: [9, 17], prep: 12, photos: ['menu06.jpg', 'menu13.jpg', 'menu20.jpg', 'menu24.jpg'],
      sections: [
        { ar: 'منيو الكومبو', en: 'Combo Menu', cat: 'fries', emoji: '🥤', items: [
          ['ستيك كومبو', 'Steak Combo', 3.5, { popular: true }],
          ['بوفالو تشكن كومبو', 'Buffalo Chicken Combo', 3.5],
          ['زنجر كومبو', 'Zinger Combo', 3.5],
        ] },
        { ar: 'فرايز محمّل', en: 'Loaded Fries', cat: 'fries', emoji: '🍟', opt: 'sml', items: [
          ['فرايز كريمة الدجاج والفطر', 'Chicken Mushroom Fries', [2.5, 3.5, 5]],
          ['فرايز باستا', 'Chicken Pasta Fries', [2, 3, 4]],
          ['بطاطا وبيبروني', 'Potato & Pepperoni Fries', [2.5, 3.5, 5]],
          ['فرايز ستيك لحم', 'Beef Steak Fries', [2.5, 3.5, 5], { popular: true }],
          ['فرايز بوفالو دجاج', 'Buffalo Chicken Fries', [2.5, 3.5, 5]],
          ['فرايز زنجر', 'Zinger Fries', [2.5, 3.5, 5]],
          ['تشكن باستا فرايز', 'Zinger Pasta Fries', [2.5, 3.5, 5]],
        ] },
        { ar: 'قرطوس البطاطا', en: 'Fry Cones', cat: 'fries', emoji: '🍟', items: [
          ['بطاطا كرنكل', 'Crinkle Fries', 1.5],
          ['بطاطا كروكيت', 'Croquettes', 1.5],
          ['بطاطا كرات', 'Potato Balls', 1.5],
          ['بطاطا حلوة', 'Sweet Potato Fries', 1.5],
          ['بطاطا وافل', 'Waffle Fries', 1.5],
          ['بطاطا ويدجز', 'Wedges', 1.5],
          ['بطاطا كيرلي', 'Curly Fries', 2],
          ['هاش براون (5 حبات)', 'Hash Brown (5 pcs)', 2],
          ['موزاريلا ستيك (5 حبات)', 'Mozzarella Sticks (5 pcs)', 2],
          ['حلقات بصل', 'Onion Rings', 1.5],
        ] },
        { ar: 'قرطوس النكهات', en: 'Flavored Cones', cat: 'fries', emoji: '🌶️', items: [
          ['بطاطا بالجبنة', 'Cheese Fries', 1.5],
          ['بطاطا بالباربكيو', 'BBQ Fries', 1.5],
          ['بطاطا بالشطة', 'Chili Fries', 1.5],
        ] },
      ],
    },
    {
      id: 'fresh-salad', emoji: '🥗', color: '#34A853',
      name: { ar: 'فريش سلاد', en: 'Fresh Salad' },
      tagline: { ar: 'سلطات طازجة صحية مع السعرات الحرارية', en: 'Fresh healthy salads with calorie info' },
      location: { ar: 'الكافتيريا الرئيسية', en: 'Main cafeteria' },
      hours: [8, 15], prep: 7, healthy: true,
      photos: ['menu09.jpg', 'menu25.jpg', 'menu26.jpg', 'menu29.jpg', 'menu02.jpg', 'menu03.jpg', 'menu14.jpg', 'menu17.jpg', 'menu18.jpg', 'menu21.jpg', 'menu23.jpg'],
      sections: [
        { ar: 'السلطات', en: 'Salads', cat: 'salads', emoji: '🥗', opt: 'rl', items: [
          ['سلطة سيزر', 'Caesar Salad', [2, 3], { kcal: 420, popular: true }],
          ['سلطة شاورما', 'Shawarma Salad', [2, 3], { kcal: 360 }],
          ['سلطة ناتشوز', 'Nachos Salad', [2, 3], { kcal: 260 }],
          ['سلطة جرجير بالفراولة', 'Arugula & Strawberry Salad', [2, 3], { kcal: 230 }],
          ['سلطة شمندر', 'Beetroot Salad', [2, 3], { kcal: 230, desc: { ar: 'رمان، شمندر، جوز، جرجير', en: 'Pomegranate, beetroot, walnuts, rocket' } }],
          ['تبولة شمندر', 'Beetroot Tabbouleh', [2, 3], { kcal: 240, desc: { ar: 'جبنة فيتا، شمندر، برغل، رمان، خس، بقدونس', en: 'Feta, beet, bulgur, pomegranate, lettuce, parsley' } }],
          ['سلطة يونانية', 'Greek Salad', [2, 3]],
          ['سلطة بوملي', 'Pomelo Salad', [2, 3], { desc: { ar: 'ذرة، فطر، بوملي، رمان، خس', en: 'Corn, mushroom, pomelo, pomegranate, lettuce' } }],
          ['سلطة شمندر بالرمان', 'Beetroot & Pomegranate Salad', [2, 3], { desc: { ar: 'جرجير، شمندر، ذرة، جوز', en: 'Arugula, beet, corn, walnuts' } }],
          ['سلطة البرغل بالحلوم', 'Bulgur & Halloumi Salad', [2, 3]],
          ['سلطة المعكرونة بصوص الليمون', 'Pasta Salad with Lemon Sauce', [2, 3], { kcal: 440 }],
        ] },
      ],
    },
    {
      id: 'orbit', emoji: '🧋', color: '#4285F4',
      name: { ar: 'أوربت', en: 'Orbit' },
      tagline: { ar: 'بابل تي، شيك، لاتيه مثلج وموهيتو', en: 'Bubble tea, shakes, iced lattes & mojitos' },
      location: { ar: 'مبنى النشاطات الطلابية', en: 'Student activities building' },
      hours: [8, 17], prep: 6,
      photos: ['menu01.jpg', 'menu07.jpg', 'menu08.jpg', 'menu10.jpg', 'menu15.jpg', 'menu33.jpg'],
      sections: [
        { ar: 'بابل تي', en: 'Bubble Tea', cat: 'cold', emoji: '🧋', opt: 'ml', items: [
          ['بابل تي كلاسيك', 'Classic Bubble Tea', [2.5, 3], { popular: true }],
          ['بابل تي بطيخ', 'Watermelon Bubble Tea', [2.5, 3]],
          ['بابل تي شمام', 'Honeydew Bubble Tea', [2.5, 3]],
          ['بابل تي تارو', 'Taro Bubble Tea', [2.5, 3]],
          ['بابل تي فراولة', 'Strawberry Bubble Tea', [2.5, 3]],
          ['بابل تي موز', 'Banana Bubble Tea', [2.5, 3]],
          ['بابل تي شوكولاتة', 'Chocolate Bubble Tea', [2.5, 3]],
        ] },
        { ar: 'ميلك شيك', en: 'Milkshakes', cat: 'cold', emoji: '🥤', opt: 'ml', items: [
          ['ميلك شيك أوريو', 'Oreo Milkshake', [2.5, 3], { popular: true }],
          ['ميلك شيك لوتس', 'Lotus Milkshake', [2.5, 3]],
          ['ميلك شيك شوكولاتة', 'Chocolate Milkshake', [2.5, 3]],
          ['ميلك شيك فراولة', 'Strawberry Milkshake', [2.5, 3]],
          ['ميلك شيك إسبريسو', 'Espresso Milkshake', [2.5, 3]],
        ] },
        { ar: 'لاسي', en: 'Lassi', cat: 'cold', emoji: '🥭', opt: 'ml', items: [
          ['لاسي شمام', 'Honeydew Lassi', [2.5, 3]],
          ['لاسي مانجا', 'Mango Lassi', [2.5, 3]],
          ['لاسي فراولة', 'Strawberry Lassi', [2.5, 3]],
          ['لاسي بطيخ', 'Watermelon Lassi', [2.5, 3]],
        ] },
        { ar: 'قائمة الفتنس', en: 'Fitness Menu', cat: 'cold', emoji: '💪', opt: 'wm', items: [
          ['بروتين شيك فانيلا', 'Vanilla Protein Shake', [2.25, 2.75]],
          ['بروتين شيك شوكولاتة', 'Chocolate Protein Shake', [2.25, 2.75]],
        ] },
        { ar: 'لاتيه مثلج سبيشل', en: 'Special Iced Latte', cat: 'coffee', emoji: '🧊', opt: 'ml', items: [
          ['آيس لاتيه أوريو', 'Oreo Iced Latte', [2, 2.5]],
          ['آيس لاتيه لوتس', 'Lotus Iced Latte', [2, 2.5], { popular: true }],
          ['آيس لاتيه فستق', 'Pistachio Iced Latte', [2, 2.5]],
          ['آيس لاتيه نوتيلا', 'Nutella Iced Latte', [2, 2.5]],
        ] },
        { ar: 'آيس لاتيه', en: 'Iced Latte', cat: 'coffee', emoji: '🧊', opt: 'ml', items: [
          ['آيس لاتيه', 'Iced Latte', [2, 2.5]],
          ['سبانش لاتيه مثلج', 'Spanish Iced Latte', [2, 2.5]],
          ['ماتشا لاتيه مثلج', 'Matcha Iced Latte', [2, 2.5]],
          ['لاتيه قرفة مثلج', 'Cinnamon Iced Latte', [2, 2.5]],
        ] },
        { ar: 'قهوة مثلجة', en: 'Iced Coffee', cat: 'coffee', emoji: '🧊', opt: 'ml', items: [
          ['آيس كوفي أوريجينال', 'Original Iced Coffee', [1.5, 2]],
          ['آيس كوفي فانيلا', 'Vanilla Iced Coffee', [1.5, 2]],
          ['آيس كوفي كراميل', 'Caramel Iced Coffee', [1.5, 2]],
          ['آيس كوفي بندق', 'Hazelnut Iced Coffee', [1.5, 2]],
          ['آيس أمريكانو', 'Iced Americano', [1.5, 2]],
          ['آيس شوكولاتة', 'Iced Chocolate', [1.5, 2]],
          ['آيس موكا', 'Iced Mocha', [1.5, 2]],
        ] },
        { ar: 'كابتشينو مثلج', en: 'Iced Cappuccino', cat: 'coffee', emoji: '🧊', opt: 'ml', items: [
          ['كابتشينو مثلج', 'Iced Cappuccino', [1.5, 2]],
          ['كابتشينو فراولة مثلج', 'Iced Strawberry Cappuccino', [1.5, 2]],
          ['كابتشينو بندق مثلج', 'Iced Hazelnut Cappuccino', [1.5, 2]],
          ['كابتشينو فانيلا مثلج', 'Iced Vanilla Cappuccino', [1.5, 2]],
          ['كابتشينو كراميل مثلج', 'Iced Caramel Cappuccino', [1.5, 2]],
        ] },
        { ar: 'قهوة ساخنة', en: 'Hot Coffee', cat: 'coffee', emoji: '☕', opt: 'ml', items: [
          ['كابتشينو', 'Cappuccino', [0.75, 1], { popular: true }],
          ['كابتشينو فراولة', 'Strawberry Cappuccino', [0.75, 1]],
          ['كابتشينو بندق', 'Hazelnut Cappuccino', [0.75, 1]],
          ['كابتشينو فانيلا', 'Vanilla Cappuccino', [0.75, 1]],
          ['كابتشينو كراميل', 'Caramel Cappuccino', [0.75, 1]],
          ['قهوة أمريكية كلاسيك', 'Classic American Coffee', [1, 1.5]],
          ['قهوة أمريكية بندق', 'Hazelnut American Coffee', [1, 1.5]],
          ['قهوة أمريكية فانيلا', 'Vanilla American Coffee', [1, 1.5]],
          ['هوت لاتيه أوريو', 'Oreo Hot Latte', [1.75, 2.5]],
          ['هوت لاتيه لوتس', 'Lotus Hot Latte', [1.75, 2.5]],
          ['هوت لاتيه فستق حلبي', 'Pistachio Hot Latte', [1.75, 2.5]],
          ['هوت لاتيه نوتيلا', 'Nutella Hot Latte', [1.75, 2.5]],
        ] },
        { ar: 'إسبريسو', en: 'Espresso', cat: 'coffee', emoji: '☕', opt: 'sd', items: [
          ['إسبريسو', 'Espresso', [1, 1.5]],
          ['أمريكانو', 'Americano', [1, 1.5]],
        ] },
        { ar: 'آيس تي', en: 'Iced Tea', cat: 'cold', emoji: '🍹', opt: 'ml', items: [
          ['آيس تي ليمون', 'Lemon Iced Tea', [1.5, 2]],
          ['آيس تي خوخ', 'Peach Iced Tea', [1.5, 2]],
          ['آيس تي توت', 'Raspberry Iced Tea', [1.5, 2]],
          ['آيس تي فروت بنش', 'Fruit Punch Iced Tea', [1.5, 2]],
        ] },
        { ar: 'كوكتيلات وعصائر', en: 'Cocktails & Juices', cat: 'cold', emoji: '🍊', opt: 'ml', items: [
          ['ليمون بالنعنع', 'Lemon with Mint', [1.75, 2.25]],
          ['برتقال طازج', 'Fresh Orange', [1.75, 2.25]],
          ['أوربت سيجنتشر', 'Orbit Signature', [2.5, 3]],
          ['كوكتيل فواكه', 'Fruit Cocktail', [2, 2.5]],
          ['حليب موز', 'Banana Milk', [1.75, 2.25]],
          ['موهيتو بوم بوم', 'Boom Boom Mojito', [2, 2.5]],
          ['موهيتو ماتريكس صودا', 'Matrix Soda Mojito', [1.5, 2]],
        ] },
      ],
    },
    {
      id: 'gosta', emoji: '☕', color: '#34A853',
      name: { ar: 'جوستا كوفي', en: 'Gosta Coffee & More' },
      tagline: { ar: 'قهوة مختصة، سموذي، ميلك شيك وموهيتو', en: 'Specialty coffee, smoothies, shakes & mojitos' },
      location: { ar: 'كلية تكنولوجيا المعلومات', en: 'IT faculty' },
      hours: [8, 16], prep: 6, photos: ['menu11.jpg', 'menu22.jpg', 'menu30.jpg', 'menu16.jpg'],
      sections: [
        { ar: 'ساخن', en: 'Hot', cat: 'coffee', emoji: '☕', items: [
          ['إسبريسو', 'Espresso', 1],
          ['أمريكانو', 'Americano', 1],
          ['قهوة تركية', 'Turkish Coffee', 0.6],
          ['مكس جوستا', 'Gosta Mix', 0.75],
          ['لاتيه', 'Latte', 2],
          ['كابتشينو', 'Cappuccino', 2],
          ['موكا', 'Mocha', 2.5],
          ['وايت موكا', 'White Mocha', 2.5],
          ['كراميل مكياتو', 'Caramel Macchiato', 2.5],
          ['سبانش لاتيه', 'Spanish Latte', 2.5, { popular: true }],
          ['هوت شوكليت', 'Hot Chocolate', 1.5],
        ] },
        { ar: 'بارد مع قهوة', en: 'Iced Coffee', cat: 'coffee', emoji: '🧊', items: [
          ['آيس لاتيه', 'Iced Latte', 2],
          ['آيس موكا', 'Iced Mocha', 2.5],
          ['آيس وايت موكا', 'Iced White Mocha', 2.5],
          ['آيس كراميل مكياتو', 'Iced Caramel Macchiato', 2.5],
          ['فرابتشينو كراميل', 'Caramel Frappuccino', 2.5],
          ['آيس سبانش لاتيه', 'Iced Spanish Latte', 2.5],
          ['آيس شيكن جوستا', 'Iced Shaken Gosta', 3, { popular: true }],
        ] },
        { ar: 'بارد بدون قهوة', en: 'Smoothies & Shakes', cat: 'cold', emoji: '🥤', items: [
          ['سموذي باشن فروت', 'Passion Fruit Smoothie', 2],
          ['سموذي مانجا', 'Mango Smoothie', 2],
          ['سموذي مكس بيري', 'Mixed Berry Smoothie', 2],
          ['تشيز كيك شيك (مانجا / بلوبيري)', 'Cheesecake Shake (Mango / Blueberry)', 2.5],
          ['ميلك شيك شوكو بريتزل', 'Choco Pretzel Milkshake', 2.75],
          ['ميلك شيك فواكه', 'Fruit Milkshake', 2.5],
          ['ميلك شيك لوتس', 'Lotus Milkshake', 2.5],
          ['ميلك شيك نوتيلا', 'Nutella Milkshake', 2.5],
        ] },
        { ar: 'موهيتو (حامض / حلو / حلو حامض)', en: 'Mojito (Sour / Sweet / Mixed)', cat: 'cold', emoji: '🍹', items: [
          ['موهيتو مياه غازية', 'Soda Water Mojito', 2],
          ['موهيتو بوم بوم', 'Boom Boom Mojito', 2],
          ['موهيتو كود رد', 'Code Red Mojito', 2.5],
          ['موهيتو ريد بول', 'Red Bull Mojito', 3],
        ] },
      ],
    },
    {
      id: 'cap-coffee', emoji: '🥤', color: '#4285F4',
      name: { ar: 'كاب كوفي بار', en: 'Cap Coffee Bar' },
      tagline: { ar: 'Good people, great coffee', en: 'Good people, great coffee' },
      location: { ar: 'مبنى الإدارة', en: 'Administration building' },
      hours: [8, 16], prep: 6, photos: ['menu19.jpg'],
      sections: [
        { ar: 'قهوة', en: 'Coffee', cat: 'coffee', emoji: '☕', items: [
          ['قهوة أمريكية', 'American Coffee', 1.5],
          ['أمريكانو', 'Americano', 2],
          ['لاتيه (سبانش، كراميل، فانيلا، بندق، آيرش)', 'Latte (Spanish, Caramel, Vanilla, Hazelnut, Irish)', 2.5, { popular: true }],
          ['كابتشينو', 'Cappuccino', 2],
          ['موكا (وايت / دارك)', 'Mocha (White / Dark)', 2.5],
          ['كراميل مكياتو', 'Caramel Macchiato', 2.75],
          ['آيس شيكن كوفي', 'Iced Shaken Coffee', 3],
          ['فرابتشينو', 'Frappuccino', 3],
          ['بيستاشيو لاتيه', 'Pistachio Latte', 3],
        ] },
        { ar: 'بدون قهوة', en: 'Non-Coffee', cat: 'hot', emoji: '🍫', items: [
          ['هوت شوكليت', 'Hot Chocolate', 2],
          ['شوكولاتة بالكراميل المملح', 'Salted Caramel Chocolate', 2],
          ['آيس تي (خوخ / باشن فروت)', 'Iced Tea (Peach / Passion Fruit)', 2],
        ] },
        { ar: 'سموذي وموهيتو', en: 'Smoothie & Mojito', cat: 'cold', emoji: '🍹', items: [
          ['سموذي مانجا وباشن فروت', 'Mango & Passion Fruit Smoothie', 2.5],
          ['موهيتو كلاسيك', 'Classic Mojito', 2],
          ['موهيتو بوم بوم', 'Boom Boom Mojito', 2.5],
          ['موهيتو ريد بول', 'Red Bull Mojito', 3],
        ] },
        { ar: 'إضافات', en: 'Extras', cat: 'coffee', emoji: '➕', items: [
          ['سيرب أو صوص', 'Syrup or Sauce', 0.5],
          ['شوت إسبريسو', 'Espresso Shot', 0.5],
          ['حليب بديل (لوز، جوز هند، خالي الدسم، خالي اللاكتوز)', 'Alt Milk (Almond, Coconut, Skimmed, Lactose-free)', 0.5],
        ] },
      ],
    },
    {
      id: 'marshmallow', emoji: '🍰', color: '#EA4335',
      name: { ar: 'مارشميلو', en: 'Marshmallow' },
      tagline: { ar: 'حلويات، كيك، وافل، سناكات وركن صحي', en: 'Desserts, cakes, waffles, snacks & health corner' },
      location: { ar: 'الكافتيريا الرئيسية', en: 'Main cafeteria' },
      hours: [8, 16], prep: 4, photos: ['menu31.jpg'],
      sections: [
        { ar: 'الحلويات', en: 'Desserts', cat: 'desserts', emoji: '🍮', items: [
          ['تيراميسو', 'Tiramisu', 1.5, { popular: true }],
          ['خشخش', 'Khashkhash', 1.5],
          ['ليزي كيك', 'Lazy Cake', 0.75],
        ] },
        { ar: 'الكيك', en: 'Cakes', cat: 'desserts', emoji: '🍰', items: [
          ['كيكة كرنشي', 'Crunchy Cake', 1.5],
          ['كيكة تركية', 'Turkish Cake', 1.5],
          ['كيكة شامواه', 'Chamois Cake', 1.25],
          ['كيكة نسكافيه', 'Nescafe Cake', 1.25],
          ['تشيز كيك', 'Cheesecake', 1.5],
          ['كيك بولز', 'Cake Balls', 1],
        ] },
        { ar: 'الوافل والمخبوزات', en: 'Waffles & Bakery', cat: 'desserts', emoji: '🧇', items: [
          ['وافل كلاسيك', 'Classic Waffle', 1.25],
          ['وافل مع فواكه', 'Waffle with Fruits', 1.5],
          ['سينابون', 'Cinnabon', 1.5, { popular: true }],
          ['كوكيز', 'Cookies', 1.5],
        ] },
        { ar: 'السناكات', en: 'Snacks', cat: 'desserts', emoji: '🍿', items: [
          ['بوشار صغير', 'Small Popcorn', 0.5],
          ['بوشار كبير', 'Large Popcorn', 1],
          ['ذرة صغير', 'Small Corn Cup', 0.5],
          ['ذرة وسط', 'Medium Corn Cup', 0.75],
          ['ذرة كبير', 'Large Corn Cup', 1],
          ['فراولة وشوكولاتة', 'Strawberries & Chocolate', 1.25],
          ['مارشميلو وشوكولاتة', 'Marshmallow & Chocolate', 0.25],
        ] },
        { ar: 'الركن الصحي', en: 'Health Corner', cat: 'salads', emoji: '🥣', items: [
          ['بودينغ بروتين', 'Protein Pudding', 1.5],
          ['جرانولا 100غ', 'Granola 100g', 1.5],
          ['لبن يوناني', 'Greek Yogurt', 1],
        ] },
      ],
    },
    {
      id: 'kiosk', emoji: '🏪', color: '#34A853',
      name: { ar: 'كشك الجامعة', en: 'Campus Kiosk' },
      tagline: { ar: 'مشروبات ساخنة ومعجنات بأسعار طلابية', en: 'Hot drinks & pastries at student prices' },
      location: { ar: 'الساحة الرئيسية', en: 'Main square' },
      hours: [7, 15], prep: 3, photos: ['menu04.jpg', 'menu05.jpg', 'menu27.jpg'],
      sections: [
        { ar: 'المشروبات الساخنة', en: 'Hot Drinks', cat: 'hot', emoji: '🍵', items: [
          ['شاي', 'Tea', 0.25, { popular: true }],
          ['زهورات', 'Herbal Tea', 0.25],
          ['نسكافيه', 'Nescafe', 0.6],
          ['كابتشينو', 'Cappuccino', 0.6],
          ['هوت شوكليت', 'Hot Chocolate', 0.6],
          ['قهوة', 'Arabic Coffee', 0.6],
          ['شاي كرك', 'Karak Tea', 0.6],
          ['قهوة فرنسية', 'French Coffee', 0.7],
        ] },
        { ar: 'المعجنات', en: 'Pastries', cat: 'bakery', emoji: '🥐', items: [
          ['معجنات', 'Pastries', 0.4, { popular: true }],
          ['بيتزا', 'Pizza Slice', 0.7],
        ] },
      ],
    },
  ];

  // ---- normalise into flat, id'd structures ----
  const items = [];
  OUTLETS.forEach((o) => {
    o.sections.forEach((s, si) => {
      s.id = `${o.id}-s${si}`;
      s.items = s.items.map((t, ii) => {
        const prices = Array.isArray(t[2]) ? t[2] : [t[2]];
        const extra = t[3] || {};
        const it = {
          id: `${o.id}-${si}-${ii}`,
          outletId: o.id,
          sectionId: s.id,
          cat: s.cat,
          emoji: s.emoji,
          name: { ar: t[0], en: t[1] },
          prices,
          opt: prices.length > 1 ? (s.opt || 'rl') : null,
          kcal: extra.kcal || null,
          desc: extra.desc || null,
          popular: !!extra.popular,
        };
        items.push(it);
        return it;
      });
    });
    o.minPrice = Math.min(...o.sections.flatMap((s) => s.items.map((i) => i.prices[0])));
    o.itemCount = o.sections.reduce((n, s) => n + s.items.length, 0);
    o.cats = [...new Set(o.sections.map((s) => s.cat))];
  });

  window.DATA = { OPTS, CATEGORIES, OUTLETS, ITEMS: items };
})();
