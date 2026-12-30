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
  ['B', 'M', 'J', 'O', 'X', 'Qu'], 
  ['R', 'U', 'L', 'W', 'I', 'E'],
  ['R', 'B', 'I', 'F', 'X', 'O'],
  ['O', 'E', 'S', 'N', 'T', 'D'],
  ['S', 'A', 'E', 'R', 'C', 'L'],
  ['U', 'L', 'E', 'Y', 'G', 'N'],
  ['A', 'E', 'I', 'T', 'O', 'A'],
  ['R', 'S', 'O', 'M', 'I', 'A'],
  ['T', 'K', 'N', 'U', 'E', 'O'],
  ['C', 'E', 'D', 'P', 'A', 'M'],
  ['I', 'E', 'R', 'H', 'S', 'N'],
  ['I', 'S', 'E', 'H', 'E', 'F'],
  ['V', 'E', 'N', 'A', 'D', 'Z'],
  ['L', 'S', 'U', 'E', 'T', 'P'],
  ['G', 'N', 'E', 'V', 'T', 'I'],
  ['T', 'B', 'L', 'I', 'R', 'A'],
];