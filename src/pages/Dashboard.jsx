import { useContext } from "react";
import { AuthContext } from "../auth/AuthContext";
import DashboardTile from "../component/DashboardTile";
import { useNavigate } from "react-router-dom";
import AppHeader from "../component/AppHeader";

export default function Dashboard() {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const roles = user.authorities.map(a => a.authority);
    const isAdmin = roles.includes("ROLE_ADMIN");
    const isUser = roles.includes("ROLE_USER");

    return (
        <div className="min-h-screen bg-slate-100">

            {/* 🔝 COMMON HEADER */}
            <AppHeader title="Dashboard" />

            {/* 📦 PAGE CONTENT */}
            <div className="px-4 py-5 sm:px-8 sm:py-8">

                <h1 className="text-lg sm:text-2xl font-bold mb-4 sm:mb-6">
                    Welcome, {user.username}
                </h1>

                {/* 📊 TILES GRID */}
                <div className="
                    grid 
                    grid-cols-1 
                    sm:grid-cols-2 
                    lg:grid-cols-3 
                    gap-4 
                    sm:gap-6
                ">

                    {/* USER TILE */}
                    {isUser && (
                        <DashboardTile
                            title="Stock Management"
                            description="View, add, update and delete stock"
                            onClick={() => navigate("/stock")}
                        />
                    )}

                    {/* 🔹 CREATE QUOTATION (USER + ADMIN) */}
                    {(isUser || isAdmin) && (
                        <DashboardTile
                            title="Create Quotation"
                            description="Sell stock and generate quotation"
                            onClick={() => navigate("/quotation/new")}
                        />
                    )}

                    {/* 🔹 VIEW QUOTATIONS (USER + ADMIN) */}
                    {(isUser || isAdmin) && (
                        <DashboardTile
                            title="My Quotations"
                            description="View, edit or download quotations"
                            onClick={() => navigate("/quotations")}
                        />
                    )}

                    {/* ADMIN TILES */}
                    {isAdmin && (
                        <>
                            <DashboardTile
                                title="Stock Management"
                                description="View, add, update and delete stock"
                                onClick={() => navigate("/stock")}
                            />

                            <DashboardTile
                                title="User Management"
                                description="Manage users and roles"
                                onClick={() => navigate("/admin/users")}
                            />

                            <DashboardTile
                                title="Excluded Articles"
                                description="Hide articles from users"
                                onClick={() => navigate("/admin/excluded-articles")}
                            />

                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
