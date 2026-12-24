/**
 * O(n) time: each sorted order updates one customer's ring buffer in O(1).
 * O(min(n, c * k)) space: at most k timestamps for each of c customers.
 */
export function firstBurstCustomer(orders, k, windowMins) {
  const customers = new Map();
  for (const { customerId, time } of orders) {
    const [hours, minutes] = time.split(":").map(Number);
    const now = hours * 60 + minutes;
    let buffer = customers.get(customerId);
    if (!buffer) {
      buffer = { times: [], next: 0 };
      customers.set(customerId, buffer);
    }
    buffer.times[buffer.next] = now;
    buffer.next = (buffer.next + 1) % k;
    // Once full, the next slot holds the oldest of the latest k orders.
    if (buffer.times.length === k && now - buffer.times[buffer.next] < windowMins) {
      return customerId;
    }
  }
  return null;
}
