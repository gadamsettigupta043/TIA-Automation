import { Page, Locator } from '@playwright/test';
import * as XLSX from 'xlsx';
import fs from 'fs';
import type { QuoteData } from './quoteHelper';

interface QuoteResult {
    carrier: string;
    status: 'SUCCESS' | 'ERROR';
    premium: string | null;
    errorMessage: string | null;
}

interface QuoteSessionDetails {
    transactionId: string;
    quoteUrl: string;
}

export class ComparisonTablePage {

    readonly page: Page;
    readonly comparisonTable: Locator;

    constructor(page: Page) {
        this.page = page;

        // Everything is restricted to this table
        this.comparisonTable = page.locator('[id$="ComparisonGrid"]');
    }

    // ============================================================
    // MAIN METHOD
    // ============================================================

    async extractComparisonTable(): Promise<QuoteResult[]> {

        const results: QuoteResult[] = [];

        await this.comparisonTable.waitFor({
            state: 'visible',
            timeout: 60000
        });

        await this.page.getByText(/Total Rate Time:/i).waitFor({
            state: 'visible',
            timeout: 120000
        });

        const selectActions = this.comparisonTable.getByRole('link', {
            name: /^Select$/i
        }).or(this.comparisonTable.getByRole('button', {
            name: /^Select$/i
        }));

        await selectActions.first().waitFor({ state: 'visible', timeout: 60000 });
        const rowCount = await selectActions.count();

        console.log(`Comparison table rows: ${rowCount}`);

        for (let i = 0; i < rowCount; i++) {

            const row = selectActions.nth(i).locator('xpath=ancestor::tr[1]');

            /*
             * Ignore empty/header rows.
             */
            const rowText = (
                await row.innerText().catch(() => '')
            )
                .replace(/\s+/g, ' ')
                .trim();

            if (!rowText) {
                continue;
            }

            console.log(`\n========== ROW ${i + 1} ==========`);
            console.log(rowText);

            const carrier = await this.getCarrierName(row);

            /*
             * ----------------------------------------------------
             * 1. Check whether this row already contains an error
             * ----------------------------------------------------
             */

            const errorText = await this.getRowError(row);

            const premium = await this.getRowPremium(row);
            const zeroPremium = premium !== null &&
                Number(premium.replace(/[$,]/g, '')) === 0;

            if (errorText || !premium || zeroPremium) {
                const selectButton = this.getSelectButton(row);
                let selectedError: string | null = null;

                if (await selectButton.count() > 0) {
                    const comparisonUrl = this.page.url();
                    await selectButton.scrollIntoViewIfNeeded();
                    await selectButton.click();
                    await this.page.waitForLoadState('domcontentloaded')
                        .catch(() => {});
                    await this.page.waitForTimeout(1000);

                    selectedError = await this.getSelectedQuoteError();

                    const closeErrorDialog = this.page.getByRole('button', {
                        name: 'Ok',
                        exact: true
                    });
                    if (await closeErrorDialog.isVisible().catch(() => false)) {
                        await closeErrorDialog.click();
                    }

                    if (this.page.url() !== comparisonUrl) {
                        await this.page.goBack({ waitUntil: 'domcontentloaded' })
                            .catch(() => null);
                    }

                    if (!(await this.comparisonTable.isVisible().catch(() => false))) {
                        const comparisonTab = this.page.getByRole('link', {
                            name: 'Comparison',
                            exact: true
                        });
                        if (await comparisonTab.isVisible().catch(() => false)) {
                            await comparisonTab.click();
                            await this.page.waitForLoadState('networkidle', { timeout: 30000 });
                        }
                    }

                    await this.comparisonTable.waitFor({
                        state: 'visible',
                        timeout: 60000
                    });
                }

                results.push({
                    carrier,
                    status: 'ERROR',
                    premium: null,
                    errorMessage: selectedError || errorText ||
                        (zeroPremium
                            ? 'Carrier returned a $0.00 premium.'
                            : 'Premium not found.')
                });

                continue;
            }

            console.log(`SUCCESS: ${carrier} -> ${premium}`);

            results.push({
                carrier,
                status: 'SUCCESS',
                premium,
                errorMessage: null
            });
        }

        return results;
    }


    // ============================================================
    // SELECT BUTTON INSIDE CURRENT ROW
    // ============================================================

    private getSelectButton(row: Locator): Locator {

        return row
            .getByRole('link', {
                name: /^Select$/i
            })
            .or(
                row.getByRole('button', {
                    name: /^Select$/i
                })
            )
            .first();
    }


    // ============================================================
    // GET CARRIER NAME FROM CURRENT ROW
    // ============================================================

