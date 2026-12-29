// ============================================================================
// DEFAULT dice letters — used by the "Set to default" button in the config
// dialog and as the fallback when nothing is saved in localStorage.
//
// The order of letters within one die maps to the cube faces in
// THREE.BoxGeometry material order: [+X, -X, +Y, -Y, +Z, -Z].
// Since cubes get a random orientation on every shuffle, the order only
// decides which letters sit opposite/adjacent to each other — never which
// face is showing.
// ============================================================================
export const DEFAULT_DICE = [
  ['E', 'A', 'G', 'T', 'X', 'E'], // the example from the spec
  ['A', 'D', 'N', 'O', 'E', 'S'],
  ['B', 'I', 'F', 'O', 'U', 'T'],
  ['C', 'E', 'A', 'U', 'L', 'R'],
  ['D', 'E', 'N', 'S', 'T', 'I'],
  ['E', 'M', 'O', 'T', 'G', 'N'],
  ['H', 'I', 'L', 'P', 'S', 'A'],
  ['O', 'N', 'T', 'R', 'E', 'W'],
  ['A', 'E', 'I', 'L', 'M', 'R'],
  ['D', 'K', 'N', 'O', 'T', 'W'],
  ['E', 'S', 'O', 'Z', 'T', 'N'],
  ['A', 'B', 'J', 'O', 'Y', 'X'],
  ['E', 'I', 'N', 'S', 'U', 'V'],
  ['H', 'L', 'N', 'R', 'Z', 'Q'],
  ['A', 'D', 'E', 'L', 'R', 'V'],
  ['E', 'N', 'U', 'T', 'Z', 'Y'],
];