/**
 * O(n) time because each order needs one append and one array lookup.
 * O(n) space because the customer lists together hold at most n timestamps.
 */
export function firstBurstCustomer(orders, k, windowMins) {
  const timesByCustomer = new Map();
  for (const { customerId, time } of orders) {
    const [hours, minutes] = time.split(":").map(Number);
    const now = hours * 60 + minutes;
    if (!timesByCustomer.has(customerId)) {
      timesByCustomer.set(customerId, []);
    }
    const times = timesByCustomer.get(customerId);
    times.push(now);
    if (times.length < k) continue;

    // The latest k orders give the shortest possible burst ending at this order.
    const firstOfLastK = times[times.length - k];
    if (now - firstOfLastK < windowMins) {
      return customerId;
    }
  }
  return null;
}
