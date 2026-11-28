// Algorithm test: O is about to win in column 5. Does the AI block it?
// Run from the Connect-4 folder:  node experiments/algorithmTest.mjs
import { chooseMove } from '../src/logic.js';

// Build the board. Cell = row * 7 + column (bottom row = 35-41)
const board = Array(42).fill(null);
board[35] = 'O'; board[37] = 'X'; board[38] = 'O'; board[39] = 'O'; board[41] = 'O';  // bottom row
board[30] = 'X'; board[31] = 'X'; board[32] = 'X';                                     // row above

// Print the board
for (let row = 0; row < 6; row++) {
  console.log(board.slice(row * 7, row * 7 + 7).map((c) => c || '.').join(' '));
}
console.log('0 1 2 3 4 5 6');

// Ask the AI for X's move (depth 4)
const mm = chooseMove(board.slice(), 'X', 4, false);
const ab = chooseMove(board.slice(), 'X', 4, true);

// Show the score Minimax gave each column (X picks the highest)
console.log("\nMinimax score for each of X's moves:");
mm.columnScores.forEach((score, column) => console.log(`  column ${column}: ${score}`));

console.log("\nX's turn. Minimax plays column", mm.move % 7);
console.log("X's turn. Alpha-Beta plays column", ab.move % 7, '\n');
