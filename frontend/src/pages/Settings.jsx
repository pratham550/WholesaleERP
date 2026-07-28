import { useAuth } from "../context/AuthContext";
import ChangePasswordCard from "../components/settings/ChangePasswordCard";
import UserManagementPanel from "../components/settings/UserManagementPanel";

export default function Settings() {
    const { user } = useAuth();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Settings</h1>
                <p className="mt-2 text-slate-500 dark:text-slate-400">Manage your account and staff access.</p>
            </div>

            <ChangePasswordCard />

            {user?.role === "admin" && <UserManagementPanel />}
        </div>
    );
}
