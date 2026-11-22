import { trapDefinitions } from '../content/traps';
import type { TrapCell } from '../gameLogic';

export type TrapMarkerView = {
  fillColor: number;
  strokeColor: number;
  fillAlpha: number;
  strokeAlpha: number;
  label: string;
  labelColor: string;
};

export function createTrapMarkerView(trap: NonNullable<TrapCell>): TrapMarkerView {
  const definition = trapDefinitions[trap.kind];
  const armed = trap.usesRemaining > 0;

  return {
    fillColor: definition.presentation.color,
    strokeColor: definition.presentation.strokeColor ?? 0xffffff,
    fillAlpha: armed ? 0.76 : 0.22,
    strokeAlpha: armed ? 0.95 : 0.35,
    label: `${trap.module==='spring'?'SPRING ':trap.module==='alarm'?'ALARM ':''}${armed?'ARMED':'FIRED'}`,
    labelColor: armed ? '#ffe27a' : '#9aa0ad',
  };
}
