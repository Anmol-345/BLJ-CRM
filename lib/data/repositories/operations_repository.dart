import 'package:blj_business_manager/data/mock/mock_data.dart';
import 'package:blj_business_manager/models/manual_bill.dart';
import 'package:blj_business_manager/models/staff.dart';

abstract class OperationsRepository {
  Future<List<StaffMember>> getStaffList();
  Future<StoreOperationsInfo> getStoreOperations();
  Future<List<ManualBillSummary>> getManualBills();
  Future<List<ManualBillSummary>> markManualBillUploaded(String id);
  Future<List<StaffMember>> cycleStaffStatus(String staffId);
}

class MockOperationsRepository implements OperationsRepository {
  MockOperationsRepository()
      : _staff = List<StaffMember>.of(MockData.buildInitialStaff()),
        _manualBills =
            List<ManualBillSummary>.of(MockData.buildInitialManualBills());

  final List<StaffMember> _staff;
  final List<ManualBillSummary> _manualBills;

  @override
  Future<List<StaffMember>> getStaffList() async {
    return List<StaffMember>.unmodifiable(_staff);
  }

  @override
  Future<StoreOperationsInfo> getStoreOperations() async {
    return MockData.storeOperations;
  }

  @override
  Future<List<ManualBillSummary>> getManualBills() async {
    return List<ManualBillSummary>.unmodifiable(_manualBills);
  }

  @override
  Future<List<ManualBillSummary>> markManualBillUploaded(String id) async {
    final idx = _manualBills.indexWhere((b) => b.id == id);
    if (idx != -1) {
      final current = _manualBills[idx];
      _manualBills[idx] = current.copyWith(
        uploadedRange: current.generatedRange,
        uploadedAmount: current.generatedAmount,
        pendingUploadCount: 0,
      );
    }
    return List<ManualBillSummary>.unmodifiable(_manualBills);
  }

  @override
  Future<List<StaffMember>> cycleStaffStatus(String staffId) async {
    final idx = _staff.indexWhere((s) => s.id == staffId);
    if (idx != -1) {
      final current = _staff[idx];
      final nextStatus = switch (current.status) {
        AttendanceStatus.present => AttendanceStatus.leave,
        AttendanceStatus.leave => AttendanceStatus.absent,
        AttendanceStatus.absent => AttendanceStatus.present,
      };
      final nextDetail = switch (nextStatus) {
        AttendanceStatus.present => '09:30 AM',
        AttendanceStatus.leave => 'Planned',
        AttendanceStatus.absent => 'No check-in',
      };
      _staff[idx] = current.copyWith(
        status: nextStatus,
        checkInDetail: nextDetail,
      );
    }
    return List<StaffMember>.unmodifiable(_staff);
  }
}
