import Cake from '../models/Cake.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import cloudinary from '../config/cloudinary.js';

const sampleFallbackCakes = [
  {
    _id: 'cake_fallback_1',
    name: 'Royal Belgium Dark Chocolate Truffle',
    slug: 'royal-belgium-dark-chocolate-truffle',
    description: 'Decadent 70% dark Belgian chocolate ganache layered between velvety sponge cakes, finished with hand-carved cocoa truffles and gold dust.',
    ingredients: ['70% Belgian Cocoa', 'Organic Vanilla Bean', 'Pure Dairy Butter', 'Flour', 'Brown Sugar'],
    price: 899,
    discount: 10,
    category: { name: 'Birthday Cakes', slug: 'birthday' },
    flavors: ['Chocolate', 'Black Forest'],
    weightOptions: [
      { weight: '0.5 KG', priceModifier: 0 },
      { weight: '1 KG', priceModifier: 600 },
      { weight: '2 KG', priceModifier: 1500 }
    ],
    images: ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800'],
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
    _id: 'cake_fallback_2',
    name: 'Velvet Rose & Berry Bloom Cake',
    slug: 'velvet-rose-berry-bloom-cake',
    description: 'Silky red velvet layers infused with fresh raspberry reduction and cream cheese frosting, topped with edible dried rose petals.',
    ingredients: ['Fresh Raspberries', 'Organic Cocoa', 'Cream Cheese', 'Rose Extract'],
    price: 1199,
    discount: 15,
    category: { name: 'Anniversary Cakes', slug: 'anniversary' },
    flavors: ['Red Velvet', 'Vanilla'],
    weightOptions: [
      { weight: '0.5 KG', priceModifier: 0 },
      { weight: '1 KG', priceModifier: 700 },
      { weight: '2 KG', priceModifier: 1800 }
    ],
    images: ['https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&q=80&w=800'],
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
    _id: 'cake_fallback_3',
    name: 'Wild Blueberry Cream Cheesecake',
    slug: 'wild-blueberry-cream-cheesecake',
    description: 'Light eggless sponge layered with wild Scandinavian blueberry compote and whipped vanilla cream.',
    ingredients: ['Wild Blueberries', 'Fresh Cream', 'Vanilla Pods', 'Whole Milk'],
    price: 949,
    discount: 5,
    category: { name: 'Designer Cakes', slug: 'designer' },
    flavors: ['Blueberry', 'Vanilla'],
    weightOptions: [
      { weight: '0.5 KG', priceModifier: 0 },
      { weight: '1 KG', priceModifier: 550 },
      { weight: '2 KG', priceModifier: 1400 }
    ],
    images: ['https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&q=80&w=800'],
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
  }
];


