import { buildInitialManualBills } from "@/data/mock/manual-bills";
import {
  buildInitialStaff,
  INITIAL_STORE_OPERATIONS,
} from "@/data/mock/staff";
import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";
import type { ManualBillSummary } from "@/models/manual-bill";
import type {
  AttendanceStatus,
  StaffMember,
  StoreOperationsInfo,
} from "@/models/staff";

export interface OperationsRepository {
  getStaff(): Promise<StaffMember[]>;
  getStoreInfo(): Promise<StoreOperationsInfo>;
  getManualBills(): Promise<ManualBillSummary[]>;
  cycleStaffAttendance(id: string): Promise<StaffMember[]>;
  markManualBillUploaded(id: string): Promise<ManualBillSummary[]>;
  reset(): Promise<{
    staff: StaffMember[];
    manualBills: ManualBillSummary[];
  }>;
}

export class MockOperationsRepository implements OperationsRepository {
  private staffFallback: StaffMember[] = buildInitialStaff();
  private billsFallback: ManualBillSummary[] = buildInitialManualBills();
  private storeInfo: StoreOperationsInfo = { ...INITIAL_STORE_OPERATIONS };

  private loadStaff(): StaffMember[] {
    const stored = readStorage<StaffMember[]>(STORAGE_KEYS.staff);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      this.staffFallback = stored;
      return stored;
    }
    return this.staffFallback;
  }

  private saveStaff(staff: StaffMember[]): void {
    this.staffFallback = staff;
    writeStorage(STORAGE_KEYS.staff, staff);
  }

  private loadBills(): ManualBillSummary[] {
    const stored = readStorage<ManualBillSummary[]>(STORAGE_KEYS.manualBills);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      this.billsFallback = stored;
      return stored;
    }
    return this.billsFallback;
  }

  private saveBills(bills: ManualBillSummary[]): void {
    this.billsFallback = bills;
    writeStorage(STORAGE_KEYS.manualBills, bills);
  }

  async getStaff(): Promise<StaffMember[]> {
    return [...this.loadStaff()];
  }

  async getStoreInfo(): Promise<StoreOperationsInfo> {
    return { ...this.storeInfo };
  }

  async getManualBills(): Promise<ManualBillSummary[]> {
    return [...this.loadBills()];
  }

  async cycleStaffAttendance(id: string): Promise<StaffMember[]> {
    const nextStaff = this.loadStaff().map((m) => {
      if (m.id !== id) return m;
      const next: AttendanceStatus =
        m.attendance === "Present"
          ? "Leave"
          : m.attendance === "Leave"
            ? "Absent"
            : "Present";
      return {
        ...m,
        attendance: next,
        checkInTime: next === "Present" ? "09:30 AM" : "—",
        statusNote:
          next === "Present"
            ? "Active"
            : next === "Leave"
              ? "Planned Leave"
              : "No Check-in",
      };
    });
    this.saveStaff(nextStaff);
    return [...nextStaff];
  }

  async markManualBillUploaded(id: string): Promise<ManualBillSummary[]> {
    const nextBills = this.loadBills().map((b) =>
      b.id === id
        ? {
            ...b,
            uploadedBillsRange: b.generatedBillsRange,
            uploadedCount: b.generatedCount,
            uploadedAmount: b.generatedAmount,
          }
        : b
    );
    this.saveBills(nextBills);
    return [...nextBills];
  }

  async reset(): Promise<{
    staff: StaffMember[];
    manualBills: ManualBillSummary[];
  }> {
    const staff = buildInitialStaff();
    const manualBills = buildInitialManualBills();
    this.saveStaff(staff);
    this.saveBills(manualBills);
    return { staff, manualBills };
  }
}

export const operationsRepository = new MockOperationsRepository();
