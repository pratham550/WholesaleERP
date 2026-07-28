import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useConfirm } from "../../context/ConfirmContext";
import { useToast } from "../../context/ToastContext";
import { deleteUser, getUsers } from "../../services/userService";
import UserModal from "./UserModal";

export default function UserManagementPanel() {
    const { user: currentUser } = useAuth();
    const toast = useToast();
    const confirm = useConfirm();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            const data = await getUsers({ page: 1, page_size: 100 });
            setUsers(data.items || []);
        } catch {
            toast.error("Unable to load staff accounts.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleDelete = async (user) => {
        const ok = await confirm({
            title: "Delete staff account",
            message: `Delete "${user.username}"? This cannot be undone.`,
            danger: true,
            confirmLabel: "Delete",
        });
        if (!ok) return;
        try {
            await deleteUser(user.id);
            toast.success("User deleted.");
            load();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to delete user.");
        }
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">User Management</h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Create and manage staff accounts and roles.</p>
                </div>
                <button
                    onClick={() => {
                        setEditingUser(null);
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white transition hover:bg-emerald-700"
                >
                    <Plus size={16} /> Add Staff
                </button>
            </div>

            {loading ? (
                <div className="mt-4 text-sm text-slate-500 dark:text-slate-400">Loading...</div>
            ) : (
                <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Username</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Full Name</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Role</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Status</th>
                                <th className="px-3 py-2 text-left font-medium text-slate-600 dark:text-slate-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {users.map((u) => (
                                <tr key={u.id}>
                                    <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{u.username}</td>
                                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{u.full_name || "-"}</td>
                                    <td className="px-3 py-2 capitalize text-slate-600 dark:text-slate-300">{u.role}</td>
                                    <td className="px-3 py-2">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                u.is_active
                                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                            }`}
                                        >
                                            {u.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setEditingUser(u);
                                                    setShowModal(true);
                                                }}
                                                className="rounded-md bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            {u.id !== currentUser?.id && (
                                                <button
                                                    onClick={() => handleDelete(u)}
                                                    className="rounded-md bg-red-50 p-1.5 text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-300"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <UserModal
                open={showModal}
                user={editingUser}
                onClose={() => {
                    setShowModal(false);
                    setEditingUser(null);
                }}
                onSuccess={load}
            />
        </div>
    );
}
