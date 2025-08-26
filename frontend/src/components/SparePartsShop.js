import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/SparePartsShop.css';

function SparePartsShop() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    pendingOrders: 0
  });
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stockQuantity: '',
    brand: '',
    model: '',
    year: '',
    condition: 'new'
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Banner slider state
  const [currentSlide, setCurrentSlide] = useState(0);

  // Banner content with online spare parts shop images
  const bannerSlides = [
    {
      title: "Premium Auto Parts",
      subtitle: "Genuine OEM parts for all vehicle brands",
      image: "https://images.unsplash.com/photo-1580128633043-4e3c3a02aadb?q=80&w=1600&auto=format&fit=crop"
    },
    {
      title: "Fast & Reliable",
      subtitle: "Quick delivery and expert installation support",
      image: "https://images.unsplash.com/photo-1555952517-2e8e729e0b44?q=80&w=1600&auto=format&fit=crop"
    },
    {
      title: "Quality Guaranteed",
      subtitle: "All parts come with warranty and easy returns",
      image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?q=80&w=1600&auto=format&fit=crop"
    }
  ];

  // Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [bannerSlides.length]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [navigate]);

  // Refresh data when orders tab is selected
  useEffect(() => {
    if (activeTab === 'orders') {
      fetchDashboardData();
    }
  }, [activeTab]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      const [productsRes, ordersRes, statsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/spare-parts/my-products', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/spare-parts/orders', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/spare-parts/stats', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setProducts(productsRes.data);
      setOrders(ordersRes.data);
      setStats(statsRes.data);
      
      console.log('Dashboard data fetched successfully:', {
        products: productsRes.data.length,
        orders: ordersRes.data.length,
        stats: statsRes.data
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePhoto = () => {
    setPhoto(null);
    setPhotoPreview('');
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      let formData;
      if (photo) {
        formData = new FormData();
        Object.entries(newProduct).forEach(([key, value]) => {
          formData.append(key, value);
        });
        formData.append('photo', photo);
      }
      await axios.post(
        'http://localhost:5000/api/spare-parts/products',
        photo ? formData : newProduct,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            ...(photo ? { 'Content-Type': 'multipart/form-data' } : {})
          }
        }
      );
      setNewProduct({
        name: '',
        description: '',
        price: '',
        category: '',
        stockQuantity: '',
        brand: '',
        model: '',
        year: '',
        condition: 'new'
      });
      setPhoto(null);
      setPhotoPreview('');
      setShowAddForm(false);
      navigate('/shop');
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/spare-parts/products/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchDashboardData();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowOrderModal(true);
  };

  const handleAcceptOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to accept this order?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.put(`http://localhost:5000/api/spare-parts/orders/${orderId}/status`, {
          status: 'accepted'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchDashboardData();
        alert('Order accepted successfully!');
      } catch (error) {
        console.error('Error accepting order:', error);
        alert('Failed to accept order');
      }
    }
  };

  const handleRejectOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to reject this order?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.put(`http://localhost:5000/api/spare-parts/orders/${orderId}/status`, {
          status: 'rejected'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchDashboardData();
        alert('Order rejected successfully!');
      } catch (error) {
        console.error('Error rejecting order:', error);
        alert('Failed to reject order');
      }
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/spare-parts/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchDashboardData();
        alert('Order deleted successfully!');
      } catch (error) {
        console.error('Error deleting order:', error);
        alert('Failed to delete order');
      }
    }
  };

  const closeOrderModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
  };

  const renderDashboard = () => {
    const lowStockProducts = products.filter(p => Number(p.stockQuantity) <= 5);
    const recentOrders = orders.slice(0, 5);
    const categoryCounts = products.reduce((acc, p) => {
      const key = p.category || 'Other';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const avgOrderValue = orders.length > 0
      ? Math.round(orders.reduce((sum, o) => sum + (o.total || 0), 0) / orders.length)
      : 0;

    return (
      <>
        <div className="dashboard-grid">
          <div className="stat-card">
            <i className="fas fa-dollar-sign"></i>
            <h3>Total Revenue</h3>
            <p>Rs. {stats.totalRevenue}</p>
          </div>
          <div className="stat-card">
            <i className="fas fa-shopping-cart"></i>
            <h3>Total Orders</h3>
            <p>{stats.totalOrders}</p>
          </div>
          <div className="stat-card">
            <i className="fas fa-box"></i>
            <h3>Total Products</h3>
            <p>{stats.totalProducts}</p>
          </div>
          <div className="stat-card">
            <i className="fas fa-clock"></i>
            <h3>Pending Orders</h3>
            <p>{stats.pendingOrders}</p>
          </div>
        </div>

        <div className="dashboard-widgets">
          <div className="widget-card quick-actions-card">
            <div className="widget-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-actions">
              <button 
                className="qa-btn primary"
                onClick={() => { setActiveTab('products'); setShowAddForm(true); }}
              >
                <i className="fas fa-plus"></i> Add Product
              </button>
              <button 
                className="qa-btn"
                onClick={() => setActiveTab('orders')}
              >
                <i className="fas fa-receipt"></i> View Orders
              </button>
              <button 
                className="qa-btn"
                onClick={() => navigate('/shop-now')}
              >
                <i className="fas fa-store"></i> Shop Now
              </button>
              <button 
                className="qa-btn"
                onClick={() => navigate('/shop')}
              >
                <i className="fas fa-globe"></i> View Shop
              </button>
            </div>
            <div className="mini-stats">
              <div className="mini-stat">
                <span className="label">Avg Order</span>
                <span className="value">Rs. {avgOrderValue}</span>
              </div>
              <div className="mini-stat">
                <span className="label">In Stock</span>
                <span className="value">{products.length - lowStockProducts.length}</span>
              </div>
              <div className="mini-stat">
                <span className="label">Low Stock</span>
                <span className="value warning">{lowStockProducts.length}</span>
              </div>
            </div>
          </div>

          <div className="widget-card">
            <div className="widget-header">
              <h3>Low Stock Alerts</h3>
            </div>
            {lowStockProducts.length === 0 ? (
              <div className="empty-widget">All products are sufficiently stocked.</div>
            ) : (
              <ul className="widget-list">
                {lowStockProducts.slice(0, 6).map(p => (
                  <li key={p._id} className="widget-item">
                    <div className="item-main">
                      <span className="item-title">{p.name}</span>
                      <span className="chip danger">{p.stockQuantity} left</span>
                    </div>
                    <div className="item-sub">{p.brand} · {p.model} · {p.year}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="widget-card">
            <div className="widget-header">
              <h3>Recent Orders</h3>
            </div>
            {recentOrders.length === 0 ? (
              <div className="empty-widget">No recent orders.</div>
            ) : (
              <ul className="widget-list">
                {recentOrders.map(o => (
                  <li key={o._id} className="widget-item">
                    <div className="item-main">
                      <span className="item-title">#{String(o._id).slice(-6)}</span>
                      <span className={`chip ${String(o.status || '').toLowerCase()}`}>{o.status}</span>
                    </div>
                    <div className="item-sub">{new Date(o.createdAt).toLocaleDateString()} · Rs. {o.total}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="widget-card">
            <div className="widget-header">
              <h3>Inventory Breakdown</h3>
            </div>
            <div className="chips">
              {Object.entries(categoryCounts).map(([cat, count]) => (
                <span key={cat} className="chip neutral">{cat}: {count}</span>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderOrders = () => (
    <div className="orders-section">
      <div className="section-header">
        <h2>Recent Orders</h2>
        <button 
          className="refresh-btn" 
          onClick={fetchDashboardData}
          title="Refresh orders"
          disabled={isLoading}
        >
          <i className={`fas ${isLoading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i> 
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      <div className="table-container">
        {orders.length === 0 ? (
          <div className="no-orders">
            <i className="fas fa-shopping-cart"></i>
            <h3>No orders yet</h3>
            <p>Orders will appear here once customers make purchases.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Products</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td>#{order._id.slice(-6)}</td>
                  <td>{order.customerName}</td>
                  <td>{order.items.length} items</td>
                  <td>Rs. {order.total}</td>
                  <td>
                    <span className={`status ${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="order-actions">
                    <button 
                      className="action-btn view-btn" 
                      onClick={() => handleViewOrder(order)}
                      title="View Order Details"
                    >
                      <i className="fas fa-eye"></i>
                    </button>
                    {order.status === 'pending' && (
                      <>
                        <button 
                          className="action-btn accept-btn" 
                          onClick={() => handleAcceptOrder(order._id)}
                          title="Accept Order"
                        >
                          <i className="fas fa-check"></i>
                        </button>
                        <button 
                          className="action-btn reject-btn" 
                          onClick={() => handleRejectOrder(order._id)}
                          title="Reject Order"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </>
                    )}
                    <button 
                      className="action-btn delete-btn" 
                      onClick={() => handleDeleteOrder(order._id)}
                      title="Delete Order"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  return (
    <div className="spare-parts-shop">
      <header>
        <nav>
          <div className="logo">
            <h1>RoadGuard - Spare Parts Shop</h1>
          </div>
          <div className="nav-menu">
            <button 
              className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={`nav-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              Products
            </button>
            <button 
              className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Orders
            </button>
            <button 
              className={`nav-btn`}
              onClick={() => navigate('/shop')}
            >
              Shop
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </nav>
      </header>

      <section className="shop-banner">
        <div className="banner-content">
          <h1>Welcome to Spareparts Shop</h1>
          <p>Quality Auto Parts for Every Vehicle</p>
        </div>
      </section>

      <main>
        {activeTab === 'dashboard' && renderDashboard()}
        
        {activeTab === 'products' && (
          <>
            <div className="section-header">
              <h2>My Products</h2>
              <button className="add-product-btn" onClick={() => setShowAddForm(true)}>
                Add New Product
              </button>
            </div>

            {showAddForm && (
              <div className="add-product-form">
                <h2>Add New Product</h2>
                <form onSubmit={handleAddProduct} encType="multipart/form-data">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Product Name</label>
                      <input
                        type="text"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Brand</label>
                      <input
                        type="text"
                        value={newProduct.brand}
                        onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Model</label>
                      <input
                        type="text"
                        value={newProduct.model}
                        onChange={(e) => setNewProduct({...newProduct, model: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Year</label>
                      <input
                        type="text"
                        value={newProduct.year}
                        onChange={(e) => setNewProduct({...newProduct, year: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Price (Rs.)</label>
                      <input
                        type="number"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock Quantity</label>
                      <input
                        type="number"
                        value={newProduct.stockQuantity}
                        onChange={(e) => setNewProduct({...newProduct, stockQuantity: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <select
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="Engine Parts">Engine Parts</option>
                        <option value="Brake System">Brake System</option>
                        <option value="Suspension">Suspension</option>
                        <option value="Electrical">Electrical</option>
                        <option value="Body Parts">Body Parts</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Condition</label>
                      <select
                        value={newProduct.condition}
                        onChange={(e) => setNewProduct({...newProduct, condition: e.target.value})}
                        required
                      >
                        <option value="new">New</option>
                        <option value="used">Used</option>
                        <option value="refurbished">Refurbished</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group full-width">
                    <label>Description</label>
                    <textarea
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Product Photo</label>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} />
                    {photoPreview && (
                      <div style={{ margin: '1rem 0', position: 'relative', display: 'inline-block' }}>
                        <img src={photoPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                        <button
                          type="button"
                          onClick={handleDeletePhoto}
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            background: 'rgba(30,58,138,0.85)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '50%',
                            width: 32,
                            height: 32,
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            fontSize: 18,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                          }}
                          aria-label="Delete picture"
                        >
                          &times;
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="form-buttons">
                    <button type="submit" className="submit-btn">Add Product</button>
                    <button type="button" className="cancel-btn" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="products-grid">
              {products.map(product => (
                <div key={product._id} className="product-card">
                  <div className="product-header">
                    <h3>{product.name}</h3>
                    <span className={`condition ${product.condition}`}>
                      {product.condition}
                    </span>
                  </div>
                  <div className="product-image">
                    {product.photo ? (
                      <img src={`http://localhost:5000${product.photo}`} alt={product.name} />
                    ) : (
                      <div className="no-image">
                        <i className="fas fa-image"></i>
                      </div>
                    )}
                  </div>
                  <p className="brand-model">{product.brand} {product.model} ({product.year})</p>
                  <p className="description">{product.description}</p>
                  <p className="price">Rs. {product.price}</p>
                  <p className="stock">Stock: {product.stockQuantity}</p>
                  <p className="category">{product.category}</p>
                  <div className="product-actions">
                    <button className="edit-btn">
                      <i className="fas fa-edit"></i> Edit
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteProduct(product._id)}
                    >
                      <i className="fas fa-trash"></i> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'orders' && renderOrders()}
      </main>

      {/* Banner Slider */}
      <section className="banner-slider">
        <div className="banner-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
          {bannerSlides.map((slide, index) => (
            <div key={index} className="banner-slide">
              <div className="banner-image">
                <img src={slide.image} alt={slide.title} />
              </div>
              <div className="banner-content">
                <h2>{slide.title}</h2>
                <p>{slide.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="banner-dots">
          {bannerSlides.map((_, index) => (
            <button
              key={index}
              className={`banner-dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Page Footer */}
      <footer className="shop-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <h3>RoadGuard</h3>
            <p>Reliable auto parts for every journey.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Shop</h4>
              <ul>
                <li><button className="linklike" onClick={() => setActiveTab('products')}>My Products</button></li>
                <li><button className="linklike" onClick={() => setActiveTab('orders')}>Orders</button></li>
                <li><button className="linklike" onClick={() => navigate('/shop-now')}>Shop Now</button></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Categories</h4>
              <ul>
                <li>Engine Parts</li>
                <li>Brake System</li>
                <li>Suspension</li>
                <li>Electrical</li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Contact</h4>
              <ul>
                <li><i className="fas fa-envelope"></i> support@roadguard.app</li>
                <li><i className="fas fa-phone"></i> +94 11 234 5678</li>
              </ul>
              <div className="socials">
                <a href="#" aria-label="Facebook"><i className="fab fa-facebook"></i></a>
                <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
                <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} RoadGuard. All rights reserved.</span>
        </div>
      </footer>

      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div className="modal-overlay" onClick={closeOrderModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details</h2>
              <button className="close-modal" onClick={closeOrderModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="order-info">
                <div className="info-section">
                  <h3>Order Information</h3>
                  <p><strong>Order ID:</strong> #{selectedOrder._id.slice(-6)}</p>
                  <p><strong>Date:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                  <p><strong>Status:</strong> 
                    <span className={`status ${selectedOrder.status.toLowerCase()}`}>
                      {selectedOrder.status}
                    </span>
                  </p>
                  <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                </div>

                <div className="info-section">
                  <h3>Customer Information</h3>
                  <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                  <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
                  <p><strong>Address:</strong> {selectedOrder.customerAddress}</p>
                  <p><strong>City:</strong> {selectedOrder.customerCity}</p>
                  <p><strong>Postal Code:</strong> {selectedOrder.customerPostalCode}</p>
                </div>

                <div className="info-section">
                  <h3>Order Items</h3>
                  <div className="order-items-list">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <div className="item-details">
                          <h4>{item.name}</h4>
                          <p><strong>Brand:</strong> {item.brand}</p>
                          <p><strong>Model:</strong> {item.model}</p>
                          <p><strong>Year:</strong> {item.year}</p>
                          <p><strong>Quantity:</strong> {item.quantity}</p>
                          <p><strong>Price:</strong> Rs. {item.price.toLocaleString()}</p>
                          <p><strong>Subtotal:</strong> Rs. {(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="info-section">
                  <h3>Order Summary</h3>
                  <div className="order-summary">
                    <p><strong>Subtotal:</strong> Rs. {selectedOrder.subtotal.toLocaleString()}</p>
                    <p><strong>Tax (15%):</strong> Rs. {selectedOrder.tax.toLocaleString()}</p>
                    <p><strong>Shipping:</strong> {selectedOrder.shipping === 0 ? 'Free' : `Rs. ${selectedOrder.shipping.toLocaleString()}`}</p>
                    <p className="total"><strong>Total:</strong> Rs. {selectedOrder.total.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              {selectedOrder.status === 'pending' && (
                <>
                  <button 
                    className="accept-btn" 
                    onClick={() => {
                      handleAcceptOrder(selectedOrder._id);
                      closeOrderModal();
                    }}
                  >
                    <i className="fas fa-check"></i> Accept Order
                  </button>
                  <button 
                    className="reject-btn" 
                    onClick={() => {
                      handleRejectOrder(selectedOrder._id);
                      closeOrderModal();
                    }}
                  >
                    <i className="fas fa-times"></i> Reject Order
                  </button>
                </>
              )}
              <button 
                className="delete-btn" 
                onClick={() => {
                  handleDeleteOrder(selectedOrder._id);
                  closeOrderModal();
                }}
              >
                <i className="fas fa-trash"></i> Delete Order
              </button>
              <button className="close-btn" onClick={closeOrderModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SparePartsShop; 