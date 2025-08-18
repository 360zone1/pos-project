import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import Orders from './components/Orders';

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeView] = useState('sales');

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="App">
      <header className="app-header">
        <h1>POS Project</h1>
      </header>
      <div className="main-content">
        {activeView === 'sales' && (
          <>
            <div className="products-container">
              <ProductList products={products} />
            </div>
            <div className="cart-container">
              <Cart />
            </div>
          </>
        )}
        {activeView === 'orders' && (
          <div className="orders-container">
            <Orders />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;