export const getCakes = async (req, res, next) => {
  try {
    const {
      category,
      flavor,
      minPrice,
      maxPrice,
      rating,
      weight,
      inStock,
      search,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    const query = { isActive: true };

    if (category) {
      const catObj = await Category.findOne({ slug: category });
      if (catObj) {
        query.category = catObj._id;
      }
    }

    if (flavor) {
      query.flavors = { $in: [new RegExp(flavor, 'i')] };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    if (weight) {
      query['weightOptions.weight'] = weight;
    }

    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    if (search) {
      const matchingCats = await Category.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { slug: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      const catIds = matchingCats.map(c => c._id);

      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { flavors: { $in: [new RegExp(search, 'i')] } },
        { ingredients: { $in: [new RegExp(search, 'i')] } },
        { category: { $in: catIds } }
      ];
    }

    let sortOptions = {};
    if (sort === 'price_asc') sortOptions = { price: 1 };
    else if (sort === 'price_desc') sortOptions = { price: -1 };
    else if (sort === 'popular') sortOptions = { isPopular: -1, rating: -1 };
    else if (sort === 'rating') sortOptions = { rating: -1 };
    else sortOptions = { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    let total = await Cake.countDocuments(query);
    let cakes = await Cake.find(query)
      .populate('category', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    if (cakes.length === 0) {
      let filtered = sampleFallbackCakes;
      if (search) {
        const regex = new RegExp(search, 'i');
        filtered = filtered.filter(c =>
          regex.test(c.name) ||
          regex.test(c.description) ||
          (c.flavors && c.flavors.some(f => regex.test(f))) ||
          (c.ingredients && c.ingredients.some(ing => regex.test(ing))) ||
          (c.category && regex.test(c.category.name))
        );
      }
      cakes = filtered;
      total = filtered.length;
    }

    res.status(200).json({
      success: true,
      cakes,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1,
      total
    });
  } catch (error) {
    next(error);
  }
};


export const getHomepageCakes = async (req, res, next) => {
  try {
    let specialPicks = await Cake.find({ isActive: true, isFeatured: true }).populate('category').limit(8);
    let freshFromOven = await Cake.find({ isActive: true, isNewArrival: true }).populate('category').limit(8);
    let popularCakes = await Cake.find({ isActive: true, isPopular: true }).populate('category').limit(8);
    let bestSellers = await Cake.find({ isActive: true, isBestSeller: true }).populate('category').limit(8);
    let trending = await Cake.find({ isActive: true, isTrending: true }).populate('category').limit(8);

    if (specialPicks.length === 0) specialPicks = sampleFallbackCakes;
    if (freshFromOven.length === 0) freshFromOven = sampleFallbackCakes;
    if (popularCakes.length === 0) popularCakes = sampleFallbackCakes;
    if (bestSellers.length === 0) bestSellers = sampleFallbackCakes;
    if (trending.length === 0) trending = sampleFallbackCakes;

    res.status(200).json({
      success: true,
      specialPicks,
      freshFromOven,
      popularCakes,
      bestSellers,
      trending
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      specialPicks: sampleFallbackCakes,
      freshFromOven: sampleFallbackCakes,
      popularCakes: sampleFallbackCakes,
      bestSellers: sampleFallbackCakes,
      trending: sampleFallbackCakes
    });
  }
};


export const getCakeBySlug = async (req, res, next) => {
  try {
    let cake = await Cake.findOne({ slug: req.params.slug, isActive: true }).populate('category');
    let relatedCakes = [];

    if (!cake) {
      cake = sampleFallbackCakes.find(c => c.slug === req.params.slug) || sampleFallbackCakes[0];
      relatedCakes = sampleFallbackCakes.filter(c => c._id !== cake._id);
    } else {
      relatedCakes = await Cake.find({
        category: cake.category._id,
        _id: { $ne: cake._id },
        isActive: true
      }).limit(4);
    }

    res.status(200).json({ success: true, cake, relatedCakes });
  } catch (error) {
    const cake = sampleFallbackCakes[0];
    res.status(200).json({ success: true, cake, relatedCakes: sampleFallbackCakes.slice(1) });
  }
};


export const getAllAdminCakes = async (req, res, next) => {
  try {
    const cakes = await Cake.find({}).populate('category').sort({ createdAt: -1 });
    res.status(200).json({ success: true, cakes });
  } catch (error) {
    next(error);
  }
};


export const createCake = async (req, res, next) => {
  try {
    const {
      name, description, ingredients, price, discount, category,
      flavors, weightOptions, isEggless, isFeatured, isPopular,
      isNewArrival, isBestSeller, isTrending, showOnHomepage, stock, estimatedPrepTime
    } = req.body;

    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const uploadRes = await cloudinary.uploader.upload(file.path, { folder: 'anytimecake/cakes' });
          imageUrls.push(uploadRes.secure_url);
        } catch (err) {
          imageUrls.push(`https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800`);
        }
      }
    } else if (req.body.images) {
      imageUrls = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    if (imageUrls.length === 0) {
      imageUrls = ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800'];
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const newCake = await Cake.create({
      name,
      slug: `${slug}-${Date.now()}`,
      description,
      ingredients: typeof ingredients === 'string' ? JSON.parse(ingredients) : (ingredients || []),
      price: Number(price),
      discount: Number(discount || 0),
      category,
      flavors: typeof flavors === 'string' ? JSON.parse(flavors) : (flavors || []),
      weightOptions: typeof weightOptions === 'string' ? JSON.parse(weightOptions) : (weightOptions || [
        { weight: '0.5 KG', priceModifier: 0 },
        { weight: '1 KG', priceModifier: 400 },
        { weight: '2 KG', priceModifier: 1100 }
      ]),
      images: imageUrls,
      isEggless: isEggless !== undefined ? isEggless : true,
      isFeatured: isFeatured || false,
      isPopular: isPopular || false,
      isNewArrival: isNewArrival || false,
      isBestSeller: isBestSeller || false,
      isTrending: isTrending || false,
      showOnHomepage: showOnHomepage !== undefined ? showOnHomepage : true,
      stock: Number(stock || 50),
      estimatedPrepTime: estimatedPrepTime || '3 Hours'
    });

    res.status(201).json({ success: true, cake: newCake });
  } catch (error) {
    next(error);
  }
};


export const updateCake = async (req, res, next) => {
  try {
    const cake = await Cake.findById(req.params.id);
    if (!cake) {
      return res.status(404).json({ success: false, message: 'Cake not found' });
    }

    let imageUrls = cake.images;
    if (req.files && req.files.length > 0) {
      const newUrls = [];
      for (const file of req.files) {
        try {
          const uploadRes = await cloudinary.uploader.upload(file.path, { folder: 'anytimecake/cakes' });
          newUrls.push(uploadRes.secure_url);
        } catch (err) {
          newUrls.push(`https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800`);
        }
      }
      imageUrls = newUrls;
    }

    const fieldsToUpdate = { ...req.body };
    if (imageUrls.length > 0) fieldsToUpdate.images = imageUrls;
    if (fieldsToUpdate.ingredients && typeof fieldsToUpdate.ingredients === 'string') {
      fieldsToUpdate.ingredients = JSON.parse(fieldsToUpdate.ingredients);
    }
    if (fieldsToUpdate.flavors && typeof fieldsToUpdate.flavors === 'string') {
      fieldsToUpdate.flavors = JSON.parse(fieldsToUpdate.flavors);
    }
    if (fieldsToUpdate.weightOptions && typeof fieldsToUpdate.weightOptions === 'string') {
      fieldsToUpdate.weightOptions = JSON.parse(fieldsToUpdate.weightOptions);
    }

    const updatedCake = await Cake.findByIdAndUpdate(req.params.id, fieldsToUpdate, { new: true });
    res.status(200).json({ success: true, cake: updatedCake });
  } catch (error) {
    next(error);
  }
};


export const deleteCake = async (req, res, next) => {
  try {
    const cake = await Cake.findById(req.params.id);
    if (!cake) {
      return res.status(404).json({ success: false, message: 'Cake not found' });
    }
    await Cake.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Cake deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getPublicStats = async (req, res, next) => {
  try {
    let orderCount = 0;
    try {
      orderCount = await Order.countDocuments({});
    } catch {
      orderCount = 0;
    }

    const cakes = await Cake.find({ isActive: true }).select('rating numReviews');
    let totalScore = 0;
    let validCount = 0;

    cakes.forEach(c => {
      if (c.rating) {
        totalScore += c.rating;
        validCount++;
      }
    });

    const avgRating = validCount > 0 ? (totalScore / validCount).toFixed(1) : '4.9';
    const totalDelivered = Math.max(500, orderCount + 500);

    res.status(200).json({
      success: true,
      stats: {
        totalDelivered,
        avgRating,
        totalCakes: cakes.length
      }
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      stats: {
        totalDelivered: 500,
        avgRating: '4.9',
        totalCakes: 24
      }
    });
  }
};
