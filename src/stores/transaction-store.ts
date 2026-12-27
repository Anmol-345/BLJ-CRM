"use client";

import { create } from "zustand";
import { INITIAL_ACTIVITY, type ActivityItem } from "@/data/mock/dashboard-data";
import { buildInitialDailyRecords } from "@/data/mock/daily-records";
import { buildInitialManualBills } from "@/data/mock/manual-bills";
import {
  buildInitialStaff,
  INITIAL_STORE_OPERATIONS,
} from "@/data/mock/staff";
import { buildInitialTransactions } from "@/data/mock/transactions";
import { dailyRepository } from "@/data/repositories/daily-repository";
import { operationsRepository } from "@/data/repositories/operations-repository";
import {
  transactionRepository,
  type CreateTransactionInput,
} from "@/data/repositories/transaction-repository";
import type { DailyRecord } from "@/models/daily-record";
import type { ManualBillSummary } from "@/models/manual-bill";
import type { StaffMember, StoreOperationsInfo } from "@/models/staff";
import type { TransactionEntry } from "@/models/transaction";

interface BusinessStoreState {
  dailyRecords: DailyRecord[];
  transactions: TransactionEntry[];
  staff: StaffMember[];
  storeInfo: StoreOperationsInfo;
  manualBills: ManualBillSummary[];
  activities: ActivityItem[];
  addTransaction: (input: CreateTransactionInput) => Promise<TransactionEntry>;
  updateDenomination: (
    date: string,
    denominationValue: number,
    quantity: number
  ) => Promise<void>;
  closeDay: (date: string) => Promise<void>;
  markDayVerified: (date: string) => Promise<void>;
  cycleStaffAttendance: (id: string) => Promise<void>;
  markManualBillUploaded: (id: string) => Promise<void>;
}

export const useBusinessStore = create<BusinessStoreState>((set) => ({
  dailyRecords: buildInitialDailyRecords(),
  transactions: buildInitialTransactions(),
  staff: buildInitialStaff(),
  storeInfo: INITIAL_STORE_OPERATIONS,
  manualBills: buildInitialManualBills(),
  activities: INITIAL_ACTIVITY,

  addTransaction: async (input) => {
    const entry = await transactionRepository.add(input);
    const transactions = await transactionRepository.getAll();
    set((state) => ({
      transactions,
      activities: [
        {
          id: `act_${Date.now()}`,
          description: `${input.type === "income" ? "Recorded receipt" : "Added expense"}: ${input.narration}`,
          timeAgo: "Just now",
        },
        ...state.activities.slice(0, 4),
      ],
    }));
    return entry;
  },

  updateDenomination: async (date, denominationValue, quantity) => {
    await dailyRepository.updateDenomination(date, denominationValue, quantity);
    const dailyRecords = await dailyRepository.getAllRecords();
    set({ dailyRecords });
  },

  closeDay: async (date) => {
    await dailyRepository.closeDay(date);
    const dailyRecords = await dailyRepository.getAllRecords();
    set((state) => ({
      dailyRecords,
      activities: [
        {
          id: `act_${Date.now()}`,
          description: `Daily closing register submitted (${date})`,
          timeAgo: "Just now",
        },
        ...state.activities.slice(0, 4),
      ],
    }));
  },

  markDayVerified: async (date) => {
    await dailyRepository.markVerified(date);
    const dailyRecords = await dailyRepository.getAllRecords();
    set((state) => ({
      dailyRecords,
      activities: [
        {
          id: `act_${Date.now()}`,
          description: `Reconciliation verified for ${date}`,
          timeAgo: "Just now",
        },
        ...state.activities.slice(0, 4),
      ],
    }));
  },

  cycleStaffAttendance: async (id) => {
    const staff = await operationsRepository.cycleStaffAttendance(id);
    set({ staff });
  },

  markManualBillUploaded: async (id) => {
    const manualBills = await operationsRepository.markManualBillUploaded(id);
    set((state) => ({
      manualBills,
      activities: [
        {
          id: `act_${Date.now()}`,
          description: "Manual bill upload verified",
          timeAgo: "Just now",
        },
        ...state.activities.slice(0, 4),
      ],
    }));
  },
}));
