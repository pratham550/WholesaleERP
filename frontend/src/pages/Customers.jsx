import { useEffect, useState } from "react";
import { Download, MessageCircle, Pencil, Plus, Search, Trash2 } from "lucide-react";
import MetricCard from "../components/MetricCard";
import CustomerModal from "../components/customers/CustomerModal";
import Pagination from "../components/ui/Pagination";
import { useToast } from "../context/ToastContext";
import { useConfirm } from "../context/ConfirmContext";
import { deleteCustomer, exportCustomersExcel, getCustomers } from "../services/customerService";
import { buildWhatsAppLink } from "../lib/whatsapp";

function buildReminderMessage(customer) {
    const amount = Number(customer.outstanding || 0).toLocaleString("en-IN");
    return (
        `Dear ${customer.name},\n\n` +
        `This is a gentle reminder from POOJA TRADERS regarding your outstanding balance of ₹ ${amount}. ` +
        `We kindly request you to arrange the payment at your earliest convenience.\n\n` +
        `Thank you for your business.`
    );
}

export default function Customers() {
    const toast = useToast();
    const confirm = useConfirm();

    const [customers, setCustomers] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, page_size: 10 });
    const [allCustomers, setAllCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [outstandingOnly, setOutstandingOnly] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);

    const loadCustomers = async (overrides = {}) => {
        setLoading(true);
        try {
            const data = await getCustomers({ page, page_size: 10, q: search, ...overrides });
            setCustomers(data.items || []);
            setMeta({ total: data.total || 0, page: data.page || 1, page_size: data.page_size || 10 });
        } catch (err) {
            toast.error("Unable to load customers.");
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        const data = await getCustomers({ page: 1, page_size: 10000 });
        setAllCustomers(data.items || []);
    };

    useEffect(() => {
        loadCustomers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    useEffect(() => {
        loadStats();
    }, []);

    useEffect(() => {
        const delay = setTimeout(() => {
            setPage(1);
            loadCustomers({ page: 1 });
        }, 350);
        return () => clearTimeout(delay);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const handleDelete = async (customer) => {
        const ok = await confirm({
            title: "Delete customer",
            message: `Delete "${customer.name}"? This cannot be undone.`,
            danger: true,
            confirmLabel: "Delete",
        });
        if (!ok) return;
        try {
            await deleteCustomer(customer.id);
            toast.success("Customer deleted.");
            loadCustomers();
            loadStats();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to delete customer.");
        }
    };

    const handleRemind = (customer) => {
        if (!customer.phone) {
            toast.error(`No phone number on file for ${customer.name}.`);
            return;
        }
        const link = buildWhatsAppLink(customer.phone, buildReminderMessage(customer));
        if (!link) {
            toast.error("Unable to build a WhatsApp link for this number.");
            return;
        }
        window.open(link, "_blank");
    };

    const totalCreditLimit = allCustomers.reduce((sum, c) => sum + Number(c.credit_limit || 0), 0);
    const totalOutstanding = allCustomers.reduce((sum, c) => sum + Number(c.outstanding || 0), 0);
    const overCreditLimit = allCustomers.filter((c) => Number(c.credit_limit || 0) > 0 && Number(c.outstanding || 0) > Number(c.credit_limit || 0)).length;

    // In "outstanding only" mode we show the full debtor list (from allCustomers) so reminders
    // can be sent in one place; otherwise we use the normal server-paginated list.
    const outstandingList = allCustomers
        .filter((c) => Number(c.outstanding || 0) > 0)
        .filter((c) => !search || c.name?.toLowerCase().includes(search.toLowerCase()) || (c.phone || "").includes(search))
        .sort((a, b) => Number(b.outstanding || 0) - Number(a.outstanding || 0));
    const visibleCustomers = outstandingOnly ? outstandingList : customers;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Customers</h1>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">Manage customer accounts and outstanding balances.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={exportCustomersExcel}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                        <Download size={18} /> Excel
                    </button>
                    <button
                        onClick={() => {
                            setEditingCustomer(null);
                            setShowModal(true);
                        }}
                        className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-white transition hover:bg-emerald-700"
                    >
                        <Plus size={18} /> Add Customer
                    </button>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard title="Total Customers" value={allCustomers.length.toString()} />
                <MetricCard title="Total Credit Limit" value={`₹ ${totalCreditLimit.toLocaleString("en-IN")}`} color="bg-green-500" />
                <MetricCard title="Total Outstanding" value={`₹ ${totalOutstanding.toLocaleString("en-IN")}`} color="bg-orange-500" />
                <MetricCard title="Over Credit Limit" value={overCreditLimit.toString()} color="bg-red-500" />
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Customer List</h2>
                        <button
                            onClick={() => setOutstandingOnly((v) => !v)}
                            className={`rounded-lg px-3 py-1.5 text-sm transition ${outstandingOnly ? "bg-orange-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}
                        >
                            {outstandingOnly ? "Showing outstanding" : "Outstanding only"}
                        </button>
                    </div>
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Customers..."
                            className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                        />
                    </div>
                </div>
                {loading && !outstandingOnly ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading customers...</div>
                ) : visibleCustomers.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                        {outstandingOnly
                            ? "No customers have an outstanding balance. 🎉"
                            : search ? "No customers match your search." : "No customers yet — add your first customer."}
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {visibleCustomers.map((customer) => {
                            const outstanding = Number(customer.outstanding || 0);
                            const overLimit = Number(customer.credit_limit || 0) > 0 && outstanding > Number(customer.credit_limit || 0);
                            return (
                                <div key={customer.id} className="flex items-center justify-between gap-4 p-4">
                                    <div>
                                        <div className="font-semibold text-slate-900 dark:text-slate-100">{customer.name}</div>
                                        <div className="text-sm text-slate-500 dark:text-slate-400">{customer.phone || customer.email || customer.address || "No contact details"}</div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className={`text-sm font-medium ${overLimit ? "text-red-600 dark:text-red-400" : "text-slate-500 dark:text-slate-400"}`}>
                                            Outstanding ₹ {outstanding.toLocaleString("en-IN")}
                                            {overLimit && " (over limit)"}
                                        </div>
                                        {outstanding > 0 && (
                                            <button
                                                onClick={() => handleRemind(customer)}
                                                title={customer.phone ? "Send WhatsApp payment reminder" : "No phone number on file"}
                                                disabled={!customer.phone}
                                                className="flex items-center gap-1.5 rounded-md bg-green-50 px-2.5 py-2 text-sm text-green-700 hover:bg-green-100 disabled:opacity-40 dark:bg-green-950 dark:text-green-300 dark:hover:bg-green-900"
                                            >
                                                <MessageCircle size={16} /> Remind
                                            </button>
                                        )}
                                        <button
                                            onClick={() => {
                                                setEditingCustomer(customer);
                                                setShowModal(true);
                                            }}
                                            className="rounded-md bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(customer)}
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
                {!outstandingOnly && customers.length > 0 && <Pagination page={meta.page} pageSize={meta.page_size} total={meta.total} onPageChange={setPage} />}
            </div>

            <CustomerModal
                open={showModal}
                customer={editingCustomer}
                onClose={() => {
                    setShowModal(false);
                    setEditingCustomer(null);
                }}
                onSuccess={() => {
                    loadCustomers();
                    loadStats();
                }}
            />
        </div>
    );
}
