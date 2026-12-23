// Add in paisa (whole numbers) so 0.1 + 0.2 style rounding errors never reach the screen
export function summarize(items) {
  let income = 0;
  let expense = 0;
  for (const item of items) {
    const paisa = Math.round(item.amount * 100);
    if (item.type === 'Income') income += paisa;
    else expense += paisa;
  }
  return { income: income / 100, expense: expense / 100, balance: (income - expense) / 100 };
}
