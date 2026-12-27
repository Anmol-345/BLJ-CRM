"use client";

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  PAYMENT_ACCOUNT_NAMES,
  TRANSACTION_CATEGORIES,
} from "@/models/transaction";
import { useBusinessStore } from "@/stores/transaction-store";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";

const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z
    .number({ message: "Enter a valid number" })
    .positive("Amount must be greater than ₹0"),
  category: z.enum(TRANSACTION_CATEGORIES),
  accountName: z.enum(PAYMENT_ACCOUNT_NAMES),
  date: z.string().min(1, "Date is required"),
  narration: z
    .string()
    .trim()
    .min(2, "Narration must be at least 2 characters"),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

interface AddTransactionDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (message: string) => void;
}

export function AddTransactionDialog({
  open,
  onClose,
  onSaved,
}: AddTransactionDialogProps) {
  const addTransaction = useBusinessStore((s) => s.addTransaction);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      amount: undefined,
      category: "Hospitality",
      accountName: "Cash in Hand",
      date: "2026-12-27",
      narration: "",
    },
  });

  const onSubmit = async (values: TransactionFormValues) => {
    await addTransaction({
      type: values.type,
      category: values.category,
      amount: values.amount,
      accountName: values.accountName,
      date: values.date,
      narration: values.narration,
    });
    reset();
    onClose();
    onSaved?.(
      `Saved ${values.type === "income" ? "income" : "expense"} in ${values.category}`
    );
  };

  return (
    <ModalDialog open={open} onClose={onClose} title="Add Transaction">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Transaction Type
            </span>
            <Select {...register("type")} className="w-full">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </Select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Amount (₹)
            </span>
            <Input
              type="number"
              step="1"
              placeholder="1200"
              className="tabular-nums"
              {...register("amount", { valueAsNumber: true })}
            />
            {errors.amount && (
              <span className="text-[11px] font-semibold text-danger-ink dark:text-danger">
                {errors.amount.message}
              </span>
            )}
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Category
          </span>
          <Select {...register("category")} className="w-full">
            {TRANSACTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Payment Method
            </span>
            <Select {...register("accountName")} className="w-full">
              {PAYMENT_ACCOUNT_NAMES.map((acc) => (
                <option key={acc} value={acc}>
                  {acc}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Date
            </span>
            <Input
              type="date"
              min="2026-12-01"
              max="2026-12-31"
              className="tabular-nums"
              {...register("date")}
            />
            {errors.date && (
              <span className="text-[11px] font-semibold text-danger-ink dark:text-danger">
                {errors.date.message}
              </span>
            )}
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Narration
          </span>
          <Input
            type="text"
            placeholder="Brief description of transaction"
            {...register("narration")}
          />
          {errors.narration && (
            <span className="text-[11px] font-semibold text-danger-ink dark:text-danger">
              {errors.narration.message}
            </span>
          )}
        </label>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Transaction"}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
