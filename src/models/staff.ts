export type AttendanceStatus = "Present" | "Leave" | "Absent";

export interface StaffMember {
  id: string;
  initials: string;
  name: string;
  role: string;
  checkInTime: string;
  attendance: AttendanceStatus;
  statusNote: string;
}

export interface StoreOperationsInfo {
  isOpen: boolean;
  openingTime: string;
  closingTarget: string;
  onlineTerminals: number;
  totalTerminals: number;
  drawerSealId: string;
  activeDate: string;
}
