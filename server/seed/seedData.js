const img = (text, color) => `https://placehold.co/600x400/${color}/ffffff?text=${encodeURIComponent(text)}&font=roboto`;

export const categories = [
  {
    name: "Women's Wear",
    description: 'Everyday dresses, tops, and coordinated outfits.',
    image: img("Women's Wear", 'be185d'),
    products: [
      { name: 'Floral Everyday Dress', description: 'A breezy floral dress with a comfortable fit for everyday outings.', price: 2450, brand: 'Faiza Collection', stock: 24, image: img('Floral Dress', 'be185d') },
      { name: 'Classic Cotton Kurti', description: 'Soft breathable cotton kurti with elegant everyday detailing.', price: 1650, brand: 'Faiza Collection', stock: 30, image: img('Cotton Kurti', 'be185d') },
      { name: 'Linen Blend Co-ord Set', description: 'A relaxed two-piece set made for effortless everyday styling.', price: 3200, brand: 'Faiza Collection', stock: 18, image: img('Co-ord Set', 'be185d') },
      { name: 'Printed Long Tunic', description: 'A versatile printed tunic that pairs beautifully with trousers or denim.', price: 1950, brand: 'Faiza Collection', stock: 22, image: img('Printed Tunic', 'be185d') },
    ],
  },
  {
    name: "Men's Wear",
    description: 'Comfortable shirts and essentials for work and weekends.',
    image: img("Men's Wear", '1d4ed8'),
    products: [
      { name: 'Oxford Cotton Shirt', description: 'A polished cotton shirt with a comfortable regular fit.', price: 2250, brand: 'Faiza Collection', stock: 20, image: img('Oxford Shirt', '1d4ed8') },
      { name: 'Casual Linen Shirt', description: 'Lightweight linen-blend shirt for warm days and relaxed occasions.', price: 2100, brand: 'Faiza Collection', stock: 18, image: img('Linen Shirt', '1d4ed8') },
      { name: 'Everyday Polo T-shirt', description: 'A soft cotton polo with a neat collar and easy everyday fit.', price: 1250, brand: 'Faiza Collection', stock: 32, image: img('Polo T-shirt', '1d4ed8') },
      { name: 'Classic Chino Trousers', description: 'Versatile straight-fit chinos with a comfortable stretch waist.', price: 2450, brand: 'Faiza Collection', stock: 16, image: img('Chino Trousers', '1d4ed8') },
    ],
  },
  {
    name: 'Modest Wear',
    description: 'Thoughtfully selected modest styles for every occasion.',
    image: img('Modest Wear', '7c3aed'),
    products: [
      { name: 'Embroidered Abaya', description: 'A graceful everyday abaya with subtle embroidery and a flowing silhouette.', price: 3850, brand: 'Faiza Collection', stock: 12, image: img('Embroidered Abaya', '7c3aed') },
      { name: 'Premium Jersey Hijab', description: 'Soft stretch jersey hijab designed for a secure and comfortable drape.', price: 650, brand: 'Faiza Collection', stock: 40, image: img('Jersey Hijab', '7c3aed') },
      { name: 'Printed Salwar Kameez', description: 'A coordinated printed outfit with a comfortable everyday cut.', price: 2950, brand: 'Faiza Collection', stock: 14, image: img('Salwar Kameez', '7c3aed') },
      { name: 'Lightweight Open Abaya', description: 'An airy open-front layer that works beautifully over everyday outfits.', price: 3100, brand: 'Faiza Collection', stock: 15, image: img('Open Abaya', '7c3aed') },
    ],
  },
  {
    name: 'Kidswear',
    description: 'Soft, comfortable clothing for little ones.',
    image: img('Kidswear', '0891b2'),
    products: [
      { name: 'Kids Cotton Kurti Set', description: 'A soft cotton kurti and leggings set made for play and family outings.', price: 1450, brand: 'Faiza Collection', stock: 20, image: img('Kids Kurti Set', '0891b2') },
      { name: 'Boys Everyday Shirt', description: 'A lightweight button-up shirt with an easy fit for active days.', price: 1100, brand: 'Faiza Collection', stock: 18, image: img('Kids Shirt', '0891b2') },
      { name: 'Girls Floral Frock', description: 'A cheerful floral frock with a soft lining and comfortable waist.', price: 1550, brand: 'Faiza Collection', stock: 16, image: img('Floral Frock', '0891b2') },
      { name: 'Kids Lounge Set', description: 'A breathable cotton top and trouser set for relaxing at home.', price: 1250, brand: 'Faiza Collection', stock: 24, image: img('Kids Lounge Set', '0891b2') },
    ],
  },
  {
    name: 'Fashion Accessories',
    description: 'Finishing touches to complete your everyday look.',
    image: img('Fashion Accessories', 'b45309'),
    products: [
      { name: 'Soft Cotton Scarf', description: 'A lightweight, versatile scarf in a soft-touch cotton blend.', price: 750, brand: 'Faiza Collection', stock: 28, image: img('Cotton Scarf', 'b45309') },
      { name: 'Everyday Canvas Tote', description: 'A durable tote with sturdy handles for daily essentials.', price: 950, brand: 'Faiza Collection', stock: 26, image: img('Canvas Tote', 'b45309') },
      { name: 'Minimal Leather Belt', description: 'A clean, timeless belt with an adjustable fit.', price: 1150, brand: 'Faiza Collection', stock: 20, image: img('Leather Belt', 'b45309') },
      { name: 'Classic Sunglasses', description: 'Lightweight sunglasses with a versatile frame for everyday wear.', price: 1350, brand: 'Faiza Collection', stock: 18, image: img('Classic Sunglasses', 'b45309') },
    ],
  },
];
