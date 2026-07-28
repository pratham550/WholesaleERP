import { Download, FileSpreadsheet, Package, Receipt, ShoppingCart, Users } from "lucide-react";
import { exportExcel as exportProductsExcel } from "../services/productService";
import { exportCustomersExcel } from "../services/customerService";
import { exportOrdersExcel } from "../services/orderService";
import { exportBillsExcel } from "../services/billService";

const REPORTS = [
    { key: "products", title: "Products & Inventory", description: "Full catalog with stock levels, pricing, and suppliers.", icon: Package, color: "bg-purple-500", onExport: exportProductsExcel },
    { key: "customers", title: "Customers", description: "Accounts with credit limits and outstanding balances.", icon: Users, color: "bg-blue-500", onExport: exportCustomersExcel },
    { key: "orders", title: "Orders", description: "Order history with customer, status, totals, and dates.", icon: ShoppingCart, color: "bg-emerald-500", onExport: exportOrdersExcel },
    { key: "bills", title: "Bills", description: "Supplier payables and customer receivables with balances.", icon: Receipt, color: "bg-orange-500", onExport: exportBillsExcel },
];

export default function Reports() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Reports</h1>
                <p className="mt-2 text-slate-500 dark:text-slate-400">Download Excel reports for every part of the business.</p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center gap-2 border-b border-slate-200 p-6 dark:border-slate-700">
                    <FileSpreadsheet size={20} className="text-green-600" />
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Excel Reports</h2>
                </div>
                <div className="grid gap-4 p-6 md:grid-cols-2">
                    {REPORTS.map((report) => {
                        const Icon = report.icon;
                        return (
                            <div key={report.key} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
                                <div className="flex items-center gap-4">
                                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${report.color}`}>
                                        <Icon size={20} />
                                    </span>
                                    <div>
                                        <div className="font-semibold text-slate-900 dark:text-slate-100">{report.title}</div>
                                        <div className="text-sm text-slate-500 dark:text-slate-400">{report.description}</div>
                                    </div>
                                </div>
                                <button
                                    onClick={report.onExport}
                                    className="flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white transition hover:bg-emerald-700"
                                >
                                    <Download size={16} /> Download
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
