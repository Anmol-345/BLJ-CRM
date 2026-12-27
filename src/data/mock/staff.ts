import type { StaffMember, StoreOperationsInfo } from "@/models/staff";

export function buildInitialStaff(): StaffMember[] {
  return [
    {
      id: "st_1",
      initials: "RK",
      name: "Rajesh Kumar",
      role: "Store Manager",
      checkInTime: "09:20 AM",
      attendance: "Present",
      statusNote: "Active",
    },
    {
      id: "st_2",
      initials: "PS",
      name: "Priya Sharma",
      role: "Cashier & POS",
      checkInTime: "09:28 AM",
      attendance: "Present",
      statusNote: "Active",
    },
    {
      id: "st_3",
      initials: "AV",
      name: "Amit Verma",
      role: "Killer Floor Lead",
      checkInTime: "09:30 AM",
      attendance: "Present",
      statusNote: "Active",
    },
    {
      id: "st_4",
      initials: "SP",
      name: "Sneha Patel",
      role: "Jockey Section",
      checkInTime: "09:32 AM",
      attendance: "Present",
      statusNote: "Active",
    },
    {
      id: "st_5",
      initials: "VN",
      name: "Vikram Nair",
      role: "Inventory Associate",
      checkInTime: "—",
      attendance: "Leave",
      statusNote: "Planned Leave",
    },
    {
      id: "st_6",
      initials: "RM",
      name: "Rohit Meena",
      role: "Floor Support",
      checkInTime: "—",
      attendance: "Absent",
      statusNote: "No Check-in",
    },
  ];
}

export const INITIAL_STORE_OPERATIONS: StoreOperationsInfo = {
  isOpen: true,
  openingTime: "09:30 AM",
  closingTarget: "09:30 PM",
  onlineTerminals: 2,
  totalTerminals: 2,
  drawerSealId: "BLJ-1227-A",
  activeDate: "2026-12-27",
};
