export default function DashboardTile({ title, description, onClick }) {
    return (
        <div
            onClick={onClick}
            className="cursor-pointer bg-white rounded-xl shadow hover:shadow-lg transition p-6 border"
        >
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-gray-500 text-sm">{description}</p>
        </div>
    );
}
