export const policy = [
  ['Sum insured', '₹5,00,000', 'Overall sample policy limit'],
  ['Room rent limit', '₹5,000 / day', 'Daily room eligibility'],
  ['Co-payment', '10%', 'For patients above 60'],
  ['Pre-existing disease', '36 months', 'Sample waiting period'],
  ['Policy start date', '1 April 2024', 'Assumes continuous coverage'],
];
export const timeline = [
  ['March 2024', 'Knee osteoarthritis diagnosed', 'Condition documented before the policy start date.'],
  ['June 2025', 'X-ray examination', 'Diagnostic imaging of the knee.'],
  ['December 2026', 'Knee replacement surgery advised', 'Doctor recommended planned surgery.'],
];
export const documents = ['Health insurance policy copy', 'Patient ID proof', "Doctor’s consultation and surgery recommendation", 'Previous medical records', 'Diagnostic reports and X-rays', 'Hospital admission estimate', 'Pre-authorisation form'];
export const policyStart = '2024-04-01';
export const waitingMonths = 36;
export function waitingAnniversary() {
  const date = new Date(policyStart + 'T00:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + waitingMonths);
  return new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'}).format(date);
}
