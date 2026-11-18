export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export type ResourceCost = {
  loot?: number;
  materials?: number;
};

export type ObjectiveId = 'turnip-box' | 'treasury' | 'trap' | 'evidence' | 'escape';
export type HeroAbilityId = 'melee-attack' | 'steal-loot' | 'disarm-trap' | 'inspect-evidence' | 'escape' | 'party-mend';
export type CreatureRoleId = 'swarm-defender' | 'guard-skirmisher' | 'stationary-support' | 'territorial-control';
export type CreatureAbilityId = 'swarm-bite' | 'guard-ambush' | 'spore-mend' | 'territorial-honk';
export type TrapTriggerId = 'hero-enters-tile';

export type PresentationDefinition = {
  color: number;
  strokeColor?: number;
  assetKey?: string;
};

export type HeroDefinition = {
  id: string;
  label: string;
  hp: number;
  hpPerWave: number;
  moveRate: number;
  attackDamage: number;
  attackInterval: number;
  objective: ObjectiveId;
  abilities: HeroAbilityId[];
  stealLoot?: number;
  escapeRumor?: number;
  moraleFleeHp?: number;
  presentation: PresentationDefinition;
};

export type CreatureDefinition = {
  id: string;
  label: string;
  hp: number;
  cost: ResourceCost;
  damage: number;
  moveCooldown: number;
  attackCooldown: number;
  role: CreatureRoleId;
  abilities: CreatureAbilityId[];
  abilityTuning?: {
    swarmBite?: {
      damageBonus: number;
      label: string;
    };
    guardAmbush?: {
      damageBonus: number;
      label: string;
    };
  };
  presentation: PresentationDefinition;
};

export type RoomDefinition = {
  id: string;
  label: string;
  materialCost: number;
  effects: {
    waveRumor?: number;
    ratCapacity?: number;
  };
  presentation: PresentationDefinition;
};

export type TrapDefinition = {
  id: string;
  label: string;
  materialCost: number;
  trigger: TrapTriggerId;
  damage: number;
  usesPerWave: number;
  resetCost?: ResourceCost;
  affects: string[];
  presentation: PresentationDefinition;
};

export type TileDefinition = {
  id: string;
  label: string;
  passable: boolean;
  diggable: boolean;
  objective?: ObjectiveId;
  presentation: PresentationDefinition;
};

export type ContentRegistry<T extends { id: string }> = Record<string, T>;

export function contentIds<T extends { id: string }>(registry: ContentRegistry<T>): string[] {
  return Object.keys(registry).sort();
}

export function assertJsonCompatibleContent(value: unknown): asserts value is JsonValue {
  const path: Array<string | number> = [];

  function visit(current: unknown): void {
    if (current === null) return;
    const type = typeof current;
    if (type === 'string' || type === 'boolean') return;
    if (type === 'number') {
      if (!Number.isFinite(current)) throw new Error(`Content value at ${formatPath(path)} is not a finite number.`);
      return;
    }
    if (Array.isArray(current)) {
      current.forEach((item, index) => {
        path.push(index);
        visit(item);
        path.pop();
      });
      return;
    }
    if (type === 'object') {
      const prototype = Object.getPrototypeOf(current);
      if (prototype !== Object.prototype && prototype !== null) throw new Error(`Content value at ${formatPath(path)} is not a plain object.`);
      for (const [key, item] of Object.entries(current as Record<string, unknown>)) {
        path.push(key);
        visit(item);
        path.pop();
      }
      return;
    }
    throw new Error(`Content value at ${formatPath(path)} is not JSON-compatible.`);
  }

  visit(value);
}

function formatPath(path: Array<string | number>): string {
  return path.length === 0 ? '<root>' : path.join('.');
}
