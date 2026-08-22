export function StatusBadge({ status }: { status: "PENDENTE" | "ACEITA" | "RECUSADA" }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status}</span>;
}
