import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../api/client';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await dashboardApi.getStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Overview of your inventory and order metrics</p>
        </div>
        <div className="page-body">
          <div className="stats-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="stat-card loading">
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--bg-glass)' }} />
                <div style={{ width: 60, height: 32, borderRadius: 8, background: 'var(--bg-glass)', marginTop: 16 }} />
                <div style={{ width: 100, height: 16, borderRadius: 6, background: 'var(--bg-glass)', marginTop: 8 }} />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your inventory and order metrics</p>
      </div>

      <div className="page-body">
        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon indigo">📦</div>
            <div className="stat-value">{stats?.total_products || 0}</div>
            <div className="stat-label">Total Products</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon emerald">👥</div>
            <div className="stat-value">{stats?.total_customers || 0}</div>
            <div className="stat-label">Total Customers</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue">🛒</div>
            <div className="stat-value">{stats?.total_orders || 0}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon amber">⚠️</div>
            <div className="stat-value">{stats?.low_stock_products || 0}</div>
            <div className="stat-label">Low Stock Items</div>
          </div>
        </div>

        {/* Revenue Card */}
        <div className="stats-grid" style={{ gridTemplateColumns: '1fr' }}>
          <div className="stat-card">
            <div className="stat-icon rose">💰</div>
            <div className="stat-value">${(stats?.total_revenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>

        {/* Two column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Recent Orders */}
          <div className="card">
            <div className="card-header">
              <h2>Recent Orders</h2>
              <button className="btn btn-sm btn-secondary" onClick={() => navigate('/orders')}>
                View All
              </button>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_orders?.length > 0 ? (
                    stats.recent_orders.map((order) => (
                      <tr
                        key={order.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/orders/${order.id}`)}
                      >
                        <td className="font-mono">#{order.id.toString().padStart(4, '0')}</td>
                        <td>{order.customer_name || '—'}</td>
                        <td>${order.total_amount.toFixed(2)}</td>
                        <td>
                          <span className={`badge badge-${order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : 'default'}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="table-empty">
                        <div className="empty-icon">🛒</div>
                        <p>No orders yet</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="card">
            <div className="card-header">
              <h2>Low Stock Alerts</h2>
              <button className="btn btn-sm btn-secondary" onClick={() => navigate('/products')}>
                View All
              </button>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.low_stock_items?.length > 0 ? (
                    stats.low_stock_items.slice(0, 5).map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td className="font-mono">{product.sku}</td>
                        <td>
                          <span className={`badge ${product.quantity_in_stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                            {product.quantity_in_stock} left
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="table-empty">
                        <div className="empty-icon">✅</div>
                        <p>All products well-stocked</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
