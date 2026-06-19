import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi, productApi, customerApi } from '../api/client';

function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  // Form state
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [orderItems, setOrderItems] = useState([{ product_id: '', quantity: 1 }]);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const fetchOrders = async () => {
    try {
      const res = await orderApi.getAll();
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateForm = async () => {
    setFormErrors({});
    setSelectedCustomer('');
    setOrderItems([{ product_id: '', quantity: 1 }]);
    try {
      const [custRes, prodRes] = await Promise.all([
        customerApi.getAll(),
        productApi.getAll(),
      ]);
      setCustomers(custRes.data);
      setProducts(prodRes.data);
      setShowForm(true);
    } catch (err) {
      setAlert({ type: 'error', message: 'Failed to load form data' });
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setFormErrors({});
  };

  const addItem = () => {
    setOrderItems([...orderItems, { product_id: '', quantity: 1 }]);
  };

  const removeItem = (index) => {
    if (orderItems.length === 1) return;
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const updated = [...orderItems];
    updated[index] = { ...updated[index], [field]: value };
    setOrderItems(updated);
  };

  const getItemSubtotal = (item) => {
    const product = products.find((p) => p.id === parseInt(item.product_id));
    if (!product || !item.quantity) return 0;
    return product.price * parseInt(item.quantity);
  };

  const getOrderTotal = () => {
    return orderItems.reduce((sum, item) => sum + getItemSubtotal(item), 0);
  };

  const validateForm = () => {
    const errs = {};
    if (!selectedCustomer) errs.customer = 'Please select a customer';
    const validItems = orderItems.filter((item) => item.product_id);
    if (validItems.length === 0) errs.items = 'Add at least one product';
    orderItems.forEach((item, i) => {
      if (item.product_id && (!item.quantity || parseInt(item.quantity) < 1)) {
        errs[`item_${i}`] = 'Quantity must be at least 1';
      }
    });
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) {
      setFormErrors(errs);
      return;
    }

    setSubmitting(true);
    const payload = {
      customer_id: parseInt(selectedCustomer),
      items: orderItems
        .filter((item) => item.product_id)
        .map((item) => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity),
        })),
    };

    try {
      await orderApi.create(payload);
      setAlert({ type: 'success', message: 'Order created successfully!' });
      closeForm();
      fetchOrders();
    } catch (err) {
      const detail = err.response?.data?.detail || 'Failed to create order';
      setAlert({ type: 'error', message: detail });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Cancel order #${order.id}? Stock will be restored.`)) return;
    try {
      await orderApi.delete(order.id);
      setAlert({ type: 'success', message: `Order #${order.id} cancelled` });
      fetchOrders();
    } catch (err) {
      const detail = err.response?.data?.detail || 'Failed to cancel order';
      setAlert({ type: 'error', message: detail });
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Track and manage customer orders</p>
      </div>

      <div className="page-body">
        {/* Alert */}
        {alert && (
          <div className={`alert alert-${alert.type}`}>
            <span>{alert.type === 'success' ? '✓' : '✕'}</span>
            {alert.message}
            <button className="alert-close" onClick={() => setAlert(null)}>✕</button>
          </div>
        )}

        {/* Toolbar */}
        <div className="toolbar">
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {orders.length} total order{orders.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="toolbar-actions">
            <button className="btn btn-primary" onClick={openCreateForm}>
              + New Order
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th style={{ width: 140 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center loading" style={{ padding: 40 }}>
                      Loading orders...
                    </td>
                  </tr>
                ) : orders.length > 0 ? (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td className="font-mono" style={{ fontWeight: 600, color: 'var(--accent-primary-hover)' }}>
                        #{order.id.toString().padStart(4, '0')}
                      </td>
                      <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                        {order.customer_name || '—'}
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        ${order.total_amount.toFixed(2)}
                      </td>
                      <td>
                        <span
                          className={`badge badge-${
                            order.status === 'completed'
                              ? 'success'
                              : order.status === 'pending'
                              ? 'warning'
                              : order.status === 'cancelled'
                              ? 'danger'
                              : 'default'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString()
                          : '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => navigate(`/orders/${order.id}`)}
                            title="View Details"
                          >
                            👁️
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(order)}
                            title="Cancel Order"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="table-empty">
                      <div className="empty-icon">🛒</div>
                      <p>No orders yet. Create your first order!</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Order Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Order</h2>
              <button className="modal-close" onClick={closeForm}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Customer Selection */}
                <div className="form-group">
                  <label className="form-label">Customer</label>
                  <select
                    className={`form-select ${formErrors.customer ? 'error' : ''}`}
                    value={selectedCustomer}
                    onChange={(e) => setSelectedCustomer(e.target.value)}
                  >
                    <option value="">Select a customer...</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.email})
                      </option>
                    ))}
                  </select>
                  {formErrors.customer && <div className="form-error">{formErrors.customer}</div>}
                </div>

                {/* Order Items */}
                <div className="form-group">
                  <label className="form-label">Order Items</label>
                  {formErrors.items && <div className="form-error mb-4">{formErrors.items}</div>}
                  <div className="order-items-list">
                    {orderItems.map((item, index) => (
                      <div key={index} className="order-item-row">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <select
                            className="form-select"
                            value={item.product_id}
                            onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                          >
                            <option value="">Select product...</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} — ${p.price.toFixed(2)} (Stock: {p.quantity_in_stock})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <input
                            type="number"
                            className="form-input"
                            min="1"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                          />
                          {formErrors[`item_${index}`] && (
                            <div className="form-error">{formErrors[`item_${index}`]}</div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger btn-icon"
                          onClick={() => removeItem(index)}
                          disabled={orderItems.length === 1}
                          title="Remove item"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="btn btn-sm btn-secondary" onClick={addItem}>
                    + Add Item
                  </button>
                </div>

                {/* Order Summary */}
                <div
                  style={{
                    padding: '16px 20px',
                    background: 'var(--accent-gradient-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    marginTop: 16,
                  }}
                >
                  <div className="flex-between">
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Order Total
                    </span>
                    <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
                      ${getOrderTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default OrderList;
