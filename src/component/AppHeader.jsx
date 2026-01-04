import { useContext } from "react";
import { AuthContext } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AppHeader({ title }) {
    const { logout, user } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <header className="bg-white shadow px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-blue-600 text-sm font-medium"
                >
                    Dashboard
                </button>
                {title && (
                    <span className="text-gray-400 text-sm">/ {title}</span>
                )}
            </div>

            <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 hidden sm:block">
                    {user?.username}
                </span>
                <button
                    onClick={handleLogout}
                    className="text-red-600 text-sm font-medium"
                >
                    Logout
                </button>
            </div>
        </header>
    );
}
