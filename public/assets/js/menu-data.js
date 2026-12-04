/* Amazing Sushi AYCE: takeout menu for order.html.

   Copied on 2026-11-27 from the restaurant's Toast online ordering page:
   https://order.toasttab.com/online/new-sushi-kindom-6275-westwood-blvd
   Names, prices and descriptions are the ones shown there. Only spacing,
   capital letters, punctuation and a few grammar slips were tidied, and
   "apps" is written out as "Appetizer".

   Differences from the Toast page:
   - "Drinks" and "NA Beverage" listed the same sodas twice; they are one
     section here, with Hot Tea and Ramune both kept.
   - "Side Sauce" (Sushi/Kitchen Sauce) had no price there and is left out.
   - Salmon Roe (Ikura) was marked out of stock there on that day.

   How to edit:
   - Each section has an "id" (letters and dashes, no spaces), a "group"
     (the link it sits under at the top of the page), a title and its items.
   - Each item needs a name and a price. "desc" is optional.
   - popular: true   adds the yellow Popular tag.
   - soldOut: true   shows "Sold out" instead of the add button.
   - orderName       is the name printed on the order ticket, for dishes that
                     share a name with a dish in another section. */
window.AMAZING_MENU = [
  {
    id: 'apps-kitchen',
    group: 'Appetizers',
    title: 'Appetizers from the kitchen',
    items: [
      { name: 'Edamame', desc: 'Boiled Japanese soybean with salt', price: 5.50 },
      { name: 'Spring Roll (4 pcs)', desc: 'Japanese fried vegetable egg roll', price: 5.50 },
      { name: 'Age Tofu (6 pcs)', desc: 'Lightly fried tofu served with tempura sauce', price: 5.95 },
      { name: 'Shumai (6 pcs)', desc: 'Fried shrimp dumplings', price: 6.50 },
      { name: 'Golden Bun (5 pcs)', desc: 'Fried steamed bun, served with coconut sauce', price: 6.95 },
      { name: 'Spicy Edamame', desc: 'Boiled Japanese mild sweetness of soybean with a fiery sauce', price: 6.95 },
      { name: 'Gyoza (6 pcs)', desc: 'Japanese fried pork dumplings', price: 6.95 },
      { name: 'Vegetable Tempura', orderName: 'Vegetable Tempura (appetizer)', desc: '7 pcs vegetables lightly fried, served with tempura sauce', price: 7.95 },
      { name: 'Fried Calamari', desc: 'Deep fried calamari served with homemade calamari sauce', price: 8.95 },
      { name: 'Shrimp Tempura Appetizer', desc: '2 jumbo shrimp & 5 vegetable lightly fried, served with tempura sauce', price: 8.95 },
      { name: 'Chicken Tempura Appetizer', desc: '2 chicken & 5 vegetable lightly fried, served with tempura sauce', price: 8.95 },
      { name: 'Crab Stick Tempura', price: 8.95 },
      { name: 'Green Mussel (4 pcs)', desc: 'Baked jumbo mussels in shell with creamy sauce', price: 8.95 },
      { name: 'Takoyaki (5 pcs)', desc: 'Combination of melty, soft inside with diced octopus and crispy outer layer, finished with Japanese mayo, eel sauce and bonito flakes', price: 8.95 },
      { name: 'Hamachi Kama', desc: 'Broiled yellowtail collars served with ponzu sauce', price: 11.95 }
    ]
  },
  {
    id: 'apps-sushi-bar',
    group: 'Appetizers',
    title: 'Appetizers from the sushi bar',
    items: [
      { name: 'Baby Octopus', desc: 'Seasoned marinated baby octopus', price: 8.95 },
      { name: 'Sushi Appetizer (5 pcs)', desc: '5 pcs assorted sushi', price: 9.95 },
      { name: 'Sashimi Appetizer (6 pcs)', desc: '6 pcs assorted sashimi', price: 10.95 },
      { name: 'Pepper Tuna (8 pcs)', desc: 'Thinly sliced seared black pepper tuna with ponzu sauce', price: 10.95 },
      { name: 'Yellowtail Jalapenos (8 pcs)', desc: 'Sliced yellowtail, jalapeno with house yuzu dressing', price: 10.95, popular: true },
      { name: 'Salmon Tartar', desc: 'Diced salmon mixed with mango and avocado, topped with wasabi yuzu', price: 10.95 },
      { name: 'Salmon Mango (8 pcs)', desc: 'Sliced salmon wrapped around mango slices, topped with wasabi yuzu', price: 10.95 },
      { name: 'Tuna Tataki (8 pcs)', desc: 'Thinly sliced seared shichimi pepper tuna served with ponzu sauce', price: 11.95 },
      { name: 'Tuna Tartar', desc: 'Diced tuna mixed with mango and avocado, topped with wasabi yuzu', price: 11.95 }
    ]
  },
  {
    id: 'soup',
    group: 'Soup & salad',
    title: 'Soup',
    items: [
      { name: 'Clear Soup', desc: 'Beef broth with mushroom, scallion', price: 3.00 },
      { name: 'Miso Soup', desc: 'Soybean broth with wakame seaweed, tofu, scallion', price: 3.00 }
    ]
  },
  {
    id: 'salad',
    group: 'Soup & salad',
    title: 'Salad',
    items: [
      { name: 'House Salad', desc: 'Garden salad with our ginger dressing', price: 3.50 },
      { name: 'Seaweed Salad', desc: 'Marinated seaweed and Japanese spice', price: 5.95 },
      { name: 'Avocado Salad', desc: 'Sliced avocado over fresh green salad with ginger dressing', price: 5.95 },
      { name: 'Squid Salad', desc: 'Marinated squid and Japanese spice', price: 7.25 },
      { name: 'Spicy Kani Salad', desc: 'Spicy krab cucumber with crunchy flake on the top', price: 7.95 }
    ]
  },
  {
    id: 'sushi-bar-entrees',
    group: 'Sushi entrees',
    title: 'Sushi bar entrees',
    items: [
      { name: 'Sushi Regular', desc: 'Chef choice of 7 pcs sushi and California roll', price: 18.95 },
      { name: 'Salmon Combo', desc: '4 pcs salmon sushi, spicy salmon roll and salmon avocado roll', price: 19.95 },
      { name: 'Tuna Combo', desc: '4 pcs tuna sushi, spicy tuna roll and tuna avocado roll', price: 19.95 },
      { name: 'Chirashi', desc: 'Chef choice of 12 pcs sashimi over sushi rice', price: 20.95 },
      { name: 'Unagi Don (Cooked)', desc: 'Broiled sliced eel over sushi rice with eel sauce', price: 20.95 },
      { name: 'Sushi Deluxe', desc: 'Chef choice of 10 pcs sushi and tuna roll', price: 21.95 },
      { name: 'American Sushi', desc: '3 pcs tuna, 3 pcs salmon and 3 pcs yellowtail with California roll', price: 22.95 },
      { name: 'American Sashimi', desc: '4 pcs tuna, 4 pcs salmon, 4 pcs yellowtail with sushi rice', price: 23.95 },
      { name: 'Sushi & Sashimi Deluxe', desc: 'Chef choice of 6 pcs sushi and 10 pcs sashimi and 1 California roll', price: 27.95 },
      { name: 'Sashimi Deluxe', desc: 'Chef choice 18 pcs assorted sashimi with sushi rice', price: 28.95 },
      { name: 'Kingdom Boat (For 2)', desc: 'Chef choice of 10 pcs sushi, 12 pcs of sashimi, a crunchy roll and rainbow roll', price: 49.95 }
    ]
  },
  {
    id: 'sushi',
    group: 'Sushi & sashimi',
    title: 'Sushi',
    orderLabel: 'sushi',
    items: [
      { name: 'Tuna (Maguro)', price: 6.25 },
      { name: 'Salmon (Sake)', price: 6.25 },
      { name: 'Yellowtail (Hamachi)', price: 6.25 },
      { name: 'Eel (Unagi)', price: 6.95 },
      { name: 'White Tuna (Escolar)', price: 6.25 },
      { name: 'Octopus (Tako)', price: 6.25 },
      { name: 'Shrimp (Ebi)', price: 5.95 },
      { name: 'Crab Stick (Kani)', price: 4.95 },
      { name: 'Surf Clam (Akagai)', price: 6.25 },
      { name: 'Sweet Shrimp (Amaebi)', price: 7.25, popular: true },
      { name: 'Squid (Ika)', price: 6.25 },
      { name: 'Scallop (Hotatekai)', price: 6.55 },
      { name: 'Egg (Tamago)', price: 4.95 },
      { name: 'Mackerel (Saba)', price: 4.50 },
      { name: 'Smelt Roe (Masago)', price: 5.95 },
      { name: 'Smoked Salmon', price: 6.25 },
      { name: 'Tilapia (Tai)', price: 6.55 },
      { name: 'Salmon Roe (Ikura)', price: 6.75, soldOut: true },
      { name: 'Bean Curd (Inari)', price: 4.25 }
    ]
  },
  {
    id: 'sashimi',
    group: 'Sushi & sashimi',
    title: 'Sashimi',
    orderLabel: 'sashimi',
    items: [
      { name: 'Tuna', price: 6.25 },
      { name: 'Salmon', price: 6.25 },
      { name: 'Yellowtail', price: 6.25 },
      { name: 'Eel (Unagi)', price: 6.95 },
      { name: 'White Tuna (Escolar)', price: 6.25 },
      { name: 'Octopus (Tako)', price: 6.25 },
      { name: 'Shrimp', price: 5.95 },
      { name: 'Crab Stick (Kani)', price: 4.95 },
      { name: 'Surf Clam', price: 6.25 },
      { name: 'Sweet Shrimp', price: 7.25 },
      { name: 'Squid', price: 6.25 },
      { name: 'Scallop', price: 6.55 },
      { name: 'Egg (Tamago)', price: 4.95 },
      { name: 'Mackerel', price: 4.50 },
      { name: 'Smelt Roe (Masago)', price: 5.95 },
      { name: 'Smoked Salmon', price: 6.25 },
      { name: 'Tilapia (Tai)', price: 6.55 },
      { name: 'Salmon Roe (Ikura)', price: 6.75, soldOut: true },
      { name: 'Bean Curd (Inari)', price: 4.25 }
    ]
  },
  {
    id: 'vegetable-rolls',
    group: 'Rolls',
    title: 'Vegetable rolls',
    items: [
      { name: 'Cucumber Roll', price: 4.95 },
      { name: 'Avocado Roll', price: 4.95 },
      { name: 'Cucumber & Avocado Roll', price: 4.95 },
      { name: 'Japanese Pickle Radish Roll', price: 4.95 },
      { name: 'Asparagus Roll', price: 4.95 },
      { name: 'Sweet Potato Roll', price: 5.95 },
      { name: 'Mango Cheese Avocado Roll', price: 6.50 }
    ]
  },
  {
    id: 'cooked-rolls',
    group: 'Rolls',
    title: 'Cooked rolls',
    items: [
      { name: 'California Roll', desc: 'Krabmeat, cucumber, avocado', price: 5.95 },
      { name: 'Crunchy Roll', desc: 'Krabmeat, avocado, crunchy', price: 5.95 },
      { name: 'Boston Roll', desc: 'Steamed shrimp, cucumber, avocado, mayo', price: 5.95 },
      { name: 'Crabmeat Roll', price: 6.25 },
      { name: 'Spicy Crab Roll', price: 6.55 },
      { name: 'Eel Cucumber Roll', price: 6.95 },
      { name: 'Eel Avocado Roll', price: 6.95 },
      { name: 'Chicken Tempura Roll (5 pcs)', price: 7.95 },
      { name: 'Sunset Roll (5 pcs)', price: 7.95 },
      { name: 'Shrimp Tempura Roll', price: 8.95 },
      { name: 'Crunchy California Roll (8 pcs)', desc: '8 pcs or 1 pc cone style', price: 8.95 },
      { name: 'Spider Roll (5 pcs)', price: 9.50 }
    ]
  },
  {
    id: 'raw-rolls',
    group: 'Rolls',
    title: 'Raw rolls',
    items: [
      { name: 'Alaska Roll', desc: 'Salmon, cucumber, avocado', price: 6.75 },
      { name: 'Salmon Roll', price: 5.95 },
      { name: 'Salmon Avocado Roll', price: 6.95 },
      { name: 'Salmon Mango Roll', price: 6.95 },
      { name: 'Spicy Salmon Roll', price: 7.25 },
      { name: 'Tuna Roll', price: 6.55 },
      { name: 'Tuna Avocado Roll', price: 7.25 },
      { name: 'Tuna Mango Roll', price: 7.25 },
      { name: 'Spicy Tuna Roll', price: 7.25 },
      { name: 'Yellowtail with Scallion Roll', price: 6.95 },
      { name: 'Philadelphia Roll', desc: 'Smoked salmon, cream cheese, cucumber', price: 6.95 },
      { name: 'Spicy Combo', desc: 'Spicy tuna roll, spicy salmon roll & spicy krab roll', price: 16.50 }
    ]
  },
  {
    id: 'special-cooked-rolls',
    group: 'Special rolls',
    title: 'Special cooked rolls',
    note: 'Cooked, 8 pcs',
    items: [
      { name: 'Dragon Roll', desc: 'Grilled eel and cucumber inside, sliced avocado on the top with eel sauce', price: 12.95 },
      { name: 'Snow White Roll', desc: 'Chicken tempura, cream cheese inside, topped with krabmeat, served with spicy mayo sauce', price: 12.95 },
      { name: 'Green Dragon Roll', desc: 'Tempura shrimp, cream cheese inside, topped with avocado, green tobiko, served with eel sauce', price: 12.95 },
      { name: 'Rock N Roll', desc: 'Shrimp tempura, spicy krabmeat, avocado, wrapped with soybean paper, served with eel sauce and spicy mayo', price: 13.95 },
      { name: 'UCF Roll', desc: 'Shrimp tempura, krabmeat, crawfish salad, cream cheese, rolled with soybean paper, served with eel sauce and spicy mayo', price: 13.95 },
      { name: 'Crazy Dragon Roll', desc: 'Shrimp tempura, seaweed salad inside, topped with eel, avocado', price: 13.95 },
      { name: 'AJ Roll', desc: 'Shrimp tempura inside, topped with spicy krab, served with eel sauce', price: 13.95 },
      { name: 'Rollins Roll', desc: 'Eel and mango inside, topped with spicy krab, served with eel sauce and spicy mayo', price: 13.95 },
      { name: 'Monster Roll (6 pcs)', desc: 'Crawfish salad, steamed shrimp, krabmeat, cream cheese, avocado, rolled with soybean paper. Deep fried, served with eel and spicy mayo', price: 13.95 },
      { name: 'Godzilla Roll (6 pcs)', desc: 'Crawfish salad, steamed shrimp, krabmeat, cream cheese, avocado, rolled with soybean paper. Deep fried, served with eel and spicy mayo', price: 13.95 },
      { name: 'Sweet Mango Roll', desc: 'Shrimp tempura and cucumber inside, topped with sliced mango, served with fresh mango sauce', price: 13.95 }
    ]
  },
  {
    id: 'special-raw-rolls',
    group: 'Special rolls',
    title: 'Special raw rolls',
    note: 'Raw, 8 pcs',
    items: [
      { name: 'Rainbow Roll', desc: 'Krabmeat, avocado, cucumber inside, topped with tuna, salmon, yellowtail, white fish', price: 11.95 },
      { name: 'Red Dragon Roll', desc: 'Shrimp tempura, cucumber, avocado inside, topped with tuna, served with eel sauce and spicy mayo', price: 12.95 },
      { name: 'Mt Fuji Roll', desc: 'Steamed shrimp, smoked salmon, avocado inside, topped with krabmeat, served with spicy mayo sauce', price: 12.95 },
      { name: 'Salmon Lover Roll', desc: 'Spicy salmon, krabmeat, cucumber inside, topped with fresh salmon, served with eel sauce and crunchy', price: 13.95, popular: true },
      { name: 'Tokyo Roll', desc: 'Spicy tuna, avocado inside, topped with fresh tuna, red tobiko, served with eel sauce and wasabi sauce', price: 13.95 },
      { name: 'Honeymoon Roll', desc: 'Spicy salmon inside, topped with tuna, salmon, avocado, served with spicy mayo and wasabi sauce', price: 13.95, popular: true },
      { name: 'Four Season Roll (6 pcs)', desc: 'Fresh salmon, tuna, yellowtail, white tuna, cream cheese inside, deep fried, served with eel sauce and wasabi sauce', price: 13.95 },
      { name: 'Naruto Roll (6 pcs)', desc: 'Salmon, tuna, yellowtail, krabmeat, avocado, rolled in hand sliced cucumber wrap, served with Japanese ponzu sauce', price: 13.95, popular: true },
      { name: 'Surf and Turf Roll', desc: 'Shrimp tempura and asparagus inside, topped with medium rare steak, served with eel sauce', price: 13.95, popular: true },
      { name: 'King of the Sea Roll', desc: 'Tuna, salmon, avocado inside, topped with yellowtail and sliced fresh jalapeno, served with Japanese yuzu sauce and Sriracha sauce', price: 13.95, popular: true },
      { name: 'Kingdom Roll', desc: 'Spicy crawfish, avocado and mango inside, topped with spicy tuna, served with sweet chili sauce', price: 13.95 },
      { name: 'Hot Girl Roll', desc: 'Shrimp tempura and mango inside, topped with spicy tuna, served with chef special sauce', price: 13.95 },
      { name: 'First Kiss Roll', desc: 'One roll two ways: half roll with salmon on shrimp tempura, other half with tuna on eel avocado, both with eel and spicy mayo sauce', price: 13.95 },
      { name: 'Orlando Roll', desc: 'Shrimp tempura, crawfish salad inside, topped with salmon, avocado, served with eel sauce and spicy mayo', price: 13.95 },
      { name: 'Dynamite Roll', desc: 'Shrimp tempura, crawfish salad inside, topped with salmon, avocado, served with eel sauce and spicy mayo', price: 13.95 },
      { name: 'Pink Lady Roll', desc: 'Shrimp tempura, crawfish salad inside, topped with salmon, avocado, served with eel sauce and spicy mayo', price: 14.95 },
      { name: 'Golden Spider Roll', desc: 'Soft shell crab tempura, avocado inside, topped with spicy salmon, served with spicy mayo sauce', price: 14.95 }
    ]
  },
  {
    id: 'katsu',
    group: 'Kitchen',
    title: 'Katsu',
    items: [
      { name: 'Chicken Katsu', desc: 'Japanese style deep fried in light flaky batter', price: 14.95 }
    ]
  },
  {
    id: 'tempura',
    group: 'Kitchen',
    title: 'Tempura',
    items: [
      { name: 'Shrimp (6 pcs) & Vegetable Tempura', desc: 'Japanese style deep fried in light flaky batter', price: 17.50 },
      { name: 'Chicken (6 pcs) & Vegetable Tempura', desc: 'Japanese style deep fried in light flaky batter', price: 16.50 },
      { name: 'Vegetable Tempura', orderName: 'Vegetable Tempura (entree)', desc: 'Onion ring, broccoli, sweet potato, zucchini, mushroom', price: 13.50 }
    ]
  },
  {
    id: 'teriyaki',
    group: 'Kitchen',
    title: 'Teriyaki',
    items: [
      { name: 'Chicken Teriyaki', price: 16.50 },
      { name: 'Shrimp Teriyaki', price: 20.50 },
      { name: 'Salmon Teriyaki', price: 20.50 },
      { name: 'Steak Teriyaki', price: 20.50 },
      { name: 'Shrimp & Scallop Teriyaki', price: 23.50 }
    ]
  },
  {
    id: 'hibachi',
    group: 'Kitchen',
    title: 'Hibachi dinner',
    items: [
      { name: 'Vegetable Hibachi Dinner', desc: 'Onion, broccoli, carrot, zucchini', price: 14.95 },
      { name: 'Chicken Hibachi Dinner', price: 18.50 },
      { name: 'Shrimp Hibachi Dinner', price: 20.50 },
      { name: 'Steak Hibachi Dinner', price: 21.50 },
      { name: 'Chicken & Shrimp Hibachi Dinner', price: 23.50 },
      { name: 'Chicken & Steak Hibachi Dinner', price: 23.50 },
      { name: 'Shrimp & Steak Hibachi Dinner', price: 24.50 },
      { name: 'Shrimp & Scallop Hibachi Dinner', price: 25.50 }
    ]
  },
  {
    id: 'fried-rice',
    group: 'Kitchen',
    title: 'Fried rice',
    items: [
      { name: 'Pineapple Fried Rice', price: 9.50 },
      { name: 'Vegetable Fried Rice', price: 9.50 },
      { name: 'Chicken Fried Rice', price: 12.50 },
      { name: 'Shrimp Fried Rice', price: 14.50 },
      { name: 'Steak Fried Rice', price: 14.50 },
      { name: 'Combo Fried Rice', price: 15.50 }
    ]
  },
  {
    id: 'noodles',
    group: 'Kitchen',
    title: 'Noodles',
    items: [
      { name: 'Vegetable Udon', desc: 'Broccoli, carrot, zucchini, cabbage', price: 12.95 },
      { name: 'Chicken Udon', price: 13.95 },
      { name: 'Steak Udon', price: 14.95 },
      { name: 'Seafood Udon', price: 17.50 },
      { name: 'Combo Udon', price: 16.50 },
      { name: 'Vegetable Soba', price: 12.95 },
      { name: 'Chicken Soba', price: 13.95 },
      { name: 'Steak Soba', price: 14.95 },
      { name: 'Seafood Soba', price: 17.50 },
      { name: 'Combo Soba', price: 16.50 }
    ]
  },
  {
    id: 'sides',
    group: 'Kitchen',
    title: 'Sides',
    items: [
      { name: 'White Rice', price: 2.00 },
      { name: 'Sushi Rice', price: 2.50 },
      { name: 'Side Fried Rice', price: 3.95 }
    ]
  },
  {
    id: 'kids-menu',
    group: 'Kids',
    title: 'Kids menu',
    items: [
      { name: 'French Fries', price: 4.00 },
      { name: 'Chicken Nuggets (5 pcs)', price: 4.95 },
      { name: 'Cheese Stick (4 pcs)', price: 5.50 }
    ]
  },
  {
    id: 'kids-combo',
    group: 'Kids',
    title: 'Kids combo',
    items: [
      { name: 'Chicken Nuggets (4 pcs) + French Fries', price: 7.95 },
      { name: 'Cheese Stick (3 pcs) + French Fries', price: 7.95 }
    ]
  },
  {
    id: 'dessert',
    group: 'Dessert & drinks',
    title: 'Dessert',
    items: [
      { name: 'Ice Cream', price: 3.95 },
      { name: 'Tempura Banana (6 pcs)', price: 4.95, popular: true },
      { name: 'Tempura Cheesecake', price: 6.95, popular: true },
      { name: 'Tempura Oreo (6 pcs)', price: 6.95 }
    ]
  },
  {
    id: 'drinks',
    group: 'Dessert & drinks',
    title: 'Drinks',
    items: [
      { name: 'Coke', price: 3.00 },
      { name: 'Diet Coke', price: 3.00 },
      { name: 'Coke Zero', price: 3.00 },
      { name: 'Sprite', price: 3.00 },
      { name: 'Fanta', price: 3.00 },
      { name: 'Pink Lemonade', price: 3.00 },
      { name: 'Sweet Tea', price: 3.00 },
      { name: 'Unsweet Tea', price: 3.00 },
      { name: 'Hot Tea', price: 3.50 },
      { name: 'Ramune (Japanese soda)', price: 3.95 }
    ]
  }
];
