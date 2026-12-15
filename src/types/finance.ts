export type TransactionType = "IN" | "OUT";

export interface FinancialAccount {
  id: string;
  name: string;
  description: string;
  initialBalance: number;
}

export interface FinancialTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  accountId: string;
  category: string;
  description: string;
  proofUrl?: string | null;
  proofName?: string | null;
  createdBy: string;
  transactionDate: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "EXPORT";
  actorName: string;
  actorRole: string;
  target: string;
  detail: string;
  timestamp: string;
}
