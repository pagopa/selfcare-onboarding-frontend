/**
 * Every party+product pair the active specs onboard on DEV.
 *
 * Global setup saves the onboardings these tax codes already have, so that a test can tell the one
 * it creates from them, and checks none of the pairs is already onboarded.
 *
 * Keep it in sync with the specs: add the pair when a test is added or un-fixme'd, drop it when
 * a test is removed or marked fixme.
 */
export type OnboardingScenario = { taxCode: string; productId: string };

export const SUITE_SCENARIOS: ReadonlyArray<OnboardingScenario> = [
  // testAS
  { taxCode: '03014640274', productId: 'prod-interop' },
  // testGPU
  { taxCode: '10203040506', productId: 'prod-pagopa' },
  // testGSP
  { taxCode: '80000910564', productId: 'prod-pagopa' },
  { taxCode: '11779933554', productId: 'prod-pagopa' }, // not on IPA
  { taxCode: '80000910564', productId: 'prod-interop' },
  { taxCode: '80001080532', productId: 'prod-io' },
  // testPA
  { taxCode: '01944590221', productId: 'prod-pagopa' },
  { taxCode: '93022940618', productId: 'prod-io' },
  { taxCode: '94155940631', productId: 'prod-io' }, // aggregator
  { taxCode: '93022940618', productId: 'prod-io-sign' },
  { taxCode: '93022940618', productId: 'prod-interop' },
  { taxCode: '93062260505', productId: 'prod-pn' },
  { taxCode: '91199120378', productId: 'prod-pn' }, // aggregator
  { taxCode: '97187780826', productId: 'prod-ced' },
  // testPRV + testSCP (both onboard 03907690923 on prod-interop, one after the other)
  { taxCode: '03907690923', productId: 'prod-interop' },
  { taxCode: '19734628500', productId: 'prod-pagopa' },
  { taxCode: '19734628500', productId: 'prod-ced' },
  // testPSP
  { taxCode: '11223344556', productId: 'prod-pagopa' },
  { taxCode: '01153230360', productId: 'prod-rtp' },
  // testSA
  { taxCode: '00409920584', productId: 'prod-interop' },
  // testSCEC
  { taxCode: '02002380224', productId: 'prod-interop' },
];
