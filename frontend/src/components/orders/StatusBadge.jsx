import { STATUS_STYLES } from "../../lib/orderStatus";

export default function StatusBadge({ status }) {
    const classes = STATUS_STYLES[status] || STATUS_STYLES.pending;
    return (
        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${classes}`}>
            {status}
        </span>
    );
}
