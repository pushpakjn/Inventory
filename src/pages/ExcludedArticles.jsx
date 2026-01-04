import { useEffect, useState, useContext } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../auth/AuthContext";

export default function ExcludedArticles() {
    const [list, setList] = useState([]);
    const [input, setInput] = useState("");
    const [toast, setToast] = useState("");

    const navigate = useNavigate();
    const { logout } = useContext(AuthContext);

    const load = async () => {
        const res = await api.get("/admin/excluded-articles");
        setList(res.data);
    };

    useEffect(() => {
        load();
    }, []);

    // ✅ CLEAN + DEDUPLICATE INPUT
    const parseArticles = (raw) => {
        return Array.from(
            new Set(
                raw
                    .replace(/[\[\]"]/g, "")      // remove [, ], "
                    .split(/[\s,]+/)              // split by space or comma
                    .map(a => a.trim())
                    .filter(a => a.length > 0)
            )
        );
    };

    const addBulk = async () => {
        if (!input.trim()) return;

        const articles = parseArticles(input);
        if (articles.length === 0) return;

        await api.post("/admin/excluded-articles/bulk", articles);
        setInput("");
        load();
    };

    const remove = async (id, articleNo) => {
        await api.delete(`/admin/excluded-articles/${id}`);
        setToast(`Article ${articleNo} removed`);
        load();

        setTimeout(() => setToast(""), 2000);
    };


    return (
        <div className="p-4 max-w-md mx-auto">

            {/* TOP BAR */}
            <div className="flex items-center justify-between mb-3">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-blue-600 text-sm"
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

            <h1 className="text-lg font-semibold mb-1">
                Excluded Articles
            </h1>

            <p className="text-xs text-gray-500 mb-3">
                Users will <b>NOT</b> see stock for these articles
            </p>

            {/* INPUT */}
            <textarea
                rows={3}
                placeholder="Enter article numbers (comma, space or new line separated)"
                value={input}
                onChange={e => setInput(e.target.value)}
                className="w-full border p-2 rounded text-sm mb-2"
            />

            <button
                onClick={addBulk}
                className="w-full bg-blue-600 text-white py-2 rounded text-sm mb-4"
            >
                Add Articles
            </button>

            {/* COMPACT CHIP LIST */}
            <div className="flex flex-wrap gap-2">
                {list.map(a => (
                    <div
                        key={a.id}
                        className="flex items-center gap-1 bg-white border rounded-full px-3 py-1 text-sm"
                    >
                        <span>{a.articleNo}</span>
                        <button
                            onClick={() => remove(a.id, a.articleNo)}
                            className="text-red-500 font-bold leading-none"
                        >
                            ×
                        </button>

                    </div>
                ))}
            </div>

            {toast && (
                <div className="fixed bottom-4 left-1/2 -translate-x-1/2 
                    bg-black text-white px-4 py-2 rounded shadow text-sm">
                    {toast}
                </div>
            )}


            {list.length === 0 && (
                <p className="text-center text-sm text-gray-400 mt-4">
                    No excluded articles
                </p>
            )}
        </div>
    );
}
