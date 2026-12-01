import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object Model for Home Page
 * Clean + stable + production-ready version
 */
export class HomePage {

    readonly page: Page;
    

    // ================= LOCATORS =================

    readonly Find_your_solution: Locator;
    readonly pageHeading: Locator;
    readonly firstName: Locator;
    readonly lastName: Locator;
    readonly submitButton: Locator;
    readonly policyPath: Locator;
    readonly solutionButton: Locator;
    readonly insuranceOption1: Locator;
    readonly insuranceOption3: Locator;
    readonly newPropertyaddress: Locator;
    readonly nextButton: Locator;
    readonly  newPR: Locator;
   // readonly newPR2: Locator
  //  readonly propertyUse: Locator
    readonly propertyType : Locator;
    readonly propertyType2: Locator
    readonly  builtYear: Locator;
    readonly sft : Locator;
    readonly currentMarketValue: Locator;
    readonly roofType: Locator;
    readonly roofAge : Locator;
    readonly noOfStories : Locator;
    readonly noOfBathrooms : Locator;
    readonly hasGarage : Locator;
    readonly foundationType: Locator;
    readonly amenties: Locator;
    readonly risk: Locator;
    readonly presentAddress: Locator;
    readonly renter: Locator
    readonly owner: Locator
    readonly coverage: Locator
    readonly threeyears: Locator
    readonly customerEmail  : Locator;
    readonly customerPhone : Locator;
    readonly customerDOB : Locator;
    readonly customerGender : Locator ;
    readonly customerMaritalStatus : Locator;
    readonly viewMyQuoteButton: Locator;
    readonly quotePageUserName: Locator;
    readonly quotePageNextButton: Locator;
    readonly quotePagePassword: Locator;
    readonly quotePageLoginButton: Locator;
    readonly next2Button: Locator;



    constructor(page: Page) {
        this.page = page;
        this.Find_your_solution = page.locator('text=Find your solution');
        this.pageHeading = page.locator('h1'); // Adjust the selector as needed
        this.firstName = page.getByPlaceholder('First Name');
        this.lastName = page.getByPlaceholder('Last Name');
        this.submitButton = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/button'); 
        this.policyPath = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div[1]/div[2]/img'); 
        this.solutionButton = page.getByRole('button', { name: 'Find Your Solution' });
        this.insuranceOption1 = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div[1]/div/div/div[2]/img');
        this.insuranceOption3 = page.getByAltText("Just exploring new options", { exact: true });

        this.newPropertyaddress = page.locator('//*[@id="Address1"]');
        this.nextButton = page.getByRole('button', { name: 'Next', exact: true }).last();
        this.next2Button = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[4]/button');
        this.newPR = page.locator('div.cursor-pointer').filter({ hasText: /^Yes$/ });
      //  this.newPR2 = page.locator('div.cursor-pointer').filter({  hasText: /^No$/ });
      //  this.propertyUse = page.getByText('Tenant Occupied, Long-Term', { exact: true });
        this.renter = page.getByText("I'm the tenant", { exact: true });
        this.owner = page.getByText("I'm the owner", { exact: true });


        this.propertyType = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div[4]/div[2]/img');
        this.propertyType2 = page.getByAltText("Condo", { exact: true });
       // this.builtYear = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div[1]/div[11]');  2000
        this.builtYear = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div[1]/div[12]');  // 2020
        this.sft = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[3]/input');
        this.currentMarketValue = page
                        .locator('div.relative')
    .filter({ hasText: 'Dollars' })
    .locator('input');

        this.roofType = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div[1]/div[2]/div[2]/img');
        this.roofAge = page.getByText('1-5 years ago', { exact: true });

        this.noOfStories = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div/div[2]');
       this.noOfBathrooms = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div/div[3]');
       this.hasGarage = page.locator('//div[normalize-space()="3"]');
      this.foundationType = page.locator('//*[@id="root"]/div[1]/div[2]/div/div/div/div[2]/div[2]/div/div[2]/div/div/div[2]/img');
    this.amenties = page.getByText('NONE', { exact: true }).first();
    this.risk = page.getByText('NONE', { exact: true }).first();
    this.presentAddress = page.locator('//*[@id="Address1"]');
    this.coverage = page.getByText("$15K - $25K", { exact: true });

    this.threeyears = page.getByText("Yes", { exact: true });


    

    this.customerEmail = page.getByPlaceholder('Email');
    this.customerPhone = page.getByPlaceholder('Mobile Number');
    this.customerDOB = page.getByPlaceholder('DOB (MM/DD/YYYY)');
    this.customerGender = page.locator('div.customselect').filter({ hasText: /^Gender$/ });
    this.customerMaritalStatus = page.locator('div.customselect').filter({ hasText: /^Marital Status$/ });
    this.viewMyQuoteButton = page.getByRole('button', { name: 'View My Quotes', exact: true });
    this.quotePageUserName = page.locator('//*[@id="ctl00_body_UserNameEntry"]');
    this.quotePageNextButton = page.locator('//*[@id="botNext"] ');
    this.quotePagePassword = page.locator('//*[@id="ctl00_body_PasswordEntry"]');
    this.quotePageLoginButton = page.locator('//*[@id="ctl00_body_LoginButton"]');
}

