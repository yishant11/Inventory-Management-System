import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderApi } from '../api/client';

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await orderApi.getById(id);
      setOrder(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1>Order Details</h1>
          <p>Loading...</p>
        </div>
        <div className="page-body loading" style={{ padding: 60, textAlign: 'center' }}>
          Loading order details...
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <div className="page-header">
          <h1>Order Details</h1>
        </div>
        <div className="page-body">
          <div className="alert alert-error">
            <span>✕</span> {error}
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('/orders')}>
            ← Back to Orders
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="flex-between">
          <div>
            <h1>Order #{order.id.toString().padStart(4, '0')}</h1>
            <p>
              Placed on{' '}
              {order.created_at
                ? new Date(order.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—'}
            </p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate('/orders')}>
            ← Back to Orders
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Order Info Cards */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <div className="stat-card">
            <div className="stat-icon blue">🛒</div>
            <div className="stat-value font-mono">#{order.id.toString().padStart(4, '0')}</div>
            <div className="stat-label">Order Number</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon emerald">👤</div>
            <div className="stat-value" style={{ fontSize: 20 }}>{order.customer_name || '—'}</div>
            <div className="stat-label">{order.customer_email || 'Customer'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon indigo">💰</div>
            <div className="stat-value">${order.total_amount.toFixed(2)}</div>
            <div className="stat-label">Total Amount</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon amber">📋</div>
            <div style={{ marginTop: 4 }}>
              <span
                className={`badge badge-${
                  order.status === 'completed'
                    ? 'success'
                    : order.status === 'pending'
                    ? 'warning'
                    : 'default'
                }`}
                style={{ fontSize: 14, padding: '6px 14px' }}
              >
                {order.status}
              </span>
            </div>
            <div className="stat-label" style={{ marginTop: 8 }}>Order Status</div>
          </div>
        </div>

        {/* Order Items */}
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <h2>Order Items ({order.items?.length || 0})</h2>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th className="text-right">Unit Price</th>
                  <th className="text-right">Quantity</th>
                  <th className="text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {item.product_name || `Product #${item.product_id}`}
                    </td>
                    <td className="font-mono">{item.product_sku || '—'}</td>
                    <td className="text-right">${item.unit_price.toFixed(2)}</td>
                    <td className="text-right">{item.quantity}</td>
                    <td className="text-right" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      ${item.subtotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td
                    colSpan="4"
                    style={{
                      textAlign: 'right',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      borderBottom: 'none',
                      paddingTop: 16,
                    }}
                  >
                    Total:
                  </td>
                  <td
                    className="text-right"
                    style={{
                      fontWeight: 800,
                      fontSize: 18,
                      color: 'var(--accent-primary-hover)',
                      borderBottom: 'none',
                      paddingTop: 16,
                    }}
                  >
                    ${order.total_amount.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default OrderDetail;
