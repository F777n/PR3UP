import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { productsAPI } from '../api/products';

const Home = () => {
  const [products, setProducts] = useState([]);

  async function getProducts() {
    const data = await productsAPI.getAll(); 
    setProducts(data);
  }

  useEffect(() => {
    getProducts(); 
  }, []);

  return (
    <div className="page">
      <h2>Каталог товаров</h2>
      <div className="products-grid">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Home;
