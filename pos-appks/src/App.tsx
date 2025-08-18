import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // Yeh line zaroori hai
import type { Product, OrderItem } from './types';

// Naye types define karen
type Order = {
  id: number;
  total_amount: string;
  discount: string;
  created_at: string;
};

type FullOrderDetails = Order & {
    items: OrderItem[];
};

function App() {
  const [isOrderPanelOpen, setIsOrderPanelOpen] = useState(true);
  const [order, setOrder] = useState<OrderItem[]>([]);
  const [cashReceived, setCashReceived] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductStock, setNewProductStock] = useState('');
  const [paymentMessage, setPaymentMessage] = useState('');

  const [activeView, setActiveView] = useState('sales');
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<FullOrderDetails | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const fetchOrderDetails = async (id: number) => {
    try {
      const response = await axios.get(`/api/orders/${id}`);
      setSelectedOrder(response.data);
    } catch (error) {
      console.error("Error fetching order details:", error);
    }
  };

  useEffect(() => {
    if (activeView === 'sales') {
      fetchProducts();
    } else if (activeView === 'orders') {
      fetchOrders();
    }
  }, [activeView]);

  const handleAddProduct = async () => {
    try {
      const newProduct = {
        name: newProductName,
        price: parseFloat(newProductPrice),
        stock: parseInt(newProductStock)
      };
      await axios.post('/api/products', newProduct);
      setNewProductName('');
      setNewProductPrice('');
      setNewProductStock('');
      fetchProducts(); // Refresh product list
    } catch (error) {
      console.error("Error adding product:", error);
    }
  };
  
  const handleAddToOrder = (product: Product) => {
    const existingItem = order.find(item => item.id === product.id);
    if (existingItem) {
      setOrder(order.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setOrder([...order, { ...product, quantity: 1, price: parseFloat(product.price) }]);
    }
  };
  
  const handleUpdateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setOrder(order.filter(item => item.id !== id));
    } else {
      setOrder(order.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const handleRemoveItem = (id: number) => {
    setOrder(order.filter(item => item.id !== id));
  };
  
  const handleProcessPayment = async () => {
    setPaymentMessage('');
    if (order.length === 0) {
      setPaymentMessage("Order khali hai, pehle kuch products add karen.");
      return;
    }
    
    // Check if totalAmount is a valid number before sending
    const calculatedTotal = order.reduce((total, item) => total + item.price * item.quantity, 0);
    const totalWithDiscount = calculatedTotal - discount;

    if (totalWithDiscount <= 0) {
        setPaymentMessage("Discount total amount se ziyada hai. Payment nahi ho sakti.");
        return;
    }
    
    try {
      const response = await axios.post('/api/orders', { order, totalAmount: totalWithDiscount, discount });
      
      const updatedProducts = products.map(p => {
        const orderedItem = order.find(item => item.id === p.id);
        if (orderedItem) {
          return { ...p, stock: p.stock - orderedItem.quantity };
        }
        return p;
      });
      setProducts(updatedProducts);
      setPaymentMessage(response.data.message);
      setOrder([]);
      setCashReceived(0);
      setDiscount(0);
      setDiscountPercentage(0);
      setIsOrderPanelOpen(false); // Panel band karen
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Payment process mein masla hua.";
      setPaymentMessage(errorMessage);
    }
  };

  const handleApplyDiscount = () => {
    const total = order.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountAmount = total * (discountPercentage / 100);
    setDiscount(discountAmount);
  };
  
  const handleResetStock = async () => {
    try {
      await axios.put('/api/products/reset-stock');
      fetchProducts(); // Refresh products list
      alert("All product stock has been reset to 100.");
    } catch (error) {
      console.error("Error resetting stock:", error);
      alert("Stock reset karne mein masla hua.");
    }
  };

  const totalAmount = order.reduce((sum, item) => sum + item.price * item.quantity, 0) - discount;
  const changeDue = cashReceived - totalAmount;

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="pos-main-layout">
        <section className="product-catalog">
            <header className="main-header">
              <h1>Sales Terminal</h1>
              <div className="pos-search">
                  <input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
            </header>
            <div className="product-list">
                {filteredProducts.map(product => (
                    <div key={product.id} className="product-card" onClick={() => handleAddToOrder(product)}>
                        <img src={`https://placehold.co/150x150.png?text=${product.name}`} alt={product.name} />
                        <h3>{product.name}</h3>
                        <p>{product.price} SAR</p>
                        <p>Stock: {product.stock}</p>
                    </div>
                ))}
            </div>

            <div className="manage-products">
                <h2>Manage Products</h2>
                <div className="add-product-form">
                    <input type="text" placeholder="Product Name" value={newProductName} onChange={(e) => setNewProductName(e.target.value)} />
                    <input type="number" placeholder="Price" value={newProductPrice} onChange={(e) => setNewProductPrice(e.target.value)} />
                    <input type="number" placeholder="Stock" value={newProductStock} onChange={(e) => setNewProductStock(e.target.value)} />
                    <button onClick={handleAddProduct}>Add Product</button>
                    <button onClick={handleResetStock} className="reset-stock-btn">Reset All Stock</button>
                </div>
            </div>
        </section>

        {isOrderPanelOpen && (
          <aside className="pos-right-panel">
            <div className="order-panel-header">
                <h2>Current Order</h2>
                <button className="close-panel-btn" onClick={() => setIsOrderPanelOpen(false)}>X</button>
            </div>
            <div className="order-summary">
              <ul>
                {order.map(item => (
                  <li key={item.id}>
                    <span>{item.name}</span>
                    <div className="quantity-controls">
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <span>{item.price * item.quantity} SAR</span>
                    <button onClick={() => handleRemoveItem(item.id)}>X</button>
                  </li>
                ))}
              </ul>

              <div className="discount-section">
                  <label htmlFor="discount">Discount:</label>
                  <input
                      type="number"
                      id="discount"
                      placeholder="Discount %"
                      value={discountPercentage}
                      onChange={e => setDiscountPercentage(parseFloat(e.target.value) || 0)}
                  />
                  <button 
                      onClick={handleApplyDiscount} 
                      className="apply-discount-btn"
                  >
                      Apply Discount
                  </button>
              </div>

              <div className="total-amount">Total: {totalAmount.toFixed(2)} SAR</div>
            </div>
            
            <div className="payment-section">
              <label htmlFor="cashReceived">Cash Received:</label>
              <input 
                type="text"
                id="cashReceived"
                value={cashReceived}
                onChange={e => setCashReceived(parseFloat(e.target.value) || 0)}
              />
              <div className="change-due">Change: {changeDue.toFixed(2)} SAR</div>
            </div>
            <button 
              className="checkout-btn"
              onClick={handleProcessPayment}
            >
              Process Payment
            </button>
            {paymentMessage && (
              <div className="payment-message">
                {paymentMessage.split('\n').map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            )}
          </aside>
        )}
    </div>
  );
}

export default App;