    async navigateToApplication() {
        const applicationUrl = process.env.APPLICATION_URL;
        if (!applicationUrl) {
            throw new Error('APPLICATION_URL is not set in the environment.');
        }

        await this.page.goto(applicationUrl);
        //await this.page.waitForLoadState('networkidle');
    }

    async verifyPageLoaded() {
        await expect(this.pageHeading).toBeVisible();
    }

    async fillForm(firstName: string, lastName: string) {
        await this.firstName.fill(firstName);
        await this.lastName.fill(lastName);
    }

    async fillForm2(firstName2: string, lastName2: string) {
        await this.firstName.fill(firstName2);
        await this.lastName.fill(lastName2);
    }

    async submitForm() {
        await this.submitButton.click();
    }
 
    async selectPolicyPath() {
       await this.policyPath.click();
    }

    async clickSolutionButton() {
        await this.solutionButton.click();
    }

    async selectInsuranceOption1() {
        await this.insuranceOption1.click();

    }

    async selectInsuranceOption3() {
        await this.insuranceOption3.click();
    
   
    
    }
    
    async selectNewPropertyAddress(newPropertyAddress: string) {
       await this.newPropertyaddress.click();

await this.newPropertyaddress.pressSequentially(
    newPropertyAddress,
    { delay: 50 }
);

       const suggestion = this.page.locator(
        '.pac-container .pac-item'
    ).first();

    // Wait until Google autocomplete suggestions appear
    await suggestion.waitFor({
        state: 'visible',
        timeout: 60000
    });

    await suggestion.click();
    }

    async selectNewPropertyAddress2(newPropertyAddress2: string) {
       await this.newPropertyaddress.click();

await this.newPropertyaddress.pressSequentially(
    newPropertyAddress2,
    { delay: 50 }
);

       const suggestion = this.page.locator(
        '.pac-container .pac-item'
    ).first();

    // Wait until Google autocomplete suggestions appear
    await suggestion.waitFor({
        state: 'visible',
        timeout: 60000
    });

    await suggestion.click();
    }

    async clickNextButton() {
        await expect(this.nextButton).toBeVisible();
        //await expect(this.nextButton).toBeEnabled();
        await this.nextButton.click();
    }

