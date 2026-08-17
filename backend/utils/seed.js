import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';
import Category from '../models/Category.js';
import Cake from '../models/Cake.js';
import Coupon from '../models/Coupon.js';
import Deal from '../models/Deal.js';
import Settings from '../models/Settings.js';

dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anytimecake';
    if (mongoUri.includes('<db_username>')) {
      console.error('\n⚠️ [Seeder Warning] Please replace "<db_username>" in backend/.env with your actual MongoDB username and password.\nExample: mongodb+srv://myuser:mypassword@cluster0.pqp8geh.mongodb.net/anytimecake\n');
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log('[Seeder] Connected to MongoDB Database');

    await Admin.deleteMany({});
    await Category.deleteMany({});
    await Cake.deleteMany({});
    await Coupon.deleteMany({});
    await Deal.deleteMany({});
    await Settings.deleteMany({});

    const admin = await Admin.create({
      username: 'admin',
      email: 'admin@anytimecake.com',
      password: 'admin123',
      role: 'superadmin'
    });
    console.log('[Seeder] Created Admin User: admin@anytimecake.com / admin123');

    const categoriesData = [
      {
        name: 'Birthday Cakes',
        slug: 'birthday',
        image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=800',
        description: 'Exquisite 100% eggless cakes crafted to make every birthday unforgettable.',
        sortOrder: 1
      },
      {
        name: 'Anniversary Cakes',
        slug: 'anniversary',
        image: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&q=80&w=800',
        description: 'Celebrate love with elegant multi-tier and romantic floral designs.',
        sortOrder: 2
      },
      {
        name: 'Wedding Cakes',
        slug: 'wedding',
        image: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&q=80&w=800',
        description: 'Grand centerpieces tailored for magnificent royal wedding celebrations.',
        sortOrder: 3
      },
      {
        name: 'Kids Specials',
        slug: 'kids',
        image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=800',
        description: 'Whimsical, colorful character and theme cakes children adore.',
        sortOrder: 4
      },
      {
        name: 'Photo Cakes',
        slug: 'photo-cake',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800',
        description: 'Personalize your memories printed on high-definition edible sugar sheets.',
        sortOrder: 5
      },
      {
        name: 'Designer Cakes',
        slug: 'designer',
        image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80&w=800',
        description: 'Handcrafted architectural works of art with metallic gold foil and sugar blooms.',
        sortOrder: 6
      },
      {
        name: 'Cupcakes & Pastries',
        slug: 'cupcakes-pastries',
        image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80&w=800',
        description: 'Bite-sized luxury delights perfect for quick cravings and high tea.',
        sortOrder: 7
      },
      {
        name: 'Jar Cakes & Hampers',
        slug: 'jar-cakes-hampers',
        image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=800',
        description: 'Layered dessert jars and gourmet gift sets wrapped in silk ribbons.',
        sortOrder: 8
      }
    ];

    const categories = await Category.insertMany(categoriesData);
    console.log(`[Seeder] Created ${categories.length} Categories`);

    const catMap = {};
    categories.forEach(c => { catMap[c.slug] = c._id; });

    const cakesData = [
      {
        name: 'Royal Belgium Dark Chocolate Truffle',
        slug: 'royal-belgium-dark-chocolate-truffle',
        description: 'Decadent 70% dark Belgian chocolate ganache layered between velvety sponge cakes, finished with hand-carved cocoa truffles and gold dust.',
        ingredients: ['70% Belgian Cocoa', 'Organic Vanilla Bean', 'Pure Dairy Butter', 'Flour', 'Brown Sugar'],
        price: 899,
        discount: 10,
        category: catMap['birthday'],
        flavors: ['Chocolate', 'Black Forest'],
        weightOptions: [
          { weight: '0.5 KG', priceModifier: 0 },
          { weight: '1 KG', priceModifier: 600 },
          { weight: '2 KG', priceModifier: 1500 }
        ],
        images: [
          'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80&w=800'
        ],
        isEggless: true,
        isFeatured: true,
        isPopular: true,
        isNewArrival: false,
        isBestSeller: true,
        isTrending: true,
        showOnHomepage: true,
        rating: 4.9,
        numReviews: 128,
        estimatedPrepTime: '2 Hours'
      },
      {
        name: 'Velvet Rose & Berry Bloom Cake',
        slug: 'velvet-rose-berry-bloom-cake',
        description: 'Silky red velvet layers infused with fresh raspberry reduction and cream cheese frosting, topped with edible dried rose petals.',
        ingredients: ['Fresh Raspberries', 'Organic Cocoa', 'Cream Cheese', 'Rose Extract', 'Unbleached Flour'],
        price: 1199,
        discount: 15,
        category: catMap['anniversary'],
        flavors: ['Red Velvet', 'Vanilla'],
        weightOptions: [
          { weight: '0.5 KG', priceModifier: 0 },
          { weight: '1 KG', priceModifier: 700 },
          { weight: '2 KG', priceModifier: 1800 }
        ],
        images: [
          'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=800'
        ],
        isEggless: true,
        isFeatured: true,
        isPopular: true,
        isNewArrival: true,
        isBestSeller: true,
        isTrending: true,
        showOnHomepage: true,
        rating: 5.0,
        numReviews: 94,
        estimatedPrepTime: '3 Hours'
      },
      {
        name: 'Wild Blueberry Cream Cheesecake',
        slug: 'wild-blueberry-cream-cheesecake',
        description: 'Light eggless sponge layered with wild Scandinavian blueberry compote and whipped vanilla cream.',
        ingredients: ['Wild Blueberries', 'Fresh Cream', 'Vanilla Pods', 'Whole Milk', 'Cane Sugar'],
        price: 949,
        discount: 5,
        category: catMap['designer'],
        flavors: ['Blueberry', 'Vanilla'],
        weightOptions: [
          { weight: '0.5 KG', priceModifier: 0 },
          { weight: '1 KG', priceModifier: 550 },
          { weight: '2 KG', priceModifier: 1400 }
        ],
        images: [
          'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&q=80&w=800'
        ],
        isEggless: true,
        isFeatured: true,
        isPopular: false,
        isNewArrival: true,
        isBestSeller: false,
        isTrending: true,
        showOnHomepage: true,
        rating: 4.8,
        numReviews: 62,
        estimatedPrepTime: '3 Hours'
      },
      {
        name: 'Classic Fresh Tropical Pineapple Glaze',
        slug: 'classic-fresh-tropical-pineapple-glaze',
        description: 'Freshly diced Maui pineapple chunks folded inside soft golden eggless sponge with light whipped topping and maraschino cherries.',
        ingredients: ['Fresh Pineapple Chunks', 'Whipped Cream', 'Maraschino Cherries', 'Sponge Flour'],
        price: 699,
        discount: 0,
        category: catMap['birthday'],
        flavors: ['Pineapple', 'Vanilla'],
        weightOptions: [
          { weight: '0.5 KG', priceModifier: 0 },
          { weight: '1 KG', priceModifier: 400 },
          { weight: '2 KG', priceModifier: 1000 }
        ],
        images: [
          'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&q=80&w=800'
        ],
        isEggless: true,
        isFeatured: false,
        isPopular: true,
        isNewArrival: true,
        isBestSeller: false,
        isTrending: false,
        showOnHomepage: true,
        rating: 4.7,
        numReviews: 89,
        estimatedPrepTime: '2 Hours'
      },
      {
        name: 'Opulent Gold Leaf Tiered Wedding Cake',
        slug: 'opulent-gold-leaf-tiered-wedding-cake',
        description: 'A 3-tier grand royal masterpiece adorned with 24k edible gold leaf gilding, hand-molded white sugar orchids, and Madagascar vanilla buttercream.',
        ingredients: ['Madagascar Vanilla', '24k Edible Gold', 'Fondant Sugar Art', 'Almond Essence'],
        price: 4999,
        discount: 10,
        category: catMap['wedding'],
        flavors: ['Vanilla', 'Chocolate', 'Red Velvet'],
        weightOptions: [
          { weight: '2 KG', priceModifier: 0 },
          { weight: '3 KG', priceModifier: 2000 }
        ],
        images: [
          'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&q=80&w=800'
        ],
        isEggless: true,
        isFeatured: true,
        isPopular: true,
        isNewArrival: false,
        isBestSeller: true,
        isTrending: true,
        showOnHomepage: true,
        rating: 5.0,
        numReviews: 45,
        estimatedPrepTime: '6 Hours'
      },
      {
        name: 'Rainbow Carousel Kids Kingdom Cake',
        slug: 'rainbow-carousel-kids-kingdom-cake',
        description: 'Fun 6-layer rainbow sponge filled with white chocolate ganache and playful edible sprinkles.',
        ingredients: ['Multi-Color Sponge', 'White Chocolate', 'Funfetti Sprinkles', 'Vanilla Buttercream'],
        price: 1299,
        discount: 12,
        category: catMap['kids'],
        flavors: ['Vanilla', 'Chocolate'],
        weightOptions: [
          { weight: '1 KG', priceModifier: 0 },
          { weight: '2 KG', priceModifier: 800 }
        ],
        images: [
          'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=800'
        ],
        isEggless: true,
        isFeatured: true,
        isPopular: false,
        isNewArrival: true,
        isBestSeller: false,
        isTrending: false,
        showOnHomepage: true,
        rating: 4.9,
        numReviews: 38,
        estimatedPrepTime: '3 Hours'
      }
    ];

    await Cake.insertMany(cakesData);
    console.log(`[Seeder] Created ${cakesData.length} Sample Cakes`);

    await Coupon.create({
      code: 'WELCOME100',
      discountType: 'flat',
      discountValue: 100,
      minOrderValue: 499,
      expiryDate: new Date('2027-12-31'),
      usageLimit: 500
    });
    await Coupon.create({
      code: 'LUXURY20',
      discountType: 'percentage',
      discountValue: 20,
      minOrderValue: 999,
      maxDiscount: 400,
      expiryDate: new Date('2027-12-31'),
      usageLimit: 200
    });
    console.log('[Seeder] Created Sample Coupons (WELCOME100, LUXURY20)');

    await Deal.create({
      title: 'Monsoon Celebration Offer',
      subtitle: 'Flat 20% OFF on all Belgian Dark Chocolate & Truffle Masterpieces',
      bannerImage: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&q=80&w=1200',
      code: 'LUXURY20',
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 
      priority: 1
    });

    await Settings.create({});
    console.log('[Seeder] Initialized Store Settings');

    console.log('[Seeder] Database Seeding Complete Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[Seeder Error]', err);
    process.exit(1);
  }
};

seedData();
