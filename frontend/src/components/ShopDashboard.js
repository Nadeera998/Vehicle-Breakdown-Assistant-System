import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/SparePartsShop.css';

function ShopDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/spare-parts/all-products');
      setProducts(res.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEditProduct = (product) => {
    setEditingProduct(product._id);
    setEditForm({ ...product });
  };

  const handleEditFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditFormSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/spare-parts/products/${editingProduct}`, editForm);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      alert('Failed to update product');
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/spare-parts/products/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchProducts();
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  return (
    <div className="spare-parts-shop">
      <header>
        <nav>
          <div className="logo">
            <h1>RoadGuard - Shop</h1>
          </div>
        </nav>
      </header>
      <section className="shop-banner">
        <div className="banner-content">
          <h1>Shop Spare Parts</h1>
          <p>Browse all available auto parts</p>
        </div>
      </section>
      <main>
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="products-grid">
            {products.length === 0 ? (
              <p>No products available.</p>
            ) : (
              products.map(product => (
                <div key={product._id} className="product-card">
                  <div className="product-image">
                    {product.photo ? (
                      <img
                        src={`http://localhost:5000${product.photo}`}
                        alt={product.name}
                      />
                    ) : (
                      <div className="no-image">
                        <i className="fas fa-image"></i>
                      </div>
                    )}
                  </div>
                  {editingProduct === product._id ? (
                    <form onSubmit={handleEditFormSubmit} style={{ marginBottom: '1rem' }}>
                      <input name="name" value={editForm.name || ''} onChange={handleEditFormChange} required />
                      <input name="brand" value={editForm.brand || ''} onChange={handleEditFormChange} required />
                      <input name="model" value={editForm.model || ''} onChange={handleEditFormChange} required />
                      <input name="year" value={editForm.year || ''} onChange={handleEditFormChange} required />
                      <input name="price" type="number" value={editForm.price || ''} onChange={handleEditFormChange} required />
                      <input name="stockQuantity" type="number" value={editForm.stockQuantity || ''} onChange={handleEditFormChange} required />
                      <input name="category" value={editForm.category || ''} onChange={handleEditFormChange} required />
                      <select name="condition" value={editForm.condition || 'new'} onChange={handleEditFormChange} required>
                        <option value="new">New</option>
                        <option value="used">Used</option>
                        <option value="refurbished">Refurbished</option>
                      </select>
                      <textarea name="description" value={editForm.description || ''} onChange={handleEditFormChange} required />
                      <div className="form-buttons">
                        <button type="submit" className="submit-btn">Save</button>
                        <button type="button" className="cancel-btn" onClick={handleCancelEdit}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="product-header">
                        <h3>{product.name}</h3>
                        <span className={`condition ${product.condition}`}>
                          {product.condition}
                        </span>
                      </div>
                      <p className="brand-model">{product.brand} {product.model} ({product.year})</p>
                      <p className="description">{product.description}</p>
                      <p className="price">Rs. {product.price}</p>
                      <p className="stock">Stock: {product.stockQuantity}</p>
                      <p className="category">{product.category}</p>
                      <div className="product-actions">
                        <button className="edit-btn" onClick={() => handleEditProduct(product)}>
                          <i className="fas fa-edit"></i> Edit
                        </button>
                        <button className="delete-btn" onClick={() => handleDeleteProduct(product._id)}>
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default ShopDashboard;