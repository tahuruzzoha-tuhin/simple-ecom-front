import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:8000/product_management/tapi';

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Debug effect to log state changes
  useEffect(() => {
    console.log('Current state:', {
      loading,
      error,
      productsCount: products.length,
      categoriesCount: categories.length,
      selectedCategory
    });
  }, [loading, error, products, categories, selectedCategory]);

  useEffect(() => {
    console.log('Component mounted - fetching data');
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    console.log('Selected category changed:', selectedCategory);
    if (selectedCategory === 'all') {
      fetchProducts();
    } else {
      fetchProductsByCategory(selectedCategory);
    }
  }, [selectedCategory]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching products from:', `${API_BASE_URL}/products/`);
      
      const response = await fetch(`${API_BASE_URL}/products/`);
      console.log('Products response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Products data received:', data);
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setProducts(data);
      } else {
        console.error('Expected array but got:', typeof data, data);
        setProducts([]);
      }
      
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(`Failed to load products: ${err.message}`);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      console.log('Fetching categories from:', `${API_BASE_URL}/categories/`);
      const response = await fetch(`${API_BASE_URL}/categories/`);
      console.log('Categories response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Categories data received:', data);
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setCategories(data);
      } else {
        console.error('Expected array but got:', typeof data, data);
        setCategories([]);
      }
      
    } catch (err) {
      console.error('Error fetching categories:', err);
      setCategories([]);
    }
  };

  const fetchProductsByCategory = async (categorySlug) => {
    try {
      setLoading(true);
      setError('');
      console.log('Fetching products by category:', categorySlug);
      
      const response = await fetch(`${API_BASE_URL}/products/category/${categorySlug}/`);
      console.log('Category products response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Category products data:', data);
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setProducts(data);
      } else {
        console.error('Expected array but got:', typeof data, data);
        setProducts([]);
      }
      
    } catch (err) {
      console.error('Error fetching products by category:', err);
      setError(`Failed to load products: ${err.message}`);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    try {
      return `$${parseFloat(price).toFixed(2)}`;
    } catch (error) {
      return `$${price}`;
    }
  };

  const getStockStatus = (stock) => {
    const stockNum = parseInt(stock);
    if (stockNum === 0) return 'out-of-stock';
    if (stockNum < 10) return 'low-stock';
    return 'in-stock';
  };

  // Render loading state
  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Product Catalog</h1>
        <div className="category-filter">
          <label htmlFor="category-select">Filter by Category: </label>
          <select 
            id="category-select"
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="error-message">
            Error: {error}
          </div>
        )}

        <div className="products-grid">
          {!loading && products.length === 0 && !error ? (
            <div className="no-products">No products found</div>
          ) : (
            products.map(product => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  {product.image ? (
                    <img 
                      src={`http://localhost:8000${product.image}`} 
                      alt={product.name}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>
                
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-category">{product.category_name}</p>
                  <p className="product-description">
                    {product.description || 'No description available'}
                  </p>
                  
                  <div className="product-details">
                    <span className="product-price">{formatPrice(product.price)}</span>
                    <span className={`stock-status ${getStockStatus(product.stock)}`}>
                      {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                    </span>
                  </div>
                  
                  <div className="product-rating">
                    {'★'.repeat(Math.min(5, Math.max(0, product.rating)))}
                    {'☆'.repeat(Math.max(0, 5 - product.rating))}
                  </div>
                  
                  <div className="product-availability">
                    {product.available ? (
                      <span className="available">Available</span>
                    ) : (
                      <span className="not-available">Not Available</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {products.length > 0 && (
          <div className="products-summary">
            Showing {products.length} product{products.length !== 1 ? 's' : ''}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;