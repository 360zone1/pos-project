import { useState } from 'react';
import './App.css';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import Orders from './components/Orders';

function App() {
  const [activeView] = useState('sales');
  
  return (
    <div className="App">
      <header className="app-header">
        <h1>POS Project</h1>
      </header>
      <div className="main-content">
        {activeView === 'sales' && (
          <>
            <div className="products-container">
              <ProductList />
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