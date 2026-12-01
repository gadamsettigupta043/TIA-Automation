import { test, expect } from '@playwright/test';
import { HomePage } from '../../Pages/Homepage';
import {
    extractQuotes,
    saveQuotesToJson
} from '../../utils/quoteHelper';

import { selectedState, testData } from '../../test_data/stateTestData';
import { TurboratorPage } from '../../Pages/Turborator';
import { ComparisonTablePage } from '../../utils/quoteResult';

test.describe('Familia Force - Home Page', () => {

    test('Verify Home page loads successfully', async ({ page }) => {
        test.setTimeout(240000);

        const homePage = new HomePage(page);

        // Navigate to the application

        await homePage.navigateToApplication();

        //await homePage.verifyPageLoaded();
        
        // Click on the "Find your solution" button

       // await homePage.clickSolutionButton();

        // Fill out the form the Firstnam, Lastname with test data

        await homePage.fillForm(
            testData.applicant.firstName2,
            testData.applicant.lastName2
        );

        // click on the submit button

        await homePage.submitForm();

        // Select Home only policy

        await homePage.selectPolicyPath();

        // Select i'm buying a new home option

        await homePage.selectInsuranceOption3();

        // Enter the new property address

        await homePage.selectNewPropertyAddress(
            testData.property.address2
        );
        
        // Click on the next button

        await homePage.clickNextButton();

        // Select New Primary address as "Yes"

        await homePage.selectNewPR();

        // Select Property Type as "Multy-Family"

      //  await homePage.selectPropertyUse();

        await homePage.selectrenter();

        await homePage.selectPropertyType();

        // Select Year Built as 2000

        await homePage.selectBuiltYear();

        await homePage.enterSFT(
            testData.property.squareFeet
        );

        await homePage.clickNext2Button();

        // await homePage.enterCurrentMarketValue(
        //     testData.property.currentMarketValue
        // );

        // await homePage.clickNext2Button();

        await homePage.selectRoofType();
       // await homePage.selectRoofAge(testData.property.roofAge);
        //await page.pause();
        // await homePage.selectNoOfStories(testData.property.noOfStories);

        // //await page.waitForTimeout(10000); // Wait for 2 seconds before selecting the number of bathrooms
        // await homePage.selectNoOfBathrooms(testData.property.noOfBathrooms);
        // await homePage.selectHasGarage(testData.property.hasGarage);
        // await homePage.selectFoundationType();
        await homePage.selectAmenties();
        await homePage.selectRisk();
        await homePage.selectDiscounts();
        await homePage.selectcoverage();

        await homePage.selectthreeyears();

        //await homePage.clickNextButton();

     //   await homePage.enterPresentAddress(
            testData.property.presentAddress
    //    );

     //   await homePage.clickNextButton();

       // await homePage.selectRenter();

        await homePage.fillCustomerDetails(
            testData.customer.email,
            testData.customer.phone,
            testData.customer.dateOfBirth,
            testData.customer.gender,
            testData.customer.maritalStatus
        );
        
        
        const transactionId = await homePage.submitCustomerDetails();
        await homePage.clickViewMyQuoteButton();
        await page.pause();
        expect(transactionId).toBeTruthy();
        const quoteUrl = await homePage.getQuoteAPIWithTransactionId(transactionId);
        expect(quoteUrl).toMatch(/^https?:\/\//);


        // Extract quotes
        const quotes = await extractQuotes(page);

        // Save quotes to JSON
        saveQuotesToJson(quotes);

        console.log(
            JSON.stringify(quotes, null, 2)
        );

        await homePage.openQuoteInNewTab(quoteUrl);
        //await page.pause();

        const turboratorPage = new TurboratorPage(page);
        
        await turboratorPage.FillFirstPage(
            testData.Turborator.County2,
            testData.Turborator.City2,
        );
            // testData.Turborator.Indurstry,
            // testData.Turborator.Education,
            // testData.Turborator.Occupation,
            // testData.Turborator.PriorInsurance
            
        

        await turboratorPage.clickNextButton(
            testData.Turborator.Education,
            testData.Turborator.Occupation
        );

        await turboratorPage.selectHomeQuality();

        await turboratorPage.clickTopNextButton();

        const comparisonTablePage = new ComparisonTablePage(page);
        const comparisonResults = await comparisonTablePage.processAndSave(
            `${selectedState}_HO4`,
            quotes,
            { transactionId, quoteUrl }
        );
        expect(comparisonResults.length).toBeGreaterThan(0);

        //await page.pause();

    


   
        //await page.pause();
    
   });

});