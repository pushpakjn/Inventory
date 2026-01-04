import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function StockPage() {
    const [stocks, setStocks] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState("");
    const [searchBy, setSearchBy] = useState("article"); // article | variant


    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);

    const navigate = useNavigate();

    const isPositiveInt = (str) => {
        const num = parseInt(str);
        return !isNaN(num) && num > 0;
    };

    const [form, setForm] = useState({
        articleNo: "",
        variant: "",
        noOfBundles: "",
        bundleSize: ""
    });

    const totalQuantity =
        isPositiveInt(form.noOfBundles) && isPositiveInt(form.bundleSize)
            ? form.noOfBundles * form.bundleSize
            : 0;

    const loadStock = async () => {
        const res = await api.get("/stock");
        setStocks(res.data);
        setFiltered(res.data);
    };

    useEffect(() => {
        loadStock();
    }, []);

    // 🔍 SEARCH FILTER
    useEffect(() => {
        const q = search.toLowerCase();

        setFiltered(
            stocks.filter(s =>
                searchBy === "article"
                    ? s.articleNo.toLowerCase().includes(q)
                    : s.variant.toLowerCase().includes(q)
            )
        );
    }, [search, searchBy, stocks]);


    const openAdd = () => {
        setEditing(null);
        setForm({
            articleNo: "",
            variant: "",
            noOfBundles: "",
            bundleSize: ""
        });
        setShowForm(true);
    };

    const openEdit = (s) => {
        setEditing(s.id);
        setForm(s);
        setShowForm(true);
    };

    const submit = async (e) => {
        e.preventDefault();

        if (editing) {
            await api.put(`/stock/${editing}`, form);
        } else {
            await api.post("/stock", form);
        }

        setShowForm(false);
        loadStock();
    };

    const remove = async (id) => {
        if (!confirm("Delete stock?")) return;
        await api.delete(`/stock/${id}`);
        loadStock();
    };

    return (
        <div className="p-4 max-w-6xl mx-auto">

            {/* HEADER */}
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-blue-600 text-sm"
                >
                    ← Back
                </button>

                <h1 className="text-lg font-semibold">Stock</h1>

                <button
                    onClick={openAdd}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm"
                >
                    + Add
                </button>
            </div>

            {/* SEARCH */}
            <div className="flex gap-2 mb-4">
                <select
                    value={searchBy}
                    onChange={e => {
                        setSearchBy(e.target.value);
                        setSearch(""); // clear when switching
                    }}
                    className="border rounded p-2 text-sm bg-white"
                >
                    <option value="article">Article</option>
                    <option value="variant">Size/Color</option>
                </select>

                <input
                    type="text"
                    placeholder={
                        searchBy === "article"
                            ? "Search by article no"
                            : "Search by Size/Color"
                    }
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="flex-1 p-2 border rounded text-sm"
                />
            </div>


            {/* DESKTOP TABLE */}
            <div className="hidden md:block bg-white shadow rounded overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-2">Article</th>
                            <th className="p-2">Size/Color</th>
                            <th className="p-2">Bundles</th>
                            <th className="p-2">Bundle Size</th>
                            <th className="p-2">Total Quantity</th>
                            <th className="p-2">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(s => (
                            <tr key={s.id} className="border-t">
                                <td className="p-2">{s.articleNo}</td>
                                <td className="p-2">{s.variant}</td>
                                <td className="p-2">{s.noOfBundles}</td>
                                <td className="p-2">{s.bundleSize}</td>
                                <td className="p-2 font-semibold">{s.totalQuantity}</td>
                                <td className="p-2 flex gap-2">
                                    <button onClick={() => openEdit(s)} className="text-blue-600">Edit</button>
                                    <button onClick={() => remove(s.id)} className="text-red-600">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="md:hidden space-y-3">
                {filtered.map(s => (
                    <div key={s.id} className="bg-white shadow rounded p-3">
                        <div className="font-semibold">
                            {s.articleNo} ({s.variant})
                        </div>
                        <div className="text-sm text-gray-600">
                            Bundles: {s.noOfBundles} × {s.bundleSize}
                        </div>
                        <div className="font-bold mt-1">
                            Total: {s.totalQuantity}
                        </div>
                        <div className="flex gap-4 mt-2 text-sm">
                            <button onClick={() => openEdit(s)} className="text-blue-600">Edit</button>
                            <button onClick={() => remove(s.id)} className="text-red-600">Delete</button>
                        </div>
                    </div>
                ))}
            </div>

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <form
                        onSubmit={submit}
                        className="bg-white p-5 rounded w-full max-w-sm space-y-3"
                    >
                        <h2 className="font-semibold text-lg">
                            {editing ? "Edit Stock" : "Add Stock"}
                        </h2>

                        <input
                            placeholder="Article No"
                            value={form.articleNo}
                            onChange={e => setForm({ ...form, articleNo: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />

                        <input
                            placeholder="Size/Color"
                            value={form.variant}
                            onChange={e => setForm({ ...form, variant: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />

                        <input
                            type="number"
                            placeholder="No of Bundles"
                            value={form.noOfBundles}
                            onChange={e => setForm({ ...form, noOfBundles: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />

                        <input
                            type="number"
                            placeholder="Bundle Size"
                            value={form.bundleSize}
                            onChange={e => setForm({ ...form, bundleSize: e.target.value })}
                            className="w-full border p-2 rounded"
                            required
                        />

                        <div className="text-sm font-semibold text-gray-700">
                            Total Quantity:{" "}
                            <span className="text-blue-600">{totalQuantity}</span>
                        </div>


                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="px-4 py-2 border rounded"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={
                                    !isPositiveInt(form.noOfBundles) ||
                                    !isPositiveInt(form.bundleSize)
                                }
                                className="px-4 py-2 bg-blue-600 text-white rounded"
                            >
                                Save
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
