import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";
import AppHeader from "../component/AppHeader";

export default function EditQuotation() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [stocks, setStocks] = useState([]);
    const [items, setItems] = useState([]);
    const [customer, setCustomer] = useState("");
    const [quotationNo, setQuotationNo] = useState("");
    const [toast, setToast] = useState(null);
    const [search, setSearch] = useState("");

    /* 🔔 TOAST */
    const showToast = (msg, error = false) => {
        setToast({ msg, error });
        setTimeout(() => setToast(null), 2500);
    };

    /* 🔹 LOAD DATA */
    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        const q = await api.get(`/quotation/${id}`);
        const s = await api.get("/stock");

        setQuotationNo(q.data.quotationNo);
        setCustomer(q.data.customerName);
        setStocks(s.data);

        setItems(
            q.data.items.map(i => {
                const stock = s.data.find(st => st.id === i.stockId);
                const bundleSize = i.quantitySold / i.bundlesSold;

                return {
                    stockId: i.stockId,
                    articleNo: i.articleNo,
                    variant: i.variant,
                    bundlesSold: i.bundlesSold,
                    bundleSize,
                    costPerPc: i.costPerPc,
                    availableBundles: stock ? stock.noOfBundles + i.bundlesSold : 0
                };
            })
        );
    };

    /* 🔹 ADD NEW ITEM */
    const addItem = (stock) => {
        if (items.some(i => i.stockId === stock.id)) {
            showToast("Item already added", true);
            return;
        }

        setItems([
            ...items,
            {
                stockId: stock.id,
                articleNo: stock.articleNo,
                variant: stock.variant,
                bundlesSold: 0,
                bundleSize: stock.bundleSize,
                costPerPc: 0,
                availableBundles: stock.noOfBundles
            }
        ]);
    };

    /* 🔹 REMOVE ITEM */
    const removeItem = (idx) => {
        setItems(items.filter((_, i) => i !== idx));
    };

    /* 🔹 UPDATE ITEM */
    const updateItem = (idx, field, value) => {
        const copy = [...items];
        const v = Number(value);

        if (field === "bundlesSold" && v > copy[idx].availableBundles) {
            showToast("Exceeds available stock", true);
            return;
        }

        copy[idx][field] = v;
        setItems(copy);
    };

    /* 🔹 CALCULATIONS */
    const qty = i => i.bundlesSold * i.bundleSize;
    const total = i => qty(i) * i.costPerPc;

    const grandTotal = items.reduce(
        (sum, i) => sum + total(i), 0
    );

    /* 🔹 VALIDATION */
    const valid = () =>
        items.length > 0 &&
        items.every(
            i =>
                i.bundlesSold > 0 &&
                i.bundlesSold <= i.availableBundles &&
                i.costPerPc > 0
        );

    /* 🔹 SAVE */
    const updateQuotation = async () => {
        if (!customer || !valid()) {
            showToast("Invalid quantities or cost", true);
            return;
        }

        await api.put(`/quotation/${id}`, {
            customerName: customer,
            items: items.map(i => ({
                stockId: i.stockId,
                bundlesSold: i.bundlesSold,
                costPerPc: i.costPerPc
            }))
        });

        showToast("Quotation updated");
        navigate("/quotations");
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <AppHeader title="Edit Quotation" />

            <div className="p-4 max-w-6xl mx-auto space-y-4">

                {/* HEADER */}
                <div className="bg-white p-3 rounded shadow">
                    <div className="font-semibold">
                        Quotation No: {quotationNo}
                    </div>

                    <input
                        value={customer}
                        onChange={e => setCustomer(e.target.value)}
                        placeholder="Customer Name"
                        className="border p-2 w-full mt-2 rounded"
                    />
                </div>

                {/* EDIT ITEMS */}
                <div className="bg-white rounded shadow p-3">
                    <h2 className="font-semibold mb-2">Edit Items</h2>

                    {items.map((i, idx) => (
                        <div key={idx} className="border-b py-3 text-sm">
                            <div className="flex justify-between items-center">
                                <b>{i.articleNo}</b> ({i.variant})
                                <button
                                    onClick={() => removeItem(idx)}
                                    className="text-red-500 font-bold text-lg"
                                >
                                    ×
                                </button>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2">
                                <input
                                    type="number"
                                    min="1"
                                    max={i.availableBundles}
                                    value={i.bundlesSold}
                                    onChange={e =>
                                        updateItem(idx, "bundlesSold", e.target.value)
                                    }
                                    className="border p-1 rounded"
                                />

                                <input
                                    type="number"
                                    value={i.costPerPc}
                                    onChange={e =>
                                        updateItem(idx, "costPerPc", e.target.value)
                                    }
                                    className="border p-1 rounded"
                                />

                                <div>Qty: {qty(i)}</div>
                                <div>₹ {total(i).toFixed(2)}</div>
                                <div className="text-xs text-gray-500">
                                    Avl stock: {i.availableBundles}
                                </div>
                            </div>
                        </div>
                    ))}

                    <div className="text-right font-semibold mt-3">
                        Total: ₹ {grandTotal.toFixed(2)}
                    </div>
                </div>

                {/* ADD NEW ITEMS */}
                <div className="bg-white rounded shadow p-3">
                    <h2 className="font-semibold mb-2">Add More Items</h2>

                    <input
                        placeholder="Search by article / variant"
                        className="border p-2 rounded w-full mb-2"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <div className="max-h-48 overflow-auto space-y-1">
                        {stocks
                            .filter(
                                s =>
                                    s.articleNo.includes(search) ||
                                    s.variant.toLowerCase().includes(search.toLowerCase())
                            )
                            .map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => addItem(s)}
                                    className="w-full text-left border p-2 rounded hover:bg-gray-50"
                                >
                                    <b>{s.articleNo}</b> ({s.variant}) — Avl stock: {s.noOfBundles}
                                </button>
                            ))}
                    </div>
                </div>

                {/* ACTIONS */}
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate("/quotations")}
                        className="flex-1 border py-3 rounded"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={updateQuotation}
                        className="flex-1 bg-blue-600 text-white py-3 rounded font-semibold"
                    >
                        Update Quotation
                    </button>
                </div>
            </div>

            {/* TOAST */}
            {toast && (
                <div
                    className={`fixed bottom-4 left-1/2 -translate-x-1/2
                    px-4 py-2 rounded text-white shadow
                    ${toast.error ? "bg-red-600" : "bg-black"}`}
                >
                    {toast.msg}
                </div>
            )}
        </div>
    );
}
