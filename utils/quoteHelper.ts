
import { Page, Locator } from '@playwright/test';
import fs from 'fs';

export interface QuoteData {
  carrierName: string;
  price: string;
  dwelling: string;
  personalProperty: string;
  lossOfUse: string;
  liability: string;
  waterBackup: string;
  enhancedPackage: string;
  idTheft: string;
  buriedUtility: string;
}

export async function extractQuotes(
  page: Page
): Promise<QuoteData[]> {

  // Find all carrier cards dynamically
  const quoteCards = page.locator(
    '.card-body:has(img[alt])'
  );

  await quoteCards.first().waitFor({
    state: 'visible',
    timeout: 60000
  });

  const quotes: QuoteData[] = [];
  const count = await quoteCards.count();

  console.log(`Total carrier cards found: ${count}`);

  for (let i = 0; i < count; i++) {
    const card = quoteCards.nth(i);

    const carrierName =
      (await card.locator('img[alt]').first().getAttribute('alt'))
        ?.trim() ?? '';

    // The premium is in the first section, inside the first <p>
    const price = (
      await card.locator('.p-2 p').first().innerText()
    ).trim();

    const values = await extractQuoteValues(card);

    quotes.push({
      carrierName,
      price,
      ...values
    });

    console.log(`Captured carrier: ${carrierName} - ${price}`);
  }

  return quotes;
}

export function saveQuotesToJson(
  quotes: QuoteData[],
  fileName = 'quotes.json'
): void {
  fs.writeFileSync(
    fileName,
    JSON.stringify(quotes, null, 2),
    'utf-8'
  );

  console.log(`JSON saved: ${fileName}`);
}

async function extractQuoteValues(
  card: Locator
): Promise<Omit<QuoteData, 'carrierName' | 'price'>> {

  const result = {
    dwelling: '',
    personalProperty: '',
    lossOfUse: '',
    liability: '',
    waterBackup: '',
    enhancedPackage: '',
    idTheft: '',
    buriedUtility: ''
  };

  // New HTML has separate left and right coverage columns.
  const rows = card.locator(
    '.pl-4 > div.flex, .pr-4 > div.flex'
  );

  const rowCount = await rows.count();

  for (let i = 0; i < rowCount; i++) {
    const row = rows.nth(i);
    const texts = (await row.locator('p').allInnerTexts())
      .map(text => text.trim());

    if (texts.length < 2) continue;

    const label = texts[0]
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

    const value = texts[1];

    switch (label) {
      case 'dwelling':
        result.dwelling = value;
        break;

      case 'personal property':
        result.personalProperty = value;
        break;

      case 'loss of use':
        result.lossOfUse = value;
        break;

      case 'liability':
        result.liability = value;
        break;

      case 'waterback up':
      case 'water back up':
        result.waterBackup = value;
        break;

      case 'enhanced package':
        result.enhancedPackage = value;
        break;

      case 'id theft':
        result.idTheft = value;
        break;

      case 'burried utility':
      case 'buried utility':
        result.buriedUtility = value;
        break;
    }
  }

  return result;
}
