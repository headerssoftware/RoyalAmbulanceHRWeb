const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const words = (n: number): string => {
  if (n < 20) return ONES[n];
  if (n < 100) return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(' ');
  if (n < 1000) return [ONES[Math.floor(n / 100)], 'Hundred', words(n % 100)].filter(Boolean).join(' ');
  if (n < 1_000_000) return [words(Math.floor(n / 1000)), 'Thousand', words(n % 1000)].filter(Boolean).join(' ');
  return [words(Math.floor(n / 1_000_000)), 'Million', words(n % 1_000_000)].filter(Boolean).join(' ');
};

/** 2209.5 -> "Singapore Dollars Two Thousand Two Hundred Nine and Fifty Cents Only" */
export const amountInWords = (amount: number): string => {
  const totalCents = Math.round(Math.abs(amount) * 100);
  const dollars = Math.floor(totalCents / 100);
  const cents = totalCents % 100;
  return `${amount < 0 ? 'Minus ' : ''}Singapore Dollars ${words(dollars) || 'Zero'}${cents ? ` and ${words(cents)} Cents` : ''} Only`;
};
