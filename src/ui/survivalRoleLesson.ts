import type { ModalView } from '../phaser/modalPresenter';
export function createSurvivalRoleLesson(role: 'goose' | 'priest'): ModalView {
  return role === 'goose' ? {
    kind: 'intro', title: 'A territorial disagreement', subtitle: 'Goose · control beside a defended crossing', body: [
      'Jan: “The goose has promoted itself to border control.” It stays at its post and honks at reachable intruders within two open-path tiles.',
      'Four honks each raid halve movement for one second. A target then resists another honk for two seconds; attacks still work normally. No melee damage, no permanent slowing.',
      'Teaching encounter: keep a Rat or Goblin beside the crossing the next Fighter must use, then put Goose two steps from that crossing. Compare with a post far from the route: a distant Goose spends none of its control budget.',
      'Inspect territory and remaining honks. MON → POSTS can move it during preparation without healing or refilling it. Return to prepare; WAVE still needs its normal confirmation.'
    ], buttonLabel: 'REVIEW THE CROSSING'
  } : {
    kind: 'intro', title: 'The village brought a Priest', subtitle: 'Party support · intercept the supporter', body: [
      'Jan: “They are blessing the burglary now.” The previewed Priest advances toward the Box and mends injured, living non-Priest intruders along open paths within two tiles.',
      'It heals at most two HP every 1.5 seconds, six HP total. It cannot heal itself or another Priest, resurrect anyone, or heal through a closed Door.',
      'Teaching encounter: place a defender beside the Priest’s previewed route. An adjacent defender interrupts healing while the Priest fights it. Leaving the supporter behind the party gives it time to mend the fighters.',
      'Inspect the P label and remaining MEND budget. Ordinary traps still damage it. Goose slows its movement but does not disable healing; an adjacent interceptor does. Return to prepare before confirming WAVE.'
    ], buttonLabel: 'PREPARE AN INTERCEPTION'
  };
}
