import type { ContentRegistry, TrapDefinition } from './schema';

export const trapDefinitions = {} as const satisfies ContentRegistry<TrapDefinition>;

export type TrapContentId = keyof typeof trapDefinitions;
