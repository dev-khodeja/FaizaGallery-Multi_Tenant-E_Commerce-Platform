import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';
import { useCart } from '../context/CartContext.jsx';
import Loader from '../components/Loader.jsx';
import Rating from '../components/Rating.jsx';

export default function ProductDetail() {
  const { apiBase, routeBase, organization } = useOrg();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!organization) return;
    setLoading(true);
    api
      .get(`${apiBase}/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setActiveImage(0);
        setQty(1);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [apiBase, organization, id]);

  if (loading) return <Loader />;
  if (!product) return <p className="text-center py-20 text-gray-500">Product not found.</p>;

  const images = product.images?.length ? product.images : [''];

  const handleAddToCart = () => {
    addItem({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      price: product.price,
      qty,
      stock: product.stock,
    });
    toast.success('Added to cart');
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate(`${routeBase}/cart`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid md:grid-cols-2 gap-10">
      <div>
        <div className="group aspect-[3/4] w-full bg-gray-100 rounded-2xl overflow-hidden">
          <img
            src={getImageUrl(images[activeImage])}
            alt={product.name}
            className="w-full h-full object-cover object-top"
          />
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 mt-3">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`group h-16 w-16 rounded-lg overflow-hidden border-2 transition-colors ${
                  i === activeImage ? 'border-brand-600' : 'border-transparent'
                }`}
              >
                <img
                  src={getImageUrl(img)}
                  alt=""
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div>
          {product.category?.name && (
            <span className="text-xs uppercase tracking-wide text-brand-600 font-semibold">
              {product.category.name}
            </span>
          )}
          <h1 className="text-2xl font-display font-bold text-gray-900 mt-1">{product.name}</h1>
          {product.brand && <p className="text-sm text-gray-400 mt-1">Brand: {product.brand}</p>}
          <div className="mt-2">
            <Rating value={product.rating} numReviews={product.numReviews} />
          </div>
        </div>

        <p className="text-3xl font-bold text-gradient">৳{product.price.toLocaleString()}</p>

        <p className="text-gray-600 leading-relaxed">{product.description}</p>

        <p className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
          {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
        </p>

        {product.stock > 0 && (
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600">Qty</label>
            <select
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex gap-3 mt-2">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex-1 border-2 border-brand-600 text-brand-700 font-semibold py-2.5 rounded-full hover:bg-brand-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Add to Cart
          </button>
          <button
            onClick={handleBuyNow}
            disabled={product.stock === 0}
            className="flex-1 bg-brand-gradient text-white font-semibold py-2.5 rounded-full hover:shadow-glow hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0 transition-all"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