    private async getCarrierName(
        row: Locator
    ): Promise<string> {

        const companyHeader = this.comparisonTable.getByRole('columnheader', {
            name: 'Company Name',
            exact: true
        }).first();

        if (await companyHeader.count() > 0) {
            const companyColumnIndex = await companyHeader.evaluate(header =>
                Array.from(header.parentElement?.children ?? []).indexOf(header)
            );
            const companyName = (
                await row.locator(':scope > td').nth(companyColumnIndex).innerText()
                    .catch(() => '')
            ).trim();

            if (companyName) {
                return companyName;
            }
        }

        /*
         * First try common carrier selectors.
         */
        const selectors = [
            '[data-property="Carrier"]',
            '.carrier',
            '.company',
            '.carrierName'
        ];

        for (const selector of selectors) {

            const locator = row.locator(selector);

            if (await locator.count() === 0) {
                continue;
            }

            const text = (
                await locator.first().innerText()
                    .catch(() => '')
            )
                .replace(/\s+/g, ' ')
                .trim();

            if (text) {
                return text;
            }
        }


        /*
         * Fallback: first meaningful TD.
         */
        const cells = row.locator('td');

        const cellCount = await cells.count();

        for (let i = 0; i < cellCount; i++) {

            const text = (
                await cells.nth(i).innerText()
                    .catch(() => '')
            )
                .replace(/\s+/g, ' ')
                .trim();

            if (text) {
                return text;
            }
        }

        return 'Unknown';
    }


    // ============================================================
    // CHECK ERROR INSIDE CURRENT TABLE ROW
    // ============================================================

    private async getRowError(
        row: Locator
    ): Promise<string | null> {

        /*
         * IMPORTANT:
         * Search ONLY inside this row.
         */
        const errorSelectors = [
            '.error',
            '.errorMessage',
            '.error-message',
            '.validation-error',
            '.validation-summary-errors',
            '.field-validation-error',
            '.alert-danger',
            '[role="alert"]',
            '[class*="error"]',
            '[id*="Error"]',
            '[id*="error"]'
        ];

        for (const selector of errorSelectors) {

            const errors = row.locator(selector);

            const count = await errors.count();

            for (let i = 0; i < count; i++) {

                const error = errors.nth(i);

                if (
                    !(await error.isVisible()
                        .catch(() => false))
                ) {
                    continue;
                }

                const text = (
                    await error.innerText()
                        .catch(() => '')
                )
                    .replace(/\s+/g, ' ')
                    .trim();

                if (
                    text &&
                    text.length > 5 &&
                    !/^error:?$/i.test(text)
                ) {
                    return text;
                }
            }
        }

        /*
         * Fallback: inspect row text for common failure
         * indicators.
         */
        const text = (
            await row.innerText()
                .catch(() => '')
        )
            .replace(/\s+/g, ' ')
            .trim();

        const failurePatterns = [
            /unable to provide/i,
            /unable to quote/i,
            /quote unavailable/i,
            /not eligible/i,
            /not available/i,
            /not accepting online submissions/i,
            /declined/i,
            /failed/i,
            /error/i
        ];

        for (const pattern of failurePatterns) {

            const match = text.match(pattern);

            if (match) {
                return text;
            }
        }

        return null;
    }


    // ============================================================
    // GET PREMIUM FROM CURRENT ROW ONLY
    // ============================================================

    private async getRowPremium(
        row: Locator
    ): Promise<string | null> {

        /*
         * Search ONLY inside the current row.
         */
        const premiumSelectors = [
            '[data-property*="Premium"]',
            '[class*="premium"]',
            '[id*="Premium"]',
            '[class*="Premium"]'
        ];

        for (const selector of premiumSelectors) {

            const premiumElements =
                row.locator(selector);

            const count = await premiumElements.count();

            for (let i = 0; i < count; i++) {

                const element =
                    premiumElements.nth(i);

                const text = (
                    await element.innerText()
                        .catch(() => '')
                )
                    .replace(/\s+/g, ' ')
                    .trim();

                const premium =
                    this.extractMoney(text);

                if (premium) {
                    return premium;
                }
            }
        }


        /*
         * Fallback: search current row text for dollar amount.
         */
        const rowText = (
            await row.innerText()
                .catch(() => '')
        )
            .replace(/\s+/g, ' ')
            .trim();

        /*
         * Prefer an amount close to "Total Premium".
         */
        const totalPremiumMatch = rowText.match(
            /Total\s+Premium\s*[:\-]?\s*(\$[\d,]+(?:\.\d{2})?)/i
        );

        if (totalPremiumMatch) {
            return totalPremiumMatch[1];
        }


        /*
         * Final fallback: first dollar amount in the row.
         */
        return this.extractMoney(rowText);
    }


