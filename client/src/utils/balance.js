// UAE weekend is Saturday + Sunday since 2022
export function workingDaysBetween(start, end) {
  const s = new Date(start);
  const e = new Date(end);
  let days = 0;
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) days += 1;
  }
  return days;
}

export function remainingAnnual(entitlement, requests) {
  const used = requests
    .filter((r) => r.type === "annual" && r.status !== "rejected")
    .reduce((sum, r) => sum + Number(r.days || 0), 0);
  return (entitlement ?? 30) - used;
}
