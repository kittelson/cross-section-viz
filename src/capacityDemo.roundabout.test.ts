import {
  calculateApproachCapacity,
  calculateConflictingVolume,
  calculateRoundaboutCapacity,
  createDefaultCapacityDemoValues,
  getApproachDirection,
  type TurningHourForm,
} from '@/capacityDemo';

describe('roundabout capacity (RAB Calc)', () => {
  it('maps corridor sides to approach directions like Main Input E28/I28', () => {
    expect(getApproachDirection('northSouth', 'primary')).toBe('northbound');
    expect(getApproachDirection('northSouth', 'opposite')).toBe('southbound');
    expect(getApproachDirection('eastWest', 'primary')).toBe('eastbound');
    expect(getApproachDirection('eastWest', 'opposite')).toBe('westbound');
    expect(getApproachDirection('', 'primary')).toBeNull();
  });

  it('sums conflicting movements per RAB Calc labels', () => {
    const hour: TurningHourForm = {
      hour: 8,
      northbound: { left: 10, thru: 20, right: 30 },
      southbound: { left: 40, thru: 50, right: 60 },
      eastbound: { left: 70, thru: 80, right: 90 },
      westbound: { left: 100, thru: 110, right: 120 },
    };

    // NB conflicting: SBL + EBL + EBT
    expect(calculateConflictingVolume(hour, 'northbound')).toBe(40 + 70 + 80);
    // SB conflicting: NBL + WBL + WBT
    expect(calculateConflictingVolume(hour, 'southbound')).toBe(10 + 100 + 110);
    // EB conflicting: WBL + SBL + SBT
    expect(calculateConflictingVolume(hour, 'eastbound')).toBe(100 + 40 + 50);
    // WB conflicting: EBL + NBL + NBT
    expect(calculateConflictingVolume(hour, 'westbound')).toBe(70 + 10 + 20);
  });

  it('treats blank turning movements as zero like Excel SUM', () => {
    const defaults = createDefaultCapacityDemoValues();
    expect(
      calculateConflictingVolume(defaults.existingVolume[0], 'northbound'),
    ).toBe(0);
  });

  it('matches RAB Calc exponential formulas at zero conflicting volume', () => {
    expect(
      calculateRoundaboutCapacity({
        controlType: 'rab1entry1circ',
        conflictingVolume: 0,
      }),
    ).toBe(1380);
    expect(
      calculateRoundaboutCapacity({
        controlType: 'rab1entry2circ',
        conflictingVolume: 0,
      }),
    ).toBe(1420);
    expect(
      calculateRoundaboutCapacity({
        controlType: 'rab2entry2circ',
        conflictingVolume: 0,
      }),
    ).toBe(1420 + 1350);
  });

  it('matches RAB Calc formulas for a sample conflicting volume', () => {
    const vc = 500;
    expect(
      calculateRoundaboutCapacity({
        controlType: 'rab1entry1circ',
        conflictingVolume: vc,
      }),
    ).toBe(Math.round(1380 * Math.exp(-1.02e-3 * vc)));
    expect(
      calculateRoundaboutCapacity({
        controlType: 'rab1entry2circ',
        conflictingVolume: vc,
      }),
    ).toBe(Math.round(1420 * Math.exp(-0.85e-3 * vc)));
    expect(
      calculateRoundaboutCapacity({
        controlType: 'rab2entry2circ',
        conflictingVolume: vc,
      }),
    ).toBe(
      Math.round(
        1420 * Math.exp(-0.85e-3 * vc) + 1350 * Math.exp(-0.92e-3 * vc),
      ),
    );
  });

  it('lets entered capacity override roundabout auto-calc', () => {
    expect(
      calculateApproachCapacity({
        controlType: 'rab1entry1circ',
        saturationFlowRate: null,
        thruLanes: null,
        gcRatio: null,
        enteredCapacity: 999,
        conflictingVolume: 0,
      }),
    ).toBe(999);
  });

  it('auto-calcs roundabout capacity without signal inputs', () => {
    expect(
      calculateApproachCapacity({
        controlType: 'rab1entry1circ',
        saturationFlowRate: null,
        thruLanes: null,
        gcRatio: null,
        enteredCapacity: null,
        conflictingVolume: 0,
      }),
    ).toBe(1380);
  });
});
