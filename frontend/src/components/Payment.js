import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import '../styles/Payment.css';

// Utility function to generate and download bill
const generateBill = (orderData, customerInfo) => {
  const invoiceNumber = `INV-${Date.now()}`;
  const currentDate = new Date();
  
  const billContent = `
╔══════════════════════════════════════════════════════════════╗
║                        ROADGUARD AUTO SERVICE                ║
║                        INVOICE RECEIPT                       ║
╚══════════════════════════════════════════════════════════════╝

Invoice Number: ${invoiceNumber}
Date: ${currentDate.toLocaleDateString('en-US', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}
Time: ${currentDate.toLocaleTimeString()}

══════════════════════════════════════════════════════════════════

CUSTOMER INFORMATION:
──────────────────────────────────────────────────────────────────
Name:     ${customerInfo.cardHolder || 'N/A'}
Email:    ${customerInfo.email}
Phone:    ${customerInfo.phone}
Address:  ${customerInfo.address}
City:     ${customerInfo.city}
Postal:   ${customerInfo.postalCode}

══════════════════════════════════════════════════════════════════

ORDER DETAILS:
──────────────────────────────────────────────────────────────────
${orderData.items.map((item, index) => {
  const itemTotal = item.price * item.quantity;
  return `${String(index + 1).padStart(2, '0')}. ${item.name}
          Brand: ${item.brand} | Model: ${item.model} | Year: ${item.year}
          Quantity: ${item.quantity} × Rs. ${item.price.toLocaleString()}
          Subtotal: Rs. ${itemTotal.toLocaleString()}
`;
}).join('\n')}

══════════════════════════════════════════════════════════════════

ORDER SUMMARY:
──────────────────────────────────────────────────────────────────
Subtotal:                    Rs. ${orderData.subtotal.toLocaleString()}
Tax (15%):                   Rs. ${orderData.tax.toLocaleString()}
Shipping:                    ${orderData.shipping === 0 ? 'FREE' : `Rs. ${orderData.shipping.toLocaleString()}`}
──────────────────────────────────────────────────────────────────
TOTAL AMOUNT:                Rs. ${orderData.total.toLocaleString()}
══════════════════════════════════════════════════════════════════

Payment Information:
──────────────────────────────────────────────────────────────────
Payment Method:              Credit/Debit Card
Payment Status:              ✅ PAID
Transaction Date:            ${currentDate.toLocaleDateString()}

══════════════════════════════════════════════════════════════════

Thank you for choosing RoadGuard Auto Service!

For support and inquiries:
📧 Email: support@roadguard.com
📞 Phone: +94 11 234 5678
🌐 Website: www.roadguard.com

══════════════════════════════════════════════════════════════════
This is a computer-generated invoice. No signature required.
══════════════════════════════════════════════════════════════════
  `.trim();

  // Create blob and download
  const blob = new Blob([billContent], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roadguard-invoice-${invoiceNumber}.txt`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

// Function to send order to spare parts shop
const sendOrderToShop = async (orderData, customerInfo) => {
  try {
    const token = localStorage.getItem('token');
    const orderPayload = {
      items: orderData.items,
      customerInfo: {
        name: customerInfo.cardHolder,
        email: customerInfo.email,
        phone: customerInfo.phone,
        address: customerInfo.address,
        city: customerInfo.city,
        postalCode: customerInfo.postalCode
      },
      orderSummary: {
        subtotal: orderData.subtotal,
        tax: orderData.tax,
        shipping: orderData.shipping,
        total: orderData.total
      },
      paymentMethod: 'card',
      status: 'paid',
      orderDate: new Date().toISOString()
    };

    await axios.post('http://localhost:5000/api/spare-parts/orders', orderPayload, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    return true;
  } catch (error) {
    console.error('Error sending order to shop:', error);
    return false;
  }
};

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  });
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSummary, setOrderSummary] = useState({
    items: [],
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0
  });

  useEffect(() => {
    // Get cart data from location state or localStorage
    const cartData = location.state?.cart || JSON.parse(localStorage.getItem('cart') || '[]');
    if (cartData.length === 0) {
      navigate('/shop-now');
      return;
    }

    const subtotal = cartData.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.15; // 15% tax
    const shipping = subtotal > 5000 ? 0 : 500; // Free shipping over Rs. 5000
    const total = subtotal + tax + shipping;

    setOrderSummary({
      items: cartData,
      subtotal,
      tax,
      shipping,
      total
    });
  }, [location.state, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Card validation
    if (paymentMethod === 'card') {
      if (!formData.cardNumber) newErrors.cardNumber = 'Card number is required';
      else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ''))) {
        newErrors.cardNumber = 'Please enter a valid 16-digit card number';
      }

      if (!formData.cardHolder) newErrors.cardHolder = 'Card holder name is required';
      else if (!/^[a-zA-Z\s]+$/.test(formData.cardHolder)) {
        newErrors.cardHolder = 'Please enter a valid name';
      }

      if (!formData.expiryDate) newErrors.expiryDate = 'Expiry date is required';
      else if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
        newErrors.expiryDate = 'Please enter expiry date in MM/YY format';
      }

      if (!formData.cvv) newErrors.cvv = 'CVV is required';
      else if (!/^\d{3,4}$/.test(formData.cvv)) {
        newErrors.cvv = 'Please enter a valid CVV';
      }
    }

    // Contact information validation
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }

    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.postalCode) newErrors.postalCode = 'Postal code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\s/g, '');
    value = value.replace(/\D/g, '');
    value = value.replace(/(\d{4})/g, '$1 ').trim();
    value = value.substring(0, 19);
    
    setFormData(prev => ({
      ...prev,
      cardNumber: value
    }));
  };

  const handleExpiryDateChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    value = value.substring(0, 5);
    
    setFormData(prev => ({
      ...prev,
      expiryDate: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Clear cart from localStorage
      localStorage.removeItem('cart');
      
      // Generate and download bill
      generateBill(orderSummary, formData);
      
      // Send order to spare parts shop
      const orderSent = await sendOrderToShop(orderSummary, formData);
      
      // Clear cart from localStorage
      localStorage.removeItem('cart');
      
      // Show success message
      if (orderSent) {
        alert('Payment successful! Your order has been placed and bill has been downloaded. You will be redirected to the shop.');
        // Small delay to ensure order is saved
        setTimeout(() => {
          navigate('/shop-now');
        }, 1000);
      } else {
        alert('Payment successful! Your order has been placed and bill has been downloaded. However, there was an issue sending the order to the shop.');
        navigate('/shop-now');
      }
    } catch (error) {
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'LKR'
    }).format(price);
  };

  if (orderSummary.items.length === 0) {
    return (
      <div className="payment-page">
        <div className="loading-container">
          <p>Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <header className="payment-header">
        <div className="header-content">
          <h1>Secure Payment</h1>
          <p>Complete your purchase securely</p>
        </div>
      </header>

      <main className="payment-container">
        <div className="payment-content">
          <div className="payment-form-section">
            <h2>Payment Information</h2>
            
            <div className="payment-methods">
              <label className="payment-method">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="method-icon">
                  <i className="fas fa-credit-card"></i>
                </span>
                <span>Credit/Debit Card</span>
              </label>
              
              <label className="payment-method">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank"
                  checked={paymentMethod === 'bank'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="method-icon">
                  <i className="fas fa-university"></i>
                </span>
                <span>Bank Transfer</span>
              </label>
            </div>

            <form onSubmit={handleSubmit} className="payment-form">
              {paymentMethod === 'card' && (
                <div className="card-details">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="1234 5678 9012 3456"
                      className={errors.cardNumber ? 'error' : ''}
                    />
                    {errors.cardNumber && <span className="error-message">{errors.cardNumber}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Card Holder Name</label>
                      <input
                        type="text"
                        name="cardHolder"
                        value={formData.cardHolder}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className={errors.cardHolder ? 'error' : ''}
                      />
                      {errors.cardHolder && <span className="error-message">{errors.cardHolder}</span>}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleExpiryDateChange}
                        placeholder="MM/YY"
                        className={errors.expiryDate ? 'error' : ''}
                      />
                      {errors.expiryDate && <span className="error-message">{errors.expiryDate}</span>}
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        maxLength="4"
                        className={errors.cvv ? 'error' : ''}
                      />
                      {errors.cvv && <span className="error-message">{errors.cvv}</span>}
                    </div>
                  </div>
                </div>
              )}

              <div className="contact-details">
                <h3>Contact Information</h3>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                      className={errors.email ? 'error' : ''}
                    />
                    {errors.email && <span className="error-message">{errors.email}</span>}
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="0712345678"
                      className={errors.phone ? 'error' : ''}
                    />
                    {errors.phone && <span className="error-message">{errors.phone}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label>Shipping Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter your complete shipping address"
                    rows="3"
                    className={errors.address ? 'error' : ''}
                  />
                  {errors.address && <span className="error-message">{errors.address}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Colombo"
                      className={errors.city ? 'error' : ''}
                    />
                    {errors.city && <span className="error-message">{errors.city}</span>}
                  </div>
                  <div className="form-group">
                    <label>Postal Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      placeholder="10000"
                      className={errors.postalCode ? 'error' : ''}
                    />
                    {errors.postalCode && <span className="error-message">{errors.postalCode}</span>}
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                className="pay-button"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <i className="fas fa-lock"></i>
                    Pay {formatPrice(orderSummary.total)}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="order-summary-section">
            <div className="order-summary">
              <h2>Order Summary</h2>
              
              <div className="order-items">
                {orderSummary.items.map((item, index) => (
                  <div key={index} className="order-item">
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p className="item-details">
                        {item.brand} {item.model} ({item.year})
                      </p>
                      <p className="item-quantity">Qty: {item.quantity}</p>
                    </div>
                    <div className="item-price">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-totals">
                <div className="total-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(orderSummary.subtotal)}</span>
                </div>
                <div className="total-row">
                  <span>Tax (15%)</span>
                  <span>{formatPrice(orderSummary.tax)}</span>
                </div>
                <div className="total-row">
                  <span>Shipping</span>
                  <span>{orderSummary.shipping === 0 ? 'Free' : formatPrice(orderSummary.shipping)}</span>
                </div>
                <div className="total-row total">
                  <span>Total</span>
                  <span>{formatPrice(orderSummary.total)}</span>
                </div>
              </div>

              <div className="security-info">
                <div className="security-badge">
                  <i className="fas fa-shield-alt"></i>
                  <span>Secure Payment</span>
                </div>
                <div className="security-badge">
                  <i className="fas fa-lock"></i>
                  <span>SSL Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Payment; 