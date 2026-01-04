import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import AppHeader from "../component/AppHeader";
import { AuthContext } from "../auth/AuthContext";
import { generateQuotationPDF } from "../pdf/QuotationPdf";

export default function CreateQuotation() {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [stocks, setStocks] = useState([]);
    const [filteredStocks, setFilteredStocks] = useState([]);
    const [search, setSearch] = useState("");
    const [searchBy, setSearchBy] = useState("article");

    const [items, setItems] = useState([]);
    const [customerName, setCustomerName] = useState("");
    const [quotationNo, setQuotationNo] = useState("");

    const [preview, setPreview] = useState(false);
    const [error, setError] = useState("");

    /* ================= LOAD DATA ================= */

    useEffect(() => {
        loadStock();
        loadQuotationNo();
    }, []);

    const loadStock = async () => {
        const res = await api.get("/stock");
        setStocks(res.data);
        setFilteredStocks(res.data);
    };

    const loadQuotationNo = async () => {
        const res = await api.get("/quotation/next-number");
        setQuotationNo(res.data);
    };

    /* ================= SEARCH ================= */

    useEffect(() => {
        const q = search.toLowerCase();

        setFilteredStocks(
            stocks.filter(s =>
                searchBy === "article"
                    ? s.articleNo.toLowerCase().includes(q)
                    : s.variant.toLowerCase().includes(q)
            )
        );
    }, [search, searchBy, stocks]);

    /* ================= ADD ITEM ================= */

    const addItem = (stock) => {
        if (items.find(i => i.stockId === stock.id)) return;

        setItems([
            ...items,
            {
                stockId: stock.id,
                articleNo: stock.articleNo,
                variant: stock.variant,
                bundleSize: stock.bundleSize,
                availableBundles: stock.noOfBundles,
                bundlesSold: 0,
                costPerPc: 0
            }
        ]);
    };

    /* ================= UPDATE ITEM ================= */

    const updateItem = (idx, field, value) => {
        const copy = [...items];
        let v = Number(value);

        if (field === "bundlesSold") {
            if (v < 0) v = 0;
            if (v > copy[idx].availableBundles) {
                setError(`Max bundles allowed: ${copy[idx].availableBundles}`);
                return;
            }
        }

        if (field === "costPerPc" && v < 0) v = 0;

        copy[idx][field] = v;
        setItems(copy);
        setError("");
    };

    const removeItem = (idx) => {
        setItems(items.filter((_, i) => i !== idx));
    };

    /* ================= CALCULATIONS ================= */

    const qty = (i) => i.bundlesSold * i.bundleSize;
    const itemTotal = (i) => qty(i) * i.costPerPc;

    const grandTotal = items.reduce(
        (sum, i) => sum + itemTotal(i),
        0
    );

    /* ================= CONFIRM ================= */

    const confirmQuotation = async () => {
        if (!customerName.trim()) {
            setError("Customer name is required");
            return;
        }

        if (items.length === 0) {
            setError("Add at least one item");
            return;
        }

        const payload = {
            customerName,
            items: items.map(i => ({
                stockId: i.stockId,
                bundlesSold: i.bundlesSold,
                costPerPc: i.costPerPc
            }))
        };

        // ✅ BACKEND CONFIRM (stock deduction + save quotation)
        const res = await api.post("/quotation/confirm", payload);

        const quotation = res.data;

        // ✅ AUTO PDF GENERATION
        generateQuotationPDF({
            quotationNo: quotation.quotationNo,
            customerName: quotation.customerName,
            createdBy: quotation.createdBy,
            grandTotal: quotation.totalAmount,
            items: quotation.items
        });

        // ✅ Redirect
        navigate("/quotations");
    };


    /* ================= UI ================= */

    return (
        <div className="min-h-screen bg-slate-100">

            <AppHeader title="Create Quotation" />

            <div className="p-4 max-w-6xl mx-auto space-y-4">

                {/* HEADER */}
                <div className="bg-white rounded shadow p-4 space-y-2">
                    <div className="text-sm">
                        <b>Quotation No:</b> {quotationNo}
                    </div>

                    <input
                        placeholder="Customer Name"
                        className="border p-2 rounded w-full"
                        value={customerName}
                        onChange={e => setCustomerName(e.target.value)}
                    />
                </div>

                {/* SEARCH */}
                <div className="bg-white rounded shadow p-3 flex gap-2">
                    <select
                        value={searchBy}
                        onChange={e => setSearchBy(e.target.value)}
                        className="border p-2 rounded text-sm"
                    >
                        <option value="article">Article</option>
                        <option value="variant">Variant</option>
                    </select>

                    <input
                        placeholder={`Search by ${searchBy}`}
                        className="border p-2 rounded w-full"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {/* STOCK LIST */}
                <div className="bg-white rounded shadow p-3">
                    <h2 className="font-semibold mb-2">Available Stock</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {filteredStocks.map(s => (
                            <button
                                key={s.id}
                                onClick={() => addItem(s)}
                                className="border rounded p-2 text-left hover:bg-gray-50"
                            >
                                <b>{s.articleNo}</b> ({s.variant})<br />
                                Bundles: {s.noOfBundles} | Size: {s.bundleSize}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ITEMS */}
                {items.length > 0 && (
                    <div className="bg-white rounded shadow p-3 space-y-3">

                        <h2 className="font-semibold">Quotation Items</h2>

                        {items.map((i, idx) => (
                            <div key={idx} className="border-b pb-2">

                                <div className="flex justify-between">
                                    <b>{i.articleNo}</b> ({i.variant})
                                    <button
                                        onClick={() => removeItem(idx)}
                                        className="text-red-500 font-bold"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2 text-sm">

                                    {/* BUNDLES */}
                                    <div>
                                        <label>Sell Bundles</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max={i.availableBundles}
                                            className="border p-1 rounded w-full"
                                            value={i.bundlesSold}
                                            onChange={e =>
                                                updateItem(idx, "bundlesSold", e.target.value)
                                            }
                                        />
                                    </div>

                                    {/* COST */}
                                    <div>
                                        <label>Cost / Pc</label>
                                        <input
                                            type="number"
                                            min="0"
                                            className="border p-1 rounded w-full"
                                            value={i.costPerPc}
                                            onChange={e =>
                                                updateItem(idx, "costPerPc", e.target.value)
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label>Qty</label>
                                        <div className="p-1">{qty(i)}</div>
                                    </div>

                                    <div>
                                        <label>Total</label>
                                        <div className="p-1 font-semibold">
                                            ₹ {itemTotal(i).toFixed(2)}
                                        </div>
                                    </div>

                                </div>
                            </div>
                        ))}

                        <div className="text-right font-bold text-lg">
                            Grand Total: ₹ {grandTotal.toFixed(2)}
                        </div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 text-red-700 p-2 rounded text-sm">
                        {error}
                    </div>
                )}

                <button
                    onClick={() => setPreview(true)}
                    className="w-full bg-blue-600 text-white py-3 rounded font-semibold"
                >
                    Preview & Confirm
                </button>

                {/* PREVIEW MODAL */}
                {preview && (
                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                        <div className="bg-white rounded p-5 max-w-lg w-full space-y-3">

                            <h2 className="font-semibold text-lg">
                                Quotation Preview
                            </h2>

                            <div className="text-sm">
                                <b>Customer:</b> {customerName}
                            </div>

                            <table className="w-full text-sm border">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-1">Article</th>
                                        <th className="p-1">Qty</th>
                                        <th className="p-1">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((i, idx) => (
                                        <tr key={idx} className="border-t">
                                            <td className="p-1">
                                                {i.articleNo} ({i.variant})
                                            </td>
                                            <td className="p-1">{qty(i)}</td>
                                            <td className="p-1">
                                                ₹ {itemTotal(i).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="text-right font-bold">
                                Total: ₹ {grandTotal.toFixed(2)}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setPreview(false)}
                                    className="border px-4 py-2 rounded"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmQuotation}
                                    className="bg-blue-600 text-white px-4 py-2 rounded"
                                >
                                    Confirm & Generate PDF
                                </button>
                            </div>

                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
