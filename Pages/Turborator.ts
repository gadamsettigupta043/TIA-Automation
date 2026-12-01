import { Page, Locator, expect, errors } from '@playwright/test';

/**
 * Page Object Model for Home Page
 * Clean + stable + production-ready version
 */
export class TurboratorPage {

    readonly page: Page;
    

    // ================= LOCATORS =================

    readonly County: Locator;
    readonly City: Locator;
    
    readonly IndurstryDrop: Locator;
    readonly EduLevel: Locator;
    readonly OccupationDrop: Locator;
    readonly t_Next_button: Locator;
    readonly submitSelectedAddressButton: Locator;
    readonly Hm_Quality: Locator;
    readonly Prior_Insurance: Locator;
    readonly homeQuality: Locator;
    readonly topNextButton: Locator;
    readonly selectedTabName: Locator;


    constructor(page: Page) {
        this.page = page;
        this.County = page.locator('//*[@id="CPH_CountyEntry"]');
        this.City = page.locator('//*[@id="CPH_CityEntry"]');
       
        
        this.IndurstryDrop = page.locator('//*[@id="CPH_IndustryEntry"]');
        this.EduLevel = page.locator('//*[@id="CPH_EducationLevelEntry"]');
        this.OccupationDrop = page.locator('//*[@id="CPH_OccupationListEntry"]');
        this.t_Next_button = page.locator('//*[@id="BottomNextButton"]');
        this.submitSelectedAddressButton = page.locator('#SelectAddressSubmitButton');
        this.Hm_Quality = page.locator('//*[@id="BottomNextButton"]');
        this.Prior_Insurance = page.locator('#CPH_PriorCarrierEntry');
        this.homeQuality = page.locator('#CPH_HomeQualityEntry');
        this.topNextButton = page.locator('#TopNextButton');
        this.selectedTabName = page.locator('li.rtsLI a.rtsSelected .rtsTxt');

}

    async FillFirstPage(
        County: string,
        City: string,
      //  Region: string,
        // Indurstry: string,
        // Education: string,
        // Occupation: string,
        // PriorInsurance: string
    ) {
        await this.selectDropdownIfEmpty(this.County, County, 'County');
        await this.selectDropdownIfEmpty(this.City, City, 'City');
        
        await this.submitSelectedAddress();
        // if ((await this.County.inputValue()).trim() === '' || (await this.City.inputValue()).trim() === '') {
            
        // }
        await expect(this.IndurstryDrop).toBeVisible({ timeout: 60000 });
        // await expect(this.IndurstryDrop).toBeEnabled({ timeout: 60000 });
        // await this.IndurstryDrop.selectOption({ label: Indurstry });
        // await this.page.waitForLoadState('networkidle', { timeout: 30000 });
        // await this.page.waitForTimeout(2000);

        // await expect(this.EduLevel).toBeVisible({ timeout: 60000 });
        // await expect(this.EduLevel).toBeEnabled({ timeout: 60000 });
        // await this.selectDropdownOption(this.EduLevel, Education, 'Education');
        // await this.page.waitForTimeout(2000);

        // await expect(this.OccupationDrop).toBeVisible({ timeout: 60000 });
        // await expect(this.OccupationDrop).toBeEnabled({ timeout: 60000 });
        // await this.selectDropdownOption(this.OccupationDrop, Occupation, 'Occupation');
        // await this.page.waitForLoadState('networkidle', { timeout: 30000 });
        // await this.page.waitForTimeout(2000);

        // await expect(this.Prior_Insurance).toBeVisible({ timeout: 60000 });
        // await expect(this.Prior_Insurance).toBeEnabled({ timeout: 60000 });
        // await this.selectDropdownOption(this.Prior_Insurance, PriorInsurance, 'Prior Insurance');
        // await this.page.waitForLoadState('networkidle', { timeout: 30000 });
        // await this.page.waitForTimeout(2000);
    }

    private async selectDropdownIfEmpty(
        dropdown: Locator,
        label: string,
        fieldName: string
    ): Promise<void> {
        if ((await dropdown.inputValue()).trim() !== '') {
            return;
        }

        await this.selectDropdownOption(dropdown, label, fieldName);
    }

