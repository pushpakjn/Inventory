import { useEffect, useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import { generateQuotationPDF } from "../pdf/QuotationPdf";
import AppHeader from "../component/AppHeader";

export default function QuotationList() {
    const [list, setList] = useState([]);
    const [toast, setToast] = useState("");
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const isAdmin = user.authorities.some(
        a => a.authority === "ROLE_ADMIN"
    );

    const load = async () => {
        const res = await api.get("/quotation");
        setList(res.data);
    };

    useEffect(() => {
        load();
    }, []);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 2500);
    };

    const download = (q) => {
        generateQuotationPDF({
            quotationNo: q.quotationNo,
            customerName: q.customerName,
            createdBy: q.createdBy,
            grandTotal: q.totalAmount,
            items: q.items
        });
    };

    const remove = async (id) => {
        await api.delete(`/quotation/${id}`);
        showToast("Quotation deleted & stock restored");
        load();
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <AppHeader title="Quotations" />

            <div className="p-4 max-w-6xl mx-auto space-y-3">

                {list.map(q => (
                    <div
                        key={q.id}
                        className="bg-white shadow rounded p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                    >
                        {/* INFO */}
                        <div>
                            <div className="font-semibold">
                                {q.quotationNo}
                            </div>
                            <div className="text-sm text-gray-600">
                                {q.customerName}
                            </div>
                            <div className="text-xs text-gray-500">
                                {new Date(q.createdAt).toLocaleString()}
                                {isAdmin && (
                                    <> • By {q.createdBy}</>
                                )}
                            </div>
                        </div>

                        {/* AMOUNT */}
                        <div className="font-bold text-lg">
                            ₹ {q.totalAmount.toFixed(2)}
                        </div>

                        {/* ACTIONS */}
                        <div className="flex gap-2 text-sm">
                            <button
                                onClick={() => download(q)}
                                className="px-3 py-1 border rounded"
                            >
                                PDF
                            </button>

                            <button
                                onClick={() => navigate(`/quotation/edit/${q.id}`)}
                                className="px-3 py-1 border rounded"
                            >
                                Edit
                            </button>

                            <button
                                onClick={() => remove(q.id)}
                                className="px-3 py-1 text-red-600"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}

                {list.length === 0 && (
                    <p className="text-center text-gray-400">
                        No quotations found
                    </p>
                )}
            </div>

            {toast && (
                <div className="fixed bottom-4 left-1/2 -translate-x-1/2
                    bg-black text-white px-4 py-2 rounded shadow text-sm">
                    {toast}
                </div>
            )}
        </div>
    );
}
