import { useEffect, useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [toast, setToast] = useState("");
    const navigate = useNavigate();
    const { logout } = useContext(AuthContext);

    const [form, setForm] = useState({
        username: "",
        password: "",
        role: "ROLE_USER"
    });

    const loadUsers = async () => {
        try {
            const res = await api.get("/admin/users");
            setUsers(res.data);
        } catch {
            showToast("Failed to load users", "error");
        }
    };

    const showToast = (message, type) => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 2500);
    };



    useEffect(() => {
        loadUsers();
    }, []);

    const createUser = async () => {
        if (!form.username || !form.password) {
            showToast("Username and password required", "error");

            return;
        }

        try {
            await api.post("/admin/create-user", form);
            setForm({ username: "", password: "", role: "ROLE_USER" });
            showToast(`User ${form.username} created`, "success");
            loadUsers();
        } catch (e) {
            showToast(e.response?.data || "Failed to create user", "error");
        }
    };


    const changeRole = async (id, role) => {
        try {
            await api.put(`/admin/users/${id}/role?role=${role}`);
            showToast("Role updated", "success");
            loadUsers();
        } catch {
            showToast("Failed to update role", "error");
        }
    };


    const removeUser = async (id, username) => {
        try {
            await api.delete(`/admin/users/${id}`);
            showToast(`User ${username} deleted`, "success");
            loadUsers();
        } catch {
            showToast("Failed to delete user", "error");
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 p-3 sm:p-6">

            {/* TOP BAR */}
            <div className="flex items-center justify-between mb-4 max-w-3xl mx-auto">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-blue-600 text-sm font-medium"
                >
                    ← Back
                </button>

                <button
                    onClick={logout}
                    className="text-red-500 text-sm font-medium"
                >
                    Logout
                </button>
            </div>

            <div className="max-w-3xl mx-auto space-y-5">

                {/* TITLE */}
                <h1 className="text-xl font-semibold">
                    User Management
                </h1>

                {/* CREATE USER CARD */}
                <div className="bg-white rounded-lg shadow p-4 space-y-3">
                    <h2 className="font-medium text-sm text-gray-700">
                        Create New User
                    </h2>

                    <input
                        placeholder="Username"
                        value={form.username}
                        onChange={e => setForm({ ...form, username: e.target.value })}
                        className="w-full border rounded px-3 py-2 text-sm"
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        className="w-full border rounded px-3 py-2 text-sm"
                    />

                    <select
                        value={form.role}
                        onChange={e => setForm({ ...form, role: e.target.value })}
                        className="w-full border rounded px-3 py-2 text-sm"
                    >
                        <option value="ROLE_USER">USER</option>
                        <option value="ROLE_ADMIN">ADMIN</option>
                    </select>

                    <button
                        onClick={createUser}
                        className="w-full bg-blue-600 text-white py-2 rounded text-sm font-medium"
                    >
                        Create User
                    </button>

                </div>

                {/* USER LIST */}
                <div className="bg-white rounded-lg shadow divide-y">

                    {users.map(u => (
                        <div
                            key={u.id}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4"
                        >
                            {/* USER INFO */}
                            <div>
                                <div className="font-medium text-sm">
                                    {u.username}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {u.role}
                                </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="flex items-center gap-2">
                                <select
                                    value={u.role}
                                    onChange={e => changeRole(u.id, e.target.value)}
                                    className="border rounded px-2 py-1 text-sm"
                                >
                                    <option value="ROLE_USER">USER</option>
                                    <option value="ROLE_ADMIN">ADMIN</option>
                                </select>

                                <button
                                    onClick={() => removeUser(u.id, u.username)}
                                    className="text-red-500 text-lg font-bold leading-none"
                                    title="Delete user"
                                >
                                    ×
                                </button>

                            </div>
                        </div>
                    ))}

                    {users.length === 0 && (
                        <p className="text-center text-sm text-gray-400 py-6">
                            No users found
                        </p>
                    )}
                </div>

                {toast && (
                    <div
                        className={`fixed bottom-4 left-1/2 -translate-x-1/2
        px-4 py-2 rounded shadow text-sm z-50 text-white
        ${toast.type === "error" ? "bg-red-600" : "bg-black"}`}
                    >
                        {toast.message}
                    </div>
                )}





            </div>
        </div>

    );
}
