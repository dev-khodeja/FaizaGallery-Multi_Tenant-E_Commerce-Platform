import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { validatePasswordStrength } from '../utils/passwordValidator.js';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Section from '../models/Section.js';
import { categories } from './seedData.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@faiza.local').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

const DEMO_HOME_SECTIONS = [
  {
    type: 'hero',
    order: 0,
    content: {
      badgeText: 'New Season Collection',
      heading: 'Everyday style, made for you.',
      subheading:
        'Discover comfortable, thoughtfully selected clothing for every occasion.',
      ctaText: 'Shop Clothing',
      ctaLink: '/products',
    },
  },
  {
    type: 'categoryGrid',
    order: 1,
    content: { heading: 'Shop by Category', subheading: 'Find your next favorite look.', limit: 8 },
  },
  {
    type: 'banner',
    order: 2,
    content: {
      text: 'Fresh styles for every day — shop with confidence.',
      ctaText: 'Read our policy',
      ctaLink: '/refund-policy',
    },
  },
  {
    type: 'productGrid',
    order: 3,
    content: { heading: 'New Arrivals', subheading: 'Fresh styles, just added.', source: 'newest', limit: 8 },
  },
  {
    type: 'testimonials',
    order: 4,
    content: {
      heading: 'Loved by our fashion community',
      items: [
        { name: 'Farhana R.', role: 'Verified buyer', quote: 'Beautiful fabric and a comfortable fit. I will definitely shop here again.', rating: 5 },
        { name: 'Imran K.', role: 'Verified buyer', quote: 'The quality exceeded my expectations and delivery was quick.', rating: 5 },
        { name: 'Nusrat J.', role: 'Verified buyer', quote: 'The exchange process was easy when I needed a different size.', rating: 4 },
      ],
    },
  },
  {
    type: 'newsletter',
    order: 5,
    content: { heading: 'Get early access to new drops', subtext: 'Join our list for restock alerts and seasonal offers.' },
  },
];

