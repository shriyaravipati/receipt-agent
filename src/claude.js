const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export async function analyzeReceipt(base64Image) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: `Analyze this receipt and return ONLY a JSON object with no markdown, no backticks, just raw JSON in this exact format:
{
  "store": "store name",
  "date": "YYYY-MM-DD",
  "total": 00.00,
  "category": "one of: Groceries, Clothing, Entertainment, Dining, Electronics, Health, Transport, Other",
  "items": [
    { "name": "item name", "price": 0.00 }
  ]
}`,
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();
  const text = data.content[0].text;
  return JSON.parse(text);
}

export async function findReceiptByItem(base64Image, receipts) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: `This is a photo of an item I want to return. Here are my saved receipts:
${JSON.stringify(receipts.map(r => ({ id: r.id, store: r.store, date: r.date, items: r.items })))}

Which receipt most likely contains this item? Return ONLY a JSON object with no markdown:
{
  "receiptId": "the matching receipt id or null if not found",
  "matchedItem": "the item name from the receipt",
  "confidence": "high, medium, or low"
}`,
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();
  const text = data.content[0].text;
  return JSON.parse(text);
}