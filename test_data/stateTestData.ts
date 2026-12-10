const env = (globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
}).process?.env ?? {};
import njTestData from './NJ_TestData.json';
import coTestData from './CO_TestData.json';
import vaTestData from './VA_TestData.json';
import paTestData from './PA_TestData.json';
import ohTestData from './OH_TestData.json';
import azTestData from './AZ_TestData.json';
import mnTestData from './MN_TestData.json';
import inTestData from './IN_TestData.json';
import waTestData from './WA_TestData.json';
import mdTestData from './MD_TestData.json';
import tnTestData from './TN_TestData.json';
import ctTestData from './CT_TestData.json';
import maTestData from './MA_TestData.json';
import ilTestData from './IL_TestData.json';
import txTestData from './TX_TestData.json';
import riTestData from './RI_TestData.json';
import scTestData from './SC_TestData.json';
import ncTestData from './NC_TestData.json';
import gaTestData from './GA_TestData.json';
import orTestData from './OR_TestData.json';
import nyTestData from './NY_TestData.json';
import kyTestData from './KY_TestData.json';
import idTestData from './ID_TestData.json';
import utTestData from './UT_TestData.json';
import deTestData from './DE_TestData.json';
import nhTestData from './NH_TestData.json';
import flTestData from './FL_TestData.json';

const stateTestData = {
    NJ: njTestData,
    CO: coTestData,
    VA: vaTestData,
    PA: paTestData,
    OH: ohTestData,
    AZ: azTestData,
    MN: mnTestData,
    IN: inTestData,
    WA: waTestData,
    MD: mdTestData,
    TN: tnTestData,
    CT: ctTestData,
    MA: maTestData,
    IL: ilTestData,
    TX: txTestData,
    RI: riTestData,
    SC: scTestData,
    NC: ncTestData,
    GA: gaTestData,
    OR: orTestData,
    NY: nyTestData,
    KY: kyTestData,
    ID: idTestData,
    UT: utTestData,
    DE: deTestData,
    NH: nhTestData,
    FL: flTestData

};

type StateCode = keyof typeof stateTestData;

const requestedState = (env.STATE ?? 'NJ').trim().toUpperCase();

const isStateCode = (state: string): state is StateCode =>
    Object.hasOwn(stateTestData, state);

if (!isStateCode(requestedState)) {
    throw new Error(
        `Unsupported STATE "${requestedState}". Choose one of: ${Object.keys(stateTestData).join(', ')}.`,
    );
}

export const selectedState = requestedState;
export const testData = stateTestData[selectedState];