    async submitCustomerDetails(): Promise<string> {
        await expect(this.nextButton).toBeVisible();
        await expect(this.nextButton).toBeEnabled();

        const [response] = await Promise.all([
            this.page.waitForResponse(
                response =>
                    response.url().includes('/MC/api/TIA/B2C/customer') &&
                    response.request().method() === 'POST',
                { timeout: 60000 }
            ),
            this.nextButton.click()
        ]);

        if (!response.ok()) {
            throw new Error(
                `Quote submission failed: ${response.status()} ${response.statusText()}`
            );
        }

        const responseBody = await response.json();
        if(responseBody.status === 'Failed')
        {
            throw new Error(
                `Quote submission failed: ${response.status()} ${response.statusText()}`
            );
        }

        const transactionId = responseBody.TransactionID ?? responseBody.transactionId;

        if (transactionId === undefined || transactionId === null || transactionId === '') {
            throw new Error('Quote submission response did not include a transaction ID.');
        }

        return String(transactionId);
    }

    async selectNewPR() {
        await this.newPR.click();
    }

    async selectrenter() {
        await this.renter.click();
    }

    async selectowner() {
        await this.owner.click();
    }

//   //  async selectNewPR2() {
//         await this.newPR2.click();
//     }

//     async selectPropertyUse() {
//         await this.propertyUse.click();
//     }

    async selectPropertyType() {
        await this.propertyType.click();
    }

    async selectPropertyType2() {
        await this.propertyType2.click();
    }

    async selectBuiltYear() {
        await this.builtYear.click();
    }

    async enterSFT(sftValue: string) {
        await this.sft.fill(sftValue);
    }
    async clickNext2Button() {
        while (true) {
            if (await this.next2Button.isVisible().catch(() => false)) {
                await this.next2Button.click();
                break;
            }
            await this.page.waitForTimeout(1000);
        }
    }

    async enterCurrentMarketValue(marketValue: string) {
        await this.currentMarketValue.fill(marketValue);
    }

    async selectRoofType() {
        await this.roofType.click();
    }

    async selectRoofAge(value: string) {
    await this.clickOption(value);
}

    async selectNoOfStories(value: string) {
        const question = this.page.getByText('How many stories?', { exact: true });
        await question.waitFor({ state: 'visible', timeout: 60000 });
        await this.clickOption(value);
        await expect(question).toBeHidden({ timeout: 10000 });
        await this.page.getByText('How many bathrooms?', { exact: true })
            .waitFor({ state: 'visible', timeout: 60000 });
}

async selectNoOfBathrooms(value: string) {
    const question = this.page.getByText('How many bathrooms?', { exact: true });
    const option = this.page.getByText(value, { exact: true });

    await question.waitFor({ state: 'visible', timeout: 60000 });
    await expect(option).toHaveCount(1);
    await expect(option).toBeVisible();
    await this.page.waitForTimeout(1500);
    await option.click({ force: true });
    await this.page.getByText(/Does this property have a garage/)
        .waitFor({ state: 'visible', timeout: 10000 });
}



async selectHasGarage(value: string) {
    const option = this.page
        .locator('div.text-center.rounded-sm.cursor-pointer')
        .filter({ hasText: new RegExp(`^${value}$`) });

    await expect(option).toHaveCount(1);
    await expect(option).toBeVisible();

    if (!((await option.getAttribute('class')) ?? '').includes(
        'bg-[var(--text-red)]'
    )) {
        await option.click({ force: true });
    }
}


    async selectFoundationType() {
        await this.foundationType.click();
    }

    async selectAmenties() {
        await this.amenties.click();
    }

    async selectRisk() {
        const question = this.page.getByText('Do either of the following apply?', { exact: true });
        const none = this.page.getByText('NONE', { exact: true }).locator('xpath=..');

        await question.waitFor({ state: 'visible' });
        await expect(none).toHaveCount(1);
        await none.click({ force: true });
        await expect(question).toBeHidden();
    }

    async selectDiscounts() {
        await this.page.getByText("Now it's time to maximize your savings!", { exact: true })
            .waitFor({ state: 'visible' });
        const none = this.page.getByText('NONE', { exact: true }).locator('xpath=..');
        await expect(none).toHaveCount(1);
        await this.page.waitForTimeout(1500);
        await none.click({ force: true });
        await expect(none).toHaveClass(/bg-\[var\(--text-red\)\]/);
        //await expect(this.nextButton).toBeEnabled();
    }

