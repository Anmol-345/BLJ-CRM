"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { DASHBOARD_DATASETS } from "@/data/mock/dashboard-data";
import {
  calculateNetBalance,
  calculateTotalExpenses,
  calculateTotalIncome,
} from "@/lib/calculations/financial";
import { formatINR } from "@/lib/currency";
import { formatDisplayDate } from "@/lib/date";
import { cn, downloadCsv } from "@/lib/utils";
import {
  PAYMENT_ACCOUNT_NAMES,
  TRANSACTION_CATEGORIES,
  type TransactionEntry,
} from "@/models/transaction";
import { useBusinessStore } from "@/stores/transaction-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ModalDialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { AddTransactionDialog } from "./add-transaction-dialog";

export function TransactionsView() {
  const transactions = useBusinessStore((s) => s.transactions);
  const globalSearch = useUiStore((s) => s.globalSearch);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  const [addOpen, setAddOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [detailEntry, setDetailEntry] = useState<TransactionEntry | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const effectiveSearch = (searchQuery || globalSearch).trim().toLowerCase();

  const basePeriodSales = DASHBOARD_DATASETS["30d"].totalSales;
  const totalIncome = calculateTotalIncome(transactions, basePeriodSales);
  const totalExpenses = calculateTotalExpenses(transactions);
  const netBalance = calculateNetBalance(totalIncome, totalExpenses);

  const uniqueDates = useMemo(() => {
    const set = new Set(transactions.map((t) => t.date));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
      if (accountFilter !== "all" && t.accountName !== accountFilter) return false;
      if (dateFilter !== "all" && t.date !== dateFilter) return false;
      if (effectiveSearch) {
        const hay =
          `${t.id} ${t.narration} ${t.category} ${t.accountName}`.toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [
    transactions,
    typeFilter,
    categoryFilter,
    accountFilter,
    dateFilter,
    effectiveSearch,
  ]);

  const clearFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setAccountFilter("all");
    setDateFilter("all");
  };

  const handleExport = () => {
    downloadCsv("blj-transactions-dec-2026.csv", [
      ["ID", "Description", "Category", "Type", "Payment Account", "Date", "Amount (INR)", "Status"],
      ...filtered.map((t) => [
        t.id,
        t.narration,
        t.category,
        t.type,
        t.accountName,
        t.date,
        t.type === "income" ? t.amount : -t.amount,
        t.status,
      ]),
    ]);
  };

  return (
    <>
      {/* Desktop Header */}
      <section className="hidden md:flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] tracking-[-0.5px]">
            Transactions
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Monitor all incoming and outgoing financial activity.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4" />
            <span>Export</span>
          </Button>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />
            <span>Add Transaction</span>
          </Button>
        </div>
      </section>

      {/* Mobile Header */}
      <section className="flex md:hidden items-center justify-between gap-2">
        <div>
          <h1 className="text-[22px] font-semibold leading-7 tracking-[-0.4px]">
            Transactions
          </h1>
          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            December 2026 Ledger
          </p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </Button>
      </section>

      {toast && (
        <div className="px-4 py-2.5 rounded-[8px] bg-success-tint text-success-ink text-[13px] font-semibold">
          {toast}
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Income
          </span>
          <p className="text-[22px] md:text-[28px] font-semibold text-success-ink dark:text-success tabular-nums mt-1">
            {formatINR(totalIncome)}
          </p>
        </Card>
        <Card className="p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Expenses
          </span>
          <p className="text-[22px] md:text-[28px] font-semibold text-danger-ink dark:text-danger tabular-nums mt-1">
            {formatINR(totalExpenses)}
          </p>
        </Card>
        <Card className="col-span-2 md:col-span-1 p-4 rounded-[12px]">
          <span className="text-[12px] md:text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Net Balance
          </span>
          <p className="text-[22px] md:text-[28px] font-semibold text-light-primary dark:text-dark-primary tabular-nums mt-1">
            {formatINR(netBalance)}
          </p>
        </Card>
      </section>

      {/* Desktop Filter Bar */}
      <Card className="hidden md:flex p-4 items-center justify-between gap-3 flex-wrap">
        <SearchInput
          wrapperClassName="flex-1 min-w-[220px]"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search transactions..."
          aria-label="Search transactions"
        />
        <Select
          aria-label="Transaction type"
          value={typeFilter}
          onChange={(e) =>
            setTypeFilter(e.target.value as "all" | "income" | "expense")
          }
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </Select>
        <Select
          aria-label="Category filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {TRANSACTION_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Payment method filter"
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
        >
          <option value="all">All Accounts</option>
          {PAYMENT_ACCOUNT_NAMES.map((acc) => (
            <option key={acc} value={acc}>
              {acc}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Date filter"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        >
          <option value="all">All Dates</option>
          {uniqueDates.map((d) => (
            <option key={d} value={d}>
              {formatDisplayDate(d)}
            </option>
          ))}
        </Select>
      </Card>

      {/* Mobile Search & Filter Chips */}
      <section className="flex md:hidden flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <SearchInput
            wrapperClassName="flex-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search narration, category..."
            aria-label="Search transactions"
          />
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            aria-label="More filters"
            className="w-10 h-10 shrink-0 rounded-[8px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border flex items-center justify-center text-light-primary dark:text-dark-primary cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(["all", "income", "expense"] as const).map((tp) => {
              const active = typeFilter === tp;
              return (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTypeFilter(tp)}
                  className={cn(
                    "px-3 py-1 rounded-full text-[12px] font-semibold capitalize cursor-pointer",
                    active
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  )}
                >
                  {tp}
                </button>
              );
            })}
          </div>
          <Select
            aria-label="Date filter"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-light-card-surface dark:bg-dark-card-surface rounded-full py-1 px-3 text-[12px]"
          >
            <option value="all">All Dates</option>
            {uniqueDates.map((d) => (
              <option key={d} value={d}>
                {formatDisplayDate(d)}
              </option>
            ))}
          </Select>
        </div>
      </section>

      {/* Results: Empty State or Desktop Table + Mobile Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description="Try clearing your search or filter selections."
          actionLabel="Clear Filters"
          onAction={clearFilters}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block p-5 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-border dark:border-dark-border text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2 pr-4">Transaction ID</th>
                  <th className="py-2 pr-4">Description</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Payment Account</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4 text-right">Amount</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border text-[14px]">
                {filtered.map((t) => {
                  const isInc = t.type === "income";
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setDetailEntry(t)}
                      className="hover:bg-light-surface/80 dark:hover:bg-dark-surface-container/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3 pr-4 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {t.id}
                      </td>
                      <td className="py-3 pr-4 text-[13px] font-semibold">
                        {t.narration}
                      </td>
                      <td className="py-3 pr-4">{t.category}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge tone={isInc ? "success" : "danger"}>
                          {isInc ? "Income" : "Expense"}
                        </StatusBadge>
                      </td>
                      <td className="py-3 pr-4">{t.accountName}</td>
                      <td className="py-3 pr-4 tabular-nums">
                        {formatDisplayDate(t.date)}
                      </td>
                      <td
                        className={cn(
                          "py-3 pr-4 text-right text-[15px] font-semibold tabular-nums",
                          isInc
                            ? "text-success-ink dark:text-success"
                            : "text-danger-ink dark:text-danger"
                        )}
                      >
                        {isInc ? "+" : "-"}
                        {formatINR(t.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <StatusBadge
                          tone={t.status === "Pending" ? "warning" : "success"}
                        >
                          {t.status}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          {/* Mobile Transaction Cards */}
          <section className="flex md:hidden flex-col gap-2">
            {filtered.map((t) => {
              const isInc = t.type === "income";
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailEntry(t)}
                  className="w-full text-left bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border rounded-[12px] p-3.5 saas-shadow flex items-center justify-between gap-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        "w-10 h-10 shrink-0 rounded-[8px] flex items-center justify-center",
                        isInc
                          ? "bg-success-tint text-success-ink"
                          : "bg-danger-tint text-danger-ink"
                      )}
                    >
                      {isInc ? (
                        <ArrowDown className="w-4 h-4" />
                      ) : (
                        <ArrowUp className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold truncate">
                        {t.narration}
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {t.category} • {t.accountName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={cn(
                        "text-[15px] font-semibold tabular-nums",
                        isInc
                          ? "text-success-ink dark:text-success"
                          : "text-danger-ink dark:text-danger"
                      )}
                    >
                      {isInc ? "+" : "-"}
                      {formatINR(t.amount)}
                    </p>
                    <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {formatDisplayDate(t.date)}
                    </p>
                  </div>
                </button>
              );
            })}
          </section>
        </>
      )}

      {/* Mobile Extra Filters Sheet */}
      <ModalDialog
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Transactions"
      >
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Category
            </span>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full"
            >
              <option value="all">All Categories</option>
              {TRANSACTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Payment Method
            </span>
            <Select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="w-full"
            >
              <option value="all">All Accounts</option>
              {PAYMENT_ACCOUNT_NAMES.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </Select>
          </label>
          <div className="flex gap-2 pt-1">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                clearFilters();
                setMobileFilterOpen(false);
              }}
            >
              Reset
            </Button>
            <Button
              className="flex-1"
              onClick={() => setMobileFilterOpen(false)}
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </ModalDialog>

      {/* Add Transaction Modal / Sheet */}
      <AddTransactionDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSaved={(msg) => {
          setToast(msg);
          setTimeout(() => setToast(null), 3500);
        }}
      />

      {/* Transaction Details Modal / Sheet */}
      <ModalDialog
        open={detailEntry !== null}
        onClose={() => setDetailEntry(null)}
        title="Transaction Details"
      >
        {detailEntry && (
          <div className="flex flex-col gap-2.5 text-[14px]">
            <DetailRow label="Transaction ID" value={detailEntry.id} mono />
            <DetailRow label="Narration" value={detailEntry.narration} />
            <DetailRow label="Category" value={detailEntry.category} />
            <DetailRow
              label="Type"
              value={detailEntry.type === "income" ? "Income" : "Expense"}
            />
            <DetailRow label="Payment Account" value={detailEntry.accountName} />
            <DetailRow
              label="Date"
              value={formatDisplayDate(detailEntry.date)}
              mono
            />
            <DetailRow
              label="Amount"
              value={`${detailEntry.type === "income" ? "+" : "-"}${formatINR(detailEntry.amount)}`}
              mono
            />
            <div className="flex justify-between items-center pt-1">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Status
              </span>
              <StatusBadge
                tone={detailEntry.status === "Pending" ? "warning" : "success"}
              >
                {detailEntry.status}
              </StatusBadge>
            </div>
          </div>
        )}
      </ModalDialog>
    </>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between items-center gap-3 py-1.5 border-b border-light-border dark:border-dark-border">
      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {label}
      </span>
      <span className={cn("font-semibold text-right", mono && "tabular-nums")}>
        {value}
      </span>
    </div>
  );
}
