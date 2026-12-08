import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Shop.css';
import { getCachedProducts } from '../lib/preload';

interface Product {
  _id: string;
  name: string;
  description: string;
  category: string;
  pointsCost: number;
  imageUrl?: string;
  stock: number;
}

const Shop = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>(() => getCachedProducts() ?? []);
  const [loading, setLoading] = useState(() => getCachedProducts() === null);
  const [message, setMessage] = useState('');
  const [slowLoad, setSlowLoad] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    if (getCachedProducts()) { setLoading(false); return; }
    fetchProducts();
    const t = setTimeout(() => setSlowLoad(true), 6000);
    return () => clearTimeout(t);
  }, []);

  // Get all products from API
  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/shop');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Redeem a product
  const redeemProduct = async (productId: string, pointsCost: number) => {
    if (!user) {
      setMessage('Please login to redeem products');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (user.points < pointsCost) {
      setMessage('Insufficient points');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (!window.confirm(`Redeem ${pointsCost} points for this product?`)) {
      return;
    }

    try {
      const response = await axios.post(`/api/shop/${productId}/redeem`);
      setMessage(response.data.message || 'Product redeemed successfully!');
      setTimeout(() => setMessage(''), 3000);
      
      // Refresh user data and products
      fetchProducts();
      window.location.reload(); // Simple way to refresh user points
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to redeem product');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  // Filter products by category
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  // Get unique categories
  const categories = ['all', ...new Set(products.map(p => p.category))];

  if (loading) {
    return (
      <div className="loading">
        {slowLoad ? 'Fetching shop items from the app...' : 'Loading shop...'}
      </div>
    );
  }

  return (
    <div className="shop-page">
      <div className="shop-header">
        <h1>Rewards Shop</h1>
        <p className="shop-subtitle">Redeem your coins for exclusive in-game items and cosmetics.</p>
        {user && (
          <div className="points-display">
            <span className="points-label">Your Points:</span>
            <span className="points-value">{user.points.toLocaleString('en-US')}</span>
          </div>
        )}
      </div>

      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      {/* Category filter */}
      <div className="category-filter">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      <div className="products-grid">
        {filteredProducts.length === 0 ? (
          <p className="no-products">Products coming soon.</p>
        ) : (
          filteredProducts.map((product) => (
            <div key={product._id} className="product-card">
              {product.imageUrl && (
                <div className="product-image">
                  <img src={product.imageUrl} alt={product.name} />
                </div>
              )}
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-footer">
                  <div className="product-cost">
                    <span className="cost-label">Cost:</span>
                    <span className="cost-value">{product.pointsCost.toLocaleString('en-US')} pts</span>
                  </div>
                  {product.stock >= 0 && (
                    <div className="product-stock">
                      {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => redeemProduct(product._id, product.pointsCost)}
                  className="redeem-btn"
                  disabled={!user || user.points < product.pointsCost || (product.stock >= 0 && product.stock === 0)}
                >
                  {!user 
                    ? 'Login to Redeem' 
                    : user.points < product.pointsCost 
                    ? 'Insufficient Points'
                    : product.stock === 0
                    ? 'Out of Stock'
                    : 'Redeem Now'
                  }
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Shop;




