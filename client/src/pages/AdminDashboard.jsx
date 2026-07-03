import { useCallback, useEffect, useState } from "react";
import api from "../api/axiosClient";
import { useToast } from "../context/useToast";

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [newStock, setNewStock] = useState({ ticker: "", name: "", price: "" });
  const { showToast } = useToast();

  const fetchDashboard = useCallback(async () => {
    try {
      const { data } = await api.get("/admin/dashboard");
      setData(data);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to load dashboard", "error");
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleDeleteUser = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      showToast("User deleted", "success");
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete user", "error");
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    try {
      await api.post("/admin/stocks", { ...newStock, price: Number(newStock.price) });
      setNewStock({ ticker: "", name: "", price: "" });
      showToast("Stock added", "success");
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add stock", "error");
    }
  };

  const handleDeleteStock = async (ticker) => {
    try {
      await api.delete(`/admin/stocks/${ticker}`);
      showToast("Stock deleted", "success");
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to delete stock", "error");
    }
  };

  const handleUpdatePrices = async () => {
    try {
      await api.post("/admin/update-prices");
      showToast("Prices updated", "success");
      fetchDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update prices", "error");
    }
  };

  if (!data) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div className="page">
      <h2>Admin Dashboard</h2>

      <button className="btn-primary" onClick={handleUpdatePrices}>Update All Prices</button>

      <h3>Users</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Balance</th><th>Admin</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>${u.balance.toFixed(2)}</td>
                <td>{u.is_admin ? <span className="badge badge-buy">Yes</span> : "No"}</td>
                <td>
                  <button className="btn-danger-sm" onClick={() => handleDeleteUser(u._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Brokers</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>User Count</th></tr>
          </thead>
          <tbody>
            {data.brokers.map((b) => (
              <tr key={b._id}>
                <td>{b.name}</td>
                <td>{b.user_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Stocks</h3>
      <form onSubmit={handleAddStock} className="add-stock-form">
        <input
          placeholder="Ticker"
          value={newStock.ticker}
          onChange={(e) => setNewStock({ ...newStock, ticker: e.target.value })}
          required
        />
        <input
          placeholder="Name"
          value={newStock.name}
          onChange={(e) => setNewStock({ ...newStock, name: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Price"
          value={newStock.price}
          onChange={(e) => setNewStock({ ...newStock, price: e.target.value })}
          required
        />
        <button type="submit" className="btn-primary">Add Stock</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Ticker</th><th>Name</th><th>Price</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {data.stocks.map((s) => (
              <tr key={s._id}>
                <td><strong>{s.ticker}</strong></td>
                <td>{s.name}</td>
                <td>${s.price.toFixed(2)}</td>
                <td>
                  <button className="btn-danger-sm" onClick={() => handleDeleteStock(s.ticker)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
