enum AttendanceStatus { present, leave, absent }

class StaffMember {
  const StaffMember({
    required this.id,
    required this.name,
    required this.initials,
    required this.role,
    required this.checkInDetail,
    required this.status,
  });

  final String id;
  final String name;
  final String initials;
  final String role;
  final String checkInDetail;
  final AttendanceStatus status;

  StaffMember copyWith({AttendanceStatus? status, String? checkInDetail}) {
    return StaffMember(
      id: id,
      name: name,
      initials: initials,
      role: role,
      checkInDetail: checkInDetail ?? this.checkInDetail,
      status: status ?? this.status,
    );
  }
}

class StoreOperationsInfo {
  const StoreOperationsInfo({
    required this.isOpen,
    required this.openingTime,
    required this.closingTarget,
    required this.onlineTerminals,
    required this.totalTerminals,
    required this.drawerSealId,
  });

  final bool isOpen;
  final String openingTime;
  final String closingTarget;
  final int onlineTerminals;
  final int totalTerminals;
  final String drawerSealId;
}