export const ensureSeedData = async () => {
  console.log('Ensuring store and admin seed data...');
  await User.deleteMany({ role: 'super_admin' });

  let organization = await Organization.findOne({ slug: 'bag-shop' });
  if (!organization) {
    organization = await Organization.create({
      name: 'FaizaGallery',
      slug: 'bag-shop',
      tagline: 'Everyday style, made for you.',
      theme: { primary: '99 102 241', secondary: '236 72 153' },
      contact: {
        email: 'faizaapparels001@gmail.com',
        phone: '01302824919',
        address: 'Level-5, Plot #24, Block #D, Road #1, Dhaka Udyan, Mohammadpur, Dhaka, Bangladesh.',
      },
      payment: { bkashNumber: '01302824919', nagadNumber: '01302824919', banglaQrUrl: '' },
      status: 'active',
    });
  }
  if (organization.name === 'Bag Shop') organization.name = 'FaizaGallery';
  if (organization.tagline === 'Bags built for how you actually move.') {
    organization.tagline = 'Everyday style, made for you.';
  }
  if (organization.contact?.email === 'support@bagshop.shoppiyo.local') {
    organization.contact.email = 'faizaapparels001@gmail.com';
  }
  if (!organization.contact?.email) organization.contact.email = 'faizaapparels001@gmail.com';
  if (organization.contact?.phone === '+880 1700-000000') {
    organization.contact.phone = '01302824919';
  }
  if (!organization.contact?.phone) organization.contact.phone = '01302824919';
  if (organization.contact?.address === 'Link Road, Narayanganj 1420, Bangladesh') {
    organization.contact.address =
      'Level-5, Plot #24, Block #D, Road #1, Dhaka Udyan, Mohammadpur, Dhaka, Bangladesh.';
  }
  if (!organization.contact?.address) {
    organization.contact.address =
      'Level-5, Plot #24, Block #D, Road #1, Dhaka Udyan, Mohammadpur, Dhaka, Bangladesh.';
  }
  if (!organization.payment?.bkashNumber) organization.set('payment.bkashNumber', '01302824919');
  if (!organization.payment?.nagadNumber) organization.set('payment.nagadNumber', '01302824919');
  await organization.save();

  const existingAdmins = await User.find({ organization: organization._id, role: 'org_admin' });
  const seededPasswordAdmins = [];
  for (const admin of existingAdmins) {
    if (await admin.matchPassword('Admin@1234')) seededPasswordAdmins.push(admin);
  }
  if (seededPasswordAdmins.length > 0) {
    if (!ADMIN_PASSWORD) {
      throw new Error('A seeded admin password is still active. Set a strong ADMIN_PASSWORD before starting the server.');
    }
    const { valid, errors } = validatePasswordStrength(ADMIN_PASSWORD);
    if (!valid) throw new Error(`ADMIN_PASSWORD is too weak: ${errors.join('; ')}`);
    await Promise.all(
      seededPasswordAdmins.map((admin) => {
        admin.password = ADMIN_PASSWORD;
        return admin.save();
      })
    );
  }

  let orgAdmin =
    (await User.findOne({ email: ADMIN_EMAIL, organization: organization._id, role: 'org_admin' })) ||
    (existingAdmins.length === 1 ? existingAdmins[0] : null);
  if (orgAdmin) {
    orgAdmin.name = 'FaizaGallery Admin';
    orgAdmin.email = ADMIN_EMAIL;
    orgAdmin.role = 'org_admin';
    await orgAdmin.save();
  } else {
    if (!ADMIN_PASSWORD) {
      throw new Error('Set a strong ADMIN_PASSWORD before creating the initial admin account.');
    }
    const { valid, errors } = validatePasswordStrength(ADMIN_PASSWORD);
    if (!valid) throw new Error(`ADMIN_PASSWORD is too weak: ${errors.join('; ')}`);
    orgAdmin = await User.create({
      name: 'FaizaGallery Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'org_admin',
      organization: organization._id,
    });
  }

  // Demo categories/products are only (re)written when SEED_DEMO=true.
  // Otherwise every server restart would overwrite real prices, stock and images
  // and bring back demo products that the admin had deleted.
  const seedDemo = process.env.SEED_DEMO === 'true';

  // Remove the built-in demo catalog (placeholder-image products and the demo categories left
  // empty afterwards). Real products are never touched: they have uploaded images, and a
  // category that still has products is kept.
  if (!seedDemo) {
    // (sanitizeFilter is enabled globally, so filter in JavaScript instead of using $regex)
    const demoProducts = (await Product.find({ organization: organization._id })).filter(
      (item) => item.images.length > 0 && item.images.every((src) => /^https:\/\/placehold\.co\//.test(src))
    );
    for (const item of demoProducts) {
      const onlyPlaceholders =
        item.images.length > 0 && item.images.every((src) => /^https:\/\/placehold\.co\//.test(src));
      if (onlyPlaceholders) await item.deleteOne();
    }
    for (const cat of categories) {
      const demoCategory = await Category.findOne({ name: cat.name, organization: organization._id });
      if (demoCategory && (await Product.countDocuments({ category: demoCategory._id })) === 0) {
        await demoCategory.deleteOne();
      }
    }
  }
  for (const cat of seedDemo ? categories : []) {
    let category = await Category.findOne({ name: cat.name, organization: organization._id });

    if (!category) {
      category = await Category.create({
        name: cat.name,
        description: cat.description,
        image: cat.image,
        organization: organization._id,
      });
    } else {
      category.description = cat.description;
      category.image = cat.image;
      await category.save();
    }

    for (const productData of cat.products) {
      const existingProduct = await Product.findOne({
        name: productData.name,
        brand: productData.brand,
        organization: organization._id,
      });

      if (!existingProduct) {
        await Product.create({
          name: productData.name,
          description: productData.description,
          price: productData.price,
          brand: productData.brand,
          stock: productData.stock,
          images: [productData.image],
          category: category._id,
          organization: organization._id,
        });
      } else {
        existingProduct.description = productData.description;
        existingProduct.price = productData.price;
        existingProduct.brand = productData.brand;
        existingProduct.stock = productData.stock;
        existingProduct.images = [productData.image];
        existingProduct.category = category._id;
        await existingProduct.save();
      }
    }
  }

  const sectionCount = await Section.countDocuments({ organization: organization._id, page: 'home' });
  if (sectionCount === 0) {
    await Section.insertMany(
      DEMO_HOME_SECTIONS.map((s) => ({ ...s, organization: organization._id, page: 'home' }))
    );
    console.log('Seeded default home page sections for FaizaGallery.');
  }

  const legacySectionUpdates = [
    {
      filter: { type: 'hero', 'content.heading': 'Bags built for how you actually move.' },
      content: {
        badgeText: 'New Season Collection',
        heading: 'Everyday style, made for you.',
        subheading: 'Discover comfortable, thoughtfully selected clothing for every occasion.',
        ctaText: 'Shop Clothing',
        ctaLink: '/products',
      },
    },
    {
      filter: { type: 'categoryGrid', 'content.subheading': 'Find the right bag for every part of your day.' },
      content: {
        heading: 'Shop by Category',
        subheading: 'Find your next favorite look.',
        limit: 8,
      },
    },
    {
      filter: { type: 'banner', 'content.text': 'Free exchanges within 7 days — shop with confidence.' },
      content: {
        text: 'Fresh styles for every day — shop with confidence.',
        ctaText: 'Read our policy',
        ctaLink: '/refund-policy',
      },
    },
    {
      filter: { type: 'productGrid', 'content.subheading': 'Fresh drops, just landed.' },
      content: {
        heading: 'New Arrivals',
        subheading: 'Fresh styles, just added.',
        source: 'newest',
        limit: 8,
      },
    },
    {
      filter: { type: 'testimonials', 'content.heading': 'Loved by commuters and travelers alike' },
      content: DEMO_HOME_SECTIONS.find((section) => section.type === 'testimonials').content,
    },
  ];
  for (const { filter, content } of legacySectionUpdates) {
    await Section.updateMany({ organization: organization._id, page: 'home', ...filter }, { $set: { content } });
  }

  console.log('\nSeed complete!');
  console.log('----------------------------------------');
  console.log(`FaizaGallery admin login  ->  email: ${orgAdmin.email}  (password is configured privately)`);
  console.log(`Storefront  ->  /store/${organization.slug}`);
  console.log('----------------------------------------');
};

const run = async () => {
  await connectDB();
  try {
    await ensureSeedData();
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  run().catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
}
