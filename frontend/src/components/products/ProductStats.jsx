export default function ProductStats({ stats }) {
    const cards = [
        { title: "Products", value: stats.total_products },
        { title: "Total Stock", value: stats.total_stock },
        { title: "Inventory Value", value: `₹ ${Number(stats.inventory_value || 0).toLocaleString()}` },
        { title: "Low Stock", value: stats.low_stock },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
            {cards.map((card, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/60">
                    <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.title}</h3>
                    <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{card.value}</h1>
                </div>
            ))}
        </div>
    );
}