    // ============================================================
    // EXTRACT MONEY
    // ============================================================

    private extractMoney(
        text: string
    ): string | null {

        const match = text.match(
            /\$[\d,]+(?:\.\d{2})?/
        );

        return match
            ? match[0]
            : null;
    }


    // ============================================================
    // ERROR AFTER CLICKING SELECT
    // ============================================================

    private async getSelectedQuoteError():
        Promise<string | null> {
        const errorHeader = this.page.getByRole('columnheader', {
            name: /- Errors$/i
        }).last();

        if (await errorHeader.isVisible().catch(() => false)) {
            const errorTable = errorHeader.locator('xpath=ancestor::table[1]');
            const rows = errorTable.locator('tr');
            const messages: string[] = [];

            for (let i = 1; i < await rows.count(); i++) {
                const message = (await rows.nth(i).innerText())
                    .replace(/\s+/g, ' ')
                    .trim();
                if (message) {
                    messages.push(message);
                }
            }

            if (messages.length > 0) {
                return messages.join(' ');
            }
        }

        return null;
    }


    // ============================================================
    // SAVE JSON
    // ============================================================

    async saveJson(
        results: QuoteResult[],
        fileName = 'NJ_HO3.json'
    ): Promise<void> {

        fs.writeFileSync(
            fileName,
            JSON.stringify(results, null, 2),
            'utf-8'
        );

        console.log(
            `JSON saved: ${fileName}`
        );
    }


    // ============================================================
    // SAVE EXCEL
    // ============================================================

    async saveExcel(
        results: QuoteResult[],
        fileName = 'NJ_HO3.xlsx',
        quotes?: QuoteData[],
        quoteSessionDetails?: QuoteSessionDetails
    ): Promise<void> {

        const resultsWithQuoteDetails = quoteSessionDetails
            ? results.map(result => ({
                ...result,
                'Quote URL': quoteSessionDetails.quoteUrl,
                TransactionID: quoteSessionDetails.transactionId
            }))
            : results;
        const worksheet = XLSX.utils.json_to_sheet(resultsWithQuoteDetails);
        if (quoteSessionDetails && resultsWithQuoteDetails.length > 0) {
            const quoteUrlColumnIndex = Object.keys(resultsWithQuoteDetails[0]).indexOf('Quote URL');
            const columns = worksheet['!cols'] ?? [];
            columns[quoteUrlColumnIndex] = {
                wch: Math.min(
                    Math.max(quoteSessionDetails.quoteUrl.length, 'Quote URL'.length),
                    255
                )
            };
            worksheet['!cols'] = columns;

            for (let rowIndex = 1; rowIndex <= resultsWithQuoteDetails.length; rowIndex++) {
                const cellAddress = XLSX.utils.encode_cell({
                    r: rowIndex,
                    c: quoteUrlColumnIndex
                });
                const cell = worksheet[cellAddress];
                if (cell) {
                    cell.t = 's';
                    cell.v = quoteSessionDetails.quoteUrl;
                    cell.z = '@';
                }
            }
        }

        const workbook =
            XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            'Turborator'
        );

        if (quotes) {
            const quoteWorksheet = XLSX.utils.json_to_sheet(quotes, {
                header: [
                    'carrierName',
                    'price',
                    'dwelling',
                    'personalProperty',
                    'lossOfUse',
                    'liability',
                    'waterBackup',
                    'enhancedPackage',
                    'idTheft',
                    'buriedUtility'
                ]
            });
            XLSX.utils.book_append_sheet(
                workbook,
                quoteWorksheet,
                'Sheet2'
            );
        }

        let outputFile = fileName;
        try {
            XLSX.writeFile(workbook, outputFile);
        } catch (error) {
            const errorCode = (error as NodeJS.ErrnoException).code;
            if (errorCode !== 'EBUSY' && errorCode !== 'EPERM') {
                throw error;
            }

            outputFile = fileName.replace(/(\.[^.]+)?$/, `-${Date.now()}$1`);
            XLSX.writeFile(workbook, outputFile);
        }

        console.log(
            `Excel saved: ${outputFile}`
        );
    }


    // ============================================================
    // PROCESS + SAVE
    // ============================================================

    async processAndSave(
        fileName: string,
        quotes: QuoteData[] | undefined,
        quoteSessionDetails: QuoteSessionDetails
    ): Promise<QuoteResult[]> {

        const results =
            await this.extractComparisonTable();

        await this.saveJson(results, fileName + ".json");

        await this.saveExcel(results, fileName + ".xlsx", quotes, quoteSessionDetails);

        console.log(
            '\n========== FINAL JSON =========='
        );

        console.log(
            JSON.stringify(results, null, 2)
        );

        return results;
    }
}
