export const ORDER_TRANSITIONS = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["packed", "cancelled"],
    packed: ["shipped", "cancelled"],
    shipped: ["delivered", "cancelled"],
    delivered: ["returned"],
    cancelled: [],
    returned: [],
};

export const STATUS_STYLES = {
    pending: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    packed: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
    shipped: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    delivered: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    returned: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
};

export const ALL_STATUSES = Object.keys(ORDER_TRANSITIONS);
