import { buildInitialManualBills } from "@/data/mock/manual-bills";
import {
  buildInitialStaff,
  INITIAL_STORE_OPERATIONS,
} from "@/data/mock/staff";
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
}

export class MockOperationsRepository implements OperationsRepository {
  private staff: StaffMember[] = buildInitialStaff();
  private manualBills: ManualBillSummary[] = buildInitialManualBills();
  private storeInfo: StoreOperationsInfo = { ...INITIAL_STORE_OPERATIONS };

  async getStaff(): Promise<StaffMember[]> {
    return [...this.staff];
  }

  async getStoreInfo(): Promise<StoreOperationsInfo> {
    return { ...this.storeInfo };
  }

  async getManualBills(): Promise<ManualBillSummary[]> {
    return [...this.manualBills];
  }

  async cycleStaffAttendance(id: string): Promise<StaffMember[]> {
    this.staff = this.staff.map((m) => {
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
    return [...this.staff];
  }

  async markManualBillUploaded(id: string): Promise<ManualBillSummary[]> {
    this.manualBills = this.manualBills.map((b) =>
      b.id === id
        ? {
            ...b,
            uploadedBillsRange: b.generatedBillsRange,
            uploadedCount: b.generatedCount,
            uploadedAmount: b.generatedAmount,
          }
        : b
    );
    return [...this.manualBills];
  }
}

export const operationsRepository = new MockOperationsRepository();
