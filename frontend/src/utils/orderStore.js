const ORDER_IDS_KEY = 'restorent-my-orders';

export function saveOrderId(orderId) {
  try {
    const raw = localStorage.getItem(ORDER_IDS_KEY);
    const ids = raw ? JSON.parse(raw) : [];
    if (!ids.includes(orderId)) {
      ids.unshift(orderId);
      // Keep only last 50 orders
      localStorage.setItem(ORDER_IDS_KEY, JSON.stringify(ids.slice(0, 50)));
    }
  } catch {
    // ignore
  }
}

export function getOrderIds() {
  try {
    const raw = localStorage.getItem(ORDER_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
