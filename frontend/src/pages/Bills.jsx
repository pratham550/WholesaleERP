import { useEffect, useState } from "react";
import { Download, Paperclip, Pencil, Plus, Search, Trash2 } from "lucide-react";
import MetricCard from "../components/MetricCard";
import BillModal from "../components/bills/BillModal";
import Pagination from "../components/ui/Pagination";
import { useToast } from "../context/ToastContext";
import { useConfirm } from "../context/ConfirmContext";
import {
    deleteBill,
    exportBillsExcel,
    getBills,
    getBillStats,
    resolveFileUrl,
} from "../services/billService";

const TYPE_TABS = [
    { key: "", label: "All" },
    { key: "supplier", label: "Payables (Supplier)" },
    { key: "customer", label: "Receivables (Customer)" },
];

const STATUS_STYLES = {
    paid: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    partial: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    unpaid: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

function money(value) {
    return `₹ ${Number(value || 0).toLocaleString("en-IN")}`;
}

export default function Bills() {
    const toast = useToast();
    const confirm = useConfirm();

    const [bills, setBills] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, page_size: 10 });
    const [stats, setStats] = useState({ total_payable: 0, total_receivable: 0, overdue_count: 0, unpaid_count: 0 });
    const [billType, setBillType] = useState("");
    const [status, setStatus] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBill, setEditingBill] = useState(null);

    const loadBills = async (overrides = {}) => {
        setLoading(true);
        try {
            const data = await getBills({ page, page_size: 10, bill_type: billType || undefined, status: status || undefined, q: search || undefined, ...overrides });
            setBills(data.items || []);
            setMeta({ total: data.total || 0, page: data.page || 1, page_size: data.page_size || 10 });
        } catch (err) {
            toast.error("Unable to load bills.");
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            setStats(await getBillStats());
        } catch {
            // stats are non-critical; leave defaults on failure
        }
    };

    useEffect(() => {
        loadBills();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, billType, status]);

    useEffect(() => {
        loadStats();
    }, []);

    useEffect(() => {
        const delay = setTimeout(() => {
            setPage(1);
            loadBills({ page: 1 });
        }, 350);
        return () => clearTimeout(delay);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const refresh = () => {
        loadBills();
        loadStats();
    };

    const handleDelete = async (bill) => {
        const ok = await confirm({
            title: "Delete bill",
            message: `Delete bill ${bill.bill_number || `#${bill.id}`} for "${bill.party_name || "—"}"? This cannot be undone.`,
            danger: true,
            confirmLabel: "Delete",
        });
        if (!ok) return;
        try {
            await deleteBill(bill.id);
            toast.success("Bill deleted.");
            refresh();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to delete bill.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Bills</h1>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">Track supplier bills you owe and customer invoices owed to you.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={exportBillsExcel}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                        <Download size={18} /> Excel
                    </button>
                    <button
                        onClick={() => {
                            setEditingBill(null);
                            setShowModal(true);
                        }}
                        className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-white transition hover:bg-emerald-700"
                    >
                        <Plus size={18} /> Add Bill
                    </button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard title="Total Payable" value={money(stats.total_payable)} color="bg-red-500" />
                <MetricCard title="Total Receivable" value={money(stats.total_receivable)} color="bg-green-500" />
                <MetricCard title="Unpaid Bills" value={String(stats.unpaid_count)} color="bg-orange-500" />
                <MetricCard title="Overdue" value={String(stats.overdue_count)} color="bg-purple-500" />
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6 dark:border-slate-700">
                    <div className="flex flex-wrap items-center gap-2">
                        {TYPE_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => { setPage(1); setBillType(tab.key); }}
                                className={`rounded-lg px-3 py-1.5 text-sm transition ${billType === tab.key ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                        <select
                            value={status}
                            onChange={(e) => { setPage(1); setStatus(e.target.value); }}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="">Any status</option>
                            <option value="unpaid">Unpaid</option>
                            <option value="partial">Partial</option>
                            <option value="paid">Paid</option>
                        </select>
                    </div>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search bills..."
                            className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading bills...</div>
                ) : bills.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                        {search || billType || status ? "No bills match your filters." : "No bills yet — add your first bill."}
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {bills.map((bill) => {
                            const balance = Number(bill.amount || 0) - Number(bill.amount_paid || 0);
                            const fileUrl = resolveFileUrl(bill.file_url);
                            return (
                                <div key={bill.id} className="flex items-center justify-between gap-4 p-4">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${bill.bill_type === "supplier" ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" : "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300"}`}>
                                                {bill.bill_type === "supplier" ? "Payable" : "Receivable"}
                                            </span>
                                            <span className="truncate font-semibold text-slate-900 dark:text-slate-100">{bill.party_name || "—"}</span>
                                            {bill.bill_number && <span className="text-sm text-slate-400">· {bill.bill_number}</span>}
                                        </div>
                                        <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            {money(bill.amount)} total · paid {money(bill.amount_paid)}
                                            {balance > 0 && <span className="font-medium text-red-600 dark:text-red-400"> · balance {money(balance)}</span>}
                                            {bill.due_date && <span> · due {String(bill.due_date).slice(0, 10)}</span>}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLES[bill.status] || STATUS_STYLES.unpaid}`}>
                                            {bill.status}
                                        </span>
                                        {fileUrl && (
                                            <a href={fileUrl} target="_blank" rel="noreferrer" title="View attachment" className="rounded-md bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300">
                                                <Paperclip size={16} />
                                            </a>
                                        )}
                                        <button
                                            onClick={() => { setEditingBill(bill); setShowModal(true); }}
                                            className="rounded-md bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(bill)}
                                            className="rounded-md bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                {bills.length > 0 && <Pagination page={meta.page} pageSize={meta.page_size} total={meta.total} onPageChange={setPage} />}
            </div>

            <BillModal
                open={showModal}
                bill={editingBill}
                onClose={() => { setShowModal(false); setEditingBill(null); }}
                onSuccess={refresh}
            />
        </div>
    );
}
