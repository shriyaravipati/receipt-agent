const RECEIPTS_KEY = 'receipt_agent_receipts';

export function getReceipts() {
  const data = localStorage.getItem(RECEIPTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveReceipt(receipt) {
  const receipts = getReceipts();
  receipts.push(receipt);
  localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
}

export function deleteReceipt(id) {
  const receipts = getReceipts().filter(r => r.id !== id);
  localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
}

export function getReceiptById(id) {
  return getReceipts().find(r => r.id === id);
}