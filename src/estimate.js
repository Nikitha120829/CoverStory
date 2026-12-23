export const rooms = [
  {id: 'standard', label: 'Standard room', dailyRate: 5000},
  {id: 'higher', label: 'Higher-category room', dailyRate: 8000},
];
export const money = amount => '₹' + new Intl.NumberFormat('en-IN', {maximumFractionDigits: 0}).format(amount);
export function calculateEstimate(roomId) {
  const room = rooms.find(item => item.id === roomId) || rooms[1];
  const days = 4, roomLimit = 5000, surgery = 200000, implants = 100000;
  const roomCharges = days * room.dailyRate;
  const total = roomCharges + surgery + implants;
  const roomDeduction = days * Math.max(0, room.dailyRate - roomLimit);
  const proportion = Math.max(0, 1 - roomLimit / room.dailyRate);
  const surgeryDeduction = Math.round(surgery * proportion);
  const eligible = total - roomDeduction - surgeryDeduction;
  const copayment = Math.round(eligible * 0.1);
  const family = roomDeduction + surgeryDeduction + copayment;
  return {room, days, roomLimit, surgery, implants, roomCharges, total, roomDeduction,
    proportion, surgeryDeduction, eligible, copayment, family, insurer: total - family};
}
