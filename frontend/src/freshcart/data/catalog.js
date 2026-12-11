export const categories = [
  { name: "Vegetables", slug: "vegetables", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=85", note: "Fresh from the farm" },
  { name: "Fresh Fruits", slug: "fresh-fruits", image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&auto=format&fit=crop&q=85", note: "Nature's sweet picks" },
  { name: "Dairy & Breakfast", slug: "dairy-breakfast", image: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop&q=85", note: "Start your day right" },
  { name: "Munchies & Snacks", slug: "snacks", image: "https://images.unsplash.com/photo-1621939514649-280e2aa9f1a2?w=600&auto=format&fit=crop&q=85", note: "Little treats, big joy" },
  { name: "Cold Drinks & Juices", slug: "drinks", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&auto=format&fit=crop&q=85", note: "Chill and refresh" },
  { name: "Bakery & Biscuits", slug: "bakery", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=85", note: "Baked fresh daily" },
  { name: "Atta, Rice & Dal", slug: "staples", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=85", note: "Everyday pantry staples" },
  { name: "Personal Care", slug: "personal-care", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&auto=format&fit=crop&q=85", note: "Care for every day" },
  { name: "Household Essentials", slug: "household", image: "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=600&auto=format&fit=crop&q=85", note: "Keep home running" },
  { name: "Ice Creams", slug: "ice-creams", image: "https://images.unsplash.com/photo-1501446529957-6226bd447c46?w=600&auto=format&fit=crop&q=85", note: "A little scoop of joy" },
];

export const products = [
  { id: "veg-tomato", name: "Local Red Tomatoes", category: "Vegetables", quantity: "500 g", price: 24, oldPrice: 32, rating: 4.7, image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700&auto=format&fit=crop&q=85", tag: "FRESH PICK" },
  { id: "veg-spinach", name: "Baby Spinach", category: "Vegetables", quantity: "200 g", price: 32, oldPrice: 40, rating: 4.6, image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=700&auto=format&fit=crop&q=85" },
  { id: "veg-broccoli", name: "Green Broccoli", category: "Vegetables", quantity: "1 pc", price: 48, oldPrice: 60, rating: 4.8, image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=700&auto=format&fit=crop&q=85" },
  { id: "veg-carrot", name: "Ooty Carrots", category: "Vegetables", quantity: "500 g", price: 29, oldPrice: 36, rating: 4.5, image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=700&auto=format&fit=crop&q=85" },
  { id: "veg-cucumber", name: "English Cucumber", category: "Vegetables", quantity: "500 g", price: 28, oldPrice: 35, rating: 4.6, image: "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=700&auto=format&fit=crop&q=85" },
  { id: "fruit-apple", name: "Royal Gala Apples", category: "Fresh Fruits", quantity: "4 pcs", price: 119, oldPrice: 149, rating: 4.8, image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=700&auto=format&fit=crop&q=85", tag: "BESTSELLER" },
  { id: "fruit-banana", name: "Robusta Bananas", category: "Fresh Fruits", quantity: "6 pcs", price: 38, oldPrice: 48, rating: 4.7, image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=700&auto=format&fit=crop&q=85" },
  { id: "fruit-grape", name: "Seedless Green Grapes", category: "Fresh Fruits", quantity: "500 g", price: 79, oldPrice: 99, rating: 4.6, image: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=700&auto=format&fit=crop&q=85" },
  { id: "fruit-orange", name: "Nagpur Oranges", category: "Fresh Fruits", quantity: "6 pcs", price: 69, oldPrice: 85, rating: 4.8, image: "https://images.unsplash.com/photo-1547514701-42782101795e?w=700&auto=format&fit=crop&q=85" },
  { id: "fruit-berries", name: "Fresh Blueberries", category: "Fresh Fruits", quantity: "125 g", price: 149, oldPrice: 179, rating: 4.9, image: "https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=700&auto=format&fit=crop&q=85" },
  { id: "dairy-milk", name: "Toned Fresh Milk", category: "Dairy & Breakfast", quantity: "1 L", price: 64, oldPrice: 70, rating: 4.8, image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop&q=85" },
  { id: "dairy-eggs", name: "Farm Fresh Eggs", category: "Dairy & Breakfast", quantity: "6 pcs", price: 58, oldPrice: 65, rating: 4.7, image: "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=700&auto=format&fit=crop&q=85" },
  { id: "dairy-paneer", name: "Malai Paneer Cubes", category: "Dairy & Breakfast", quantity: "200 g", price: 89, oldPrice: 105, rating: 4.8, image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=700&auto=format&fit=crop&q=85" },
  { id: "dairy-curd", name: "Creamy Curd", category: "Dairy & Breakfast", quantity: "400 g", price: 42, oldPrice: 50, rating: 4.6, image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700&auto=format&fit=crop&q=85" },
  { id: "dairy-butter", name: "Salted Butter", category: "Dairy & Breakfast", quantity: "100 g", price: 56, oldPrice: 62, rating: 4.8, image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=700&auto=format&fit=crop&q=85" },
  { id: "snack-chips", name: "Classic Salted Chips", category: "Munchies & Snacks", quantity: "52 g", price: 20, oldPrice: 25, rating: 4.5, image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=700&auto=format&fit=crop&q=85" },
  { id: "snack-chocolate", name: "Dark Chocolate Bar", category: "Munchies & Snacks", quantity: "80 g", price: 89, oldPrice: 110, rating: 4.8, image: "https://images.unsplash.com/photo-1511381939415-e44015466834?w=700&auto=format&fit=crop&q=85" },
  { id: "snack-cookies", name: "Choco Chip Cookies", category: "Munchies & Snacks", quantity: "150 g", price: 49, oldPrice: 60, rating: 4.7, image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=700&auto=format&fit=crop&q=85" },
  { id: "snack-popcorn", name: "Classic Popcorn", category: "Munchies & Snacks", quantity: "90 g", price: 35, oldPrice: 45, rating: 4.5, image: "https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=700&auto=format&fit=crop&q=85" },
  { id: "drink-orange", name: "Orange Juice", category: "Cold Drinks & Juices", quantity: "1 L", price: 99, oldPrice: 120, rating: 4.6, image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700&auto=format&fit=crop&q=85" },
  { id: "drink-lemon", name: "Sparkling Lemon Drink", category: "Cold Drinks & Juices", quantity: "750 ml", price: 45, oldPrice: 55, rating: 4.4, image: "https://images.unsplash.com/photo-1766050587712-72b737dc1d39?w=700&auto=format&fit=crop&q=85" },
  { id: "drink-coconut", name: "Tender Coconut Water", category: "Cold Drinks & Juices", quantity: "200 ml", price: 35, oldPrice: 40, rating: 4.7, image: "https://images.unsplash.com/photo-1778090970328-3908def01b6e?w=700&auto=format&fit=crop&q=85" },
  { id: "bakery-bread", name: "Whole Wheat Bread", category: "Bakery & Biscuits", quantity: "400 g", price: 45, oldPrice: 55, rating: 4.7, image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=85" },
  { id: "bakery-croissant", name: "Butter Croissants", category: "Bakery & Biscuits", quantity: "2 pcs", price: 69, oldPrice: 80, rating: 4.8, image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700&auto=format&fit=crop&q=85" },
  { id: "bakery-rusk", name: "Elaichi Rusk", category: "Bakery & Biscuits", quantity: "200 g", price: 39, oldPrice: 48, rating: 4.6, image: "https://images.unsplash.com/photo-1643553044887-372a1fd164b9?w=700&auto=format&fit=crop&q=85" },
  { id: "staple-rice", name: "Everyday Basmati Rice", category: "Atta, Rice & Dal", quantity: "1 kg", price: 119, oldPrice: 145, rating: 4.8, image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop&q=85" },
  { id: "staple-atta", name: "Whole Wheat Atta", category: "Atta, Rice & Dal", quantity: "5 kg", price: 249, oldPrice: 285, rating: 4.7, image: "https://images.unsplash.com/photo-1627485937980-221c88ac04f9?w=700&auto=format&fit=crop&q=85" },
  { id: "staple-dal", name: "Toor Dal", category: "Atta, Rice & Dal", quantity: "1 kg", price: 139, oldPrice: 159, rating: 4.6, image: "https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=700&auto=format&fit=crop&q=85" },
  { id: "care-soap", name: "Aloe Care Hand Wash", category: "Personal Care", quantity: "250 ml", price: 89, oldPrice: 110, rating: 4.5, image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop&q=85" },
  { id: "care-shampoo", name: "Daily Nourish Shampoo", category: "Personal Care", quantity: "340 ml", price: 179, oldPrice: 210, rating: 4.7, image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=700&auto=format&fit=crop&q=85" },
  { id: "home-cleaner", name: "Lemon Floor Cleaner", category: "Household Essentials", quantity: "1 L", price: 119, oldPrice: 145, rating: 4.6, image: "https://images.unsplash.com/photo-1585421514738-01798e348b17?w=700&auto=format&fit=crop&q=85" },
  { id: "home-dishwash", name: "Dishwash Liquid", category: "Household Essentials", quantity: "500 ml", price: 79, oldPrice: 95, rating: 4.5, image: "https://images.unsplash.com/photo-1563453392212-326f5e854473?w=700&auto=format&fit=crop&q=85" },
  { id: "ice-vanilla", name: "Vanilla Ice Cream", category: "Ice Creams", quantity: "500 ml", price: 129, oldPrice: 155, rating: 4.8, image: "https://images.unsplash.com/photo-1501446529957-6226bd447c46?w=700&auto=format&fit=crop&q=85" },
  { id: "ice-chocolate", name: "Chocolate Sundae Tub", category: "Ice Creams", quantity: "700 ml", price: 199, oldPrice: 235, rating: 4.9, image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=700&auto=format&fit=crop&q=85" },
];

export const coupons = [
  { code: "FRESH10", description: "10% off on orders above ₹299", min: 299, type: "percent", value: 10 },
  { code: "QUICK50", description: "₹50 off on orders above ₹599", min: 599, type: "flat", value: 50 },
];

export const productById = (id) => products.find((product) => product.id === id);

export const slugify = (value) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
