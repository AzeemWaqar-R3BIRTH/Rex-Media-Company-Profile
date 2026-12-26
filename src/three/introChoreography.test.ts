import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INTRO_TOTAL_DURATION,
  STATION_PRESETS,
  computeResponsiveCameraFov,
  computeResponsiveDistanceScale,
  evaluateIntroState,
  getStationPreset,
  shouldAutoSkipIntro,
} from './introChoreography.ts';

test('intro starts in walk-in phase with all REX MEDIA letters intact', () => {
  const start = evaluateIntroState(0);
  assert.equal(start.phase, 'walk-in');
  assert.ok(start.trexX < -8, 'T-Rex enters from offscreen left');
  assert.deepEqual(start.letterScales, { r: 1, e: 1, x: 1, media: 1 });
  assert.deepEqual(start.crumbTriggers, {
    r: false,
    e: false,
    x: false,
    media: false,
  });
});

test('intro sequentially devours R, E, X, and MEDIA before roar-settle', () => {
  const chompR = evaluateIntroState(2.45);
  assert.equal(chompR.crumbTriggers.r, true);
  assert.equal(chompR.letterScales.r, 0);
  assert.equal(chompR.letterScales.e, 1);

  const chompE = evaluateIntroState(3.25);
  assert.equal(chompE.crumbTriggers.e, true);
  assert.equal(chompE.letterScales.e, 0);
  assert.equal(chompE.letterScales.x, 1);

  const chompX = evaluateIntroState(4.1);
  assert.equal(chompX.crumbTriggers.x, true);
  assert.equal(chompX.letterScales.x, 0);
  assert.equal(chompX.letterScales.media, 1);

  const chompMedia = evaluateIntroState(5.05);
  assert.equal(chompMedia.crumbTriggers.media, true);
  assert.equal(chompMedia.letterScales.media, 0);
  assert.equal(chompMedia.isBreathingFire, false);

  const roar = evaluateIntroState(5.65);
  assert.equal(roar.phase, 'roar-settle');
  assert.ok(roar.jawAngle > 0.3, 'T-Rex opens jaw during victory roar');
  assert.equal(roar.isBreathingFire, true);
  assert.ok(roar.flameIntensity > 0.75, 'T-Rex breathes strong flames after eating REX MEDIA');
});

test('intro settles cleanly at overview centerpiece after INTRO_TOTAL_DURATION', () => {
  const settled = evaluateIntroState(INTRO_TOTAL_DURATION + 0.5);
  assert.equal(settled.phase, 'interactive');
  assert.equal(settled.trexX, 0);
  assert.equal(settled.trexZ, 0);
  assert.equal(settled.progress, 1);
  assert.equal(settled.isBreathingFire, false);
  assert.equal(settled.flameIntensity, 0);
  assert.deepEqual(settled.letterScales, { r: 0, e: 0, x: 0, media: 0 });
});

test('shouldAutoSkipIntro parses autostart query parameter accurately', () => {
  assert.equal(shouldAutoSkipIntro('?autostart=1'), true);
  assert.equal(shouldAutoSkipIntro('autostart=true'), true);
  assert.equal(shouldAutoSkipIntro('?view=services'), false);
  assert.equal(shouldAutoSkipIntro(''), false);
});

test('all 7 exhibition stations have distinct presets and fallback works', () => {
  assert.equal(STATION_PRESETS.length, 7);
  const ids = new Set(STATION_PRESETS.map((s) => s.id));
  assert.equal(ids.size, 7);
  assert.equal(getStationPreset('case-studies').code, '04');
  assert.equal(getStationPreset('overview').id, 'overview');
});

test('responsive camera helpers keep desktop fixed and expand portrait framing', () => {
  assert.equal(computeResponsiveCameraFov(16 / 9), 44);
  assert.equal(computeResponsiveDistanceScale(16 / 9), 1);

  const mobileAspect = 375 / 812;
  assert.ok(computeResponsiveCameraFov(mobileAspect) > 58);
  assert.ok(computeResponsiveDistanceScale(mobileAspect) > 1.3);
});