    private async selectDropdownOption(
        dropdown: Locator,
        label: string,
        fieldName: string
    ): Promise<void> {
        const normalizedLabel = label.trim();

        await expect(dropdown, `Expected ${fieldName} dropdown to be visible`).toBeVisible({ timeout: 60000 });
        await expect(dropdown, `Expected ${fieldName} dropdown to be enabled`).toBeEnabled({ timeout: 60000 });

        await expect.poll(async () => await dropdown.locator('option').count(), {
            timeout: 120000
        }).toBeGreaterThan(0);

        const findOptionValue = () => dropdown.locator('option').evaluateAll(
            (options, requestedLabel) => {
                const normalized = requestedLabel.trim().toLowerCase();
                for (const option of options) {
                    const optionText = (option.textContent ?? '').trim().toLowerCase();
                    const optionValue = (option.getAttribute('value') ?? '').trim();
                    if (optionText === normalized || optionValue.toLowerCase() === normalized) {
                        return optionValue;
                    }
                }
                return null;
            },
            normalizedLabel
        );

        await expect.poll(findOptionValue, { timeout: 120000 }).not.toBeNull();
        const optionValue = await findOptionValue();
        if (!optionValue || !optionValue.trim()) {
            throw new Error(`No ${fieldName} option matches "${label}".`);
        }

        await dropdown.selectOption({ value: optionValue });
        await expect.poll(async () => (await dropdown.inputValue()).trim().toUpperCase(), {
            timeout: 60000
        }).toBe(optionValue.trim().toUpperCase());
    }

    async clickNextButton(Education: string, Occupation: string) {
        await expect(this.t_Next_button).toBeVisible({ timeout: 60000 });
        await expect(this.t_Next_button).toBeEnabled({ timeout: 60000 });
        await this.t_Next_button.click();

        const fieldsVisible =
            await this.OccupationDrop.isVisible() &&
            await this.EduLevel.isVisible();
        if (!fieldsVisible) {
            return;
        }

        let needsAnotherSubmit = false;
        const occupationValue = await this.OccupationDrop.inputValue();
        if (!occupationValue.trim()) {
            await expect(this.OccupationDrop).toBeEnabled({ timeout: 60000 });
            await this.selectDropdownOption(this.OccupationDrop, Occupation, 'Occupation');
            await this.page.waitForLoadState('networkidle', { timeout: 30000 });
            needsAnotherSubmit = true;
        }

        const educationValue = await this.EduLevel.inputValue();
        if (!educationValue.trim()) {
            await expect(this.EduLevel).toBeEnabled({ timeout: 60000 });
            await this.selectDropdownOption(this.EduLevel, Education, 'Education');
            needsAnotherSubmit = true;
        }

        if (needsAnotherSubmit) {
            await this.t_Next_button.click();
            await this.page.waitForTimeout(2000);
        }
    }

    async submitSelectedAddress() {
        try {
            await this.submitSelectedAddressButton.waitFor({
                state: 'visible',
                timeout: 10000
            });
        } catch (error) {
            if (error instanceof errors.TimeoutError) {
                return;
            }
            throw error;
        }

        await expect(this.submitSelectedAddressButton).toBeEnabled();
        await this.submitSelectedAddressButton.click();
    }

    async selectHomeQuality() {
    await this.homeQuality.selectOption({ label: 'Good' });
    }

    async clickTopNextButton() {
        await expect(this.selectedTabName).toBeVisible({ timeout: 60000 });

        for (let tab = 0; tab < 6; tab++) {
            const currentTab = (await this.selectedTabName.innerText()).trim();
            if (currentTab.toLocaleLowerCase() === 'comparison') {
                return;
            }

            await expect(this.topNextButton).toBeVisible({ timeout: 60000 });
            await expect(this.topNextButton).toBeEnabled({ timeout: 60000 });
            await this.topNextButton.click();
            await this.page.waitForLoadState('networkidle', { timeout: 30000 });

            await expect.poll(
                async () => (await this.selectedTabName.innerText()).trim(),
                { timeout: 60000 }
            ).not.toBe(currentTab);
        }

        await expect(this.selectedTabName).toHaveText('Comparison', { timeout: 60000 });
    }

};