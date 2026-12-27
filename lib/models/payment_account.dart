enum AccountChannelGroup { cash, paytm, razorpay, hdfc }

class PaymentAccount {
  const PaymentAccount({
    required this.id,
    required this.name,
    required this.subtitle,
    required this.channelGroup,
    required this.amount,
  });

  final String id;
  final String name;
  final String subtitle;
  final AccountChannelGroup channelGroup;
  final double amount;

  PaymentAccount copyWith({double? amount}) {
    return PaymentAccount(
      id: id,
      name: name,
      subtitle: subtitle,
      channelGroup: channelGroup,
      amount: amount ?? this.amount,
    );
  }
}
