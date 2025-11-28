// ===== FRONTEND: src/App.jsx =====
import { useEffect, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000";

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", age: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  // Fetch all users on first load
  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/users`);
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      setMessage("Failed to load users.");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setForm({ name: "", email: "", age: "" });
    setIsEditing(false);
    setEditingId(null);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const email = form.email.trim();
    const age = Number(form.age);

    if (!name || !email || !age || Number.isNaN(age)) {
      setMessage("Please fill all fields with valid values.");
      return;
    }

    try {
      let res;
      if (isEditing && editingId != null) {
        // UPDATE
        res = await fetch(`${API_BASE}/api/users/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, age }),
        });
      } else {
        // CREATE
        res = await fetch(`${API_BASE}/api/users`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, email, age }),
        });
      }

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Something went wrong.");
        return;
      }

      setMessage(data.message || "Success.");
      resetForm();
      fetchUsers();
    } catch (err) {
      console.error("Submit error:", err);
      setMessage("Server error.");
    }
  };

  const handleEdit = (user) => {
    setForm({
      name: user.name,
      email: user.email,
      age: user.age.toString(),
    });
    setIsEditing(true);
    setEditingId(user.id);
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setMessage("");

    try {
      const res = await fetch(`${API_BASE}/api/users/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Delete failed.");
        return;
      }

      setMessage(data.message || "User deleted.");
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
      setMessage("Server error.");
    }
  };

  return (
    <div className="app-root">
      <div className="card">
        <header className="card-header">
          <h1>User Management System</h1>
          <p>Full stack app: React + Node + SQL</p>
        </header>

        {/* Status message */}
        {message && <div className="status-message">{message}</div>}

        {/* Form */}
        <form className="user-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter full name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="example@domain.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Age</label>
            <input
              type="number"
              name="age"
              placeholder="Age"
              value={form.age}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="submit">
              {isEditing ? "Update User" : "Add User"}
            </button>
            {isEditing && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* User list */}
        <section className="user-list-section">
          <h2>Users</h2>
          {users.length === 0 ? (
            <p className="empty">No users found. Add one above.</p>
          ) : (
            <div className="table-wrapper">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.age}</td>
                      <td>
                        <button
                          className="btn-small"
                          type="button"
                          onClick={() => handleEdit(u)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-small btn-danger"
                          type="button"
                          onClick={() => handleDelete(u.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