    async selectcoverage(){
        await this.coverage.click();
    }

    async selectthreeyears(){
        await this.threeyears.click();
    }

    async enterPresentAddress(address: string) {
       await this.presentAddress.click();

await this.presentAddress.pressSequentially(
    address,
    { delay: 50 }
);

       const suggestion = this.page.locator(
        '.pac-container .pac-item'
    ).first();

    // Wait until Google autocomplete suggestions appear
    await suggestion.waitFor({
        state: 'visible',
        timeout: 60000
    });

    await suggestion.click();
    }

    async selectRenter() {
    await this.renter.click();
    }


    async fillCustomerDetails(email: string, phone: string, dob: string, gender: string, maritalStatus: string) {
        await this.customerEmail.fill(email);
        await this.customerPhone.pressSequentially(
    phone,
    { delay: 50 }
);
        //await this.customerPhone.fill(phone);
        await this.customerDOB.fill(dob);
        await this.customerGender.click();
        await this.page.getByText(gender, { exact: true }).click();
        await this.customerMaritalStatus.click();
        await this.page.getByText(maritalStatus, { exact: true }).click();
        await expect(this.nextButton).toBeVisible();
    }

    async clickViewMyQuoteButton(): Promise<void> {
        await expect(this.viewMyQuoteButton).toBeVisible({ timeout: 60000 });
        await expect(this.viewMyQuoteButton).toBeEnabled();
        await this.viewMyQuoteButton.click();
        await this.page.locator('.card-body:has(img[alt])').first().waitFor({
        state: 'visible',
        timeout: 60000
      });
    }

    async getQuoteAPIWithTransactionId(transactionId: string): Promise<string> {
        const normalizedTransactionId = transactionId.trim();
        if (!normalizedTransactionId) {
            throw new Error('Transaction ID cannot be empty.');
        }

        const apiBaseUrl = process.env.TIA_QUOTES_API_URL;
        if (!apiBaseUrl) {
            throw new Error('TIA_QUOTES_API_URL environment variable is not set.');
        }

        const apiUrl = `${apiBaseUrl.replace(/\/+$/, '')}/${encodeURIComponent(normalizedTransactionId)}`;
        
        const apiKey = process.env.TIA_QUOTES_API_KEY;

        if (!apiKey) {
            throw new Error('TIA_QUOTES_API_KEY environment variable is not set.');
        }

        const response = await this.page.request.get(apiUrl, {
            headers: { 'x-api-key': apiKey }
        });

        if (!response.ok()) {
            const errorBody = await response.text();
            throw new Error(
                `GetQuoteUrl API failed: ${response.status()} ${response.statusText()} ${errorBody}`
            );
        }

        const responseBody = await response.json();
        console.log('GetQuoteUrl API response:', responseBody);

        const quoteUrl = responseBody.quote_url;
        if (typeof quoteUrl !== 'string' || quoteUrl.length === 0) {
            throw new Error('Quote API response did not include a quote URL.');
        }

        return quoteUrl;
    }

    async openQuoteInNewTab(
        quoteUrl: string,
        username = process.env.QUOTE_USERNAME,
        password = process.env.QUOTE_PASSWORD
    ) {
        if (!username || !password) {
            throw new Error('QUOTE_USERNAME and QUOTE_PASSWORD must be set to open the carrier quote.');
        }

        await this.page.goto(quoteUrl);
        await this.page.waitForLoadState('domcontentloaded');
        await expect(this.quotePageUserName).toBeVisible();
        await this.quotePageUserName.fill(username);
        await this.quotePageNextButton.click();
        await expect(this.quotePagePassword).toBeVisible();
        await this.quotePagePassword.fill(password);
        await this.quotePageLoginButton.click();


    }

    async clickOption(value: string) {
    const option = this.page.getByText(value, { exact: true });

    await option.waitFor({
        state: 'visible',
        timeout: 60000
    });

    await option.click({
        force: true,
        timeout: 60000
    });
}
    
}
    
    