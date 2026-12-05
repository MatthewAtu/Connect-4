// Makes the random openings used by Experiments 2–4 and saves them to openings.json.
// Run once from the Connect-4 folder:
//   node --no-warnings experiments/openings.mjs
// Running it again makes NEW openings (overwrites the file).

import fs from 'fs';
import { getLowestEmptySquare, chooseMove } from '../src/logic.js';

const NUM_OPENINGS = 50;    // each experiment plays every opening twice (once per side)
const OPENING_MOVES = 4;    // random moves per opening (2 for X, 2 for O)
const OPENINGS_FILE = 'experiments/openings.json';
const CHECK_DEPTH = 5;      // how far ahead to look for an already-decided opening (X, O, X, O, X)

// One random opening: drop 4 pieces in random columns, X first
function makeRandomOpening() {
    const board = Array(42).fill(null);
    let player = 'X';
    for (let i = 0; i < OPENING_MOVES; i++) {
        let cell = -1;
        while (cell === -1) {                                  // keep trying until the column isn't full
            const column = Math.floor(Math.random() * 7);
            cell = getLowestEmptySquare(board, column);
        }
        board[cell] = player;
        player = player === 'X' ? 'O' : 'X';
    }
    return board;
}

// A picture of the board: 6 rows, top row first ('.' = empty)
function picture(board) {
    const rows = [];
    for (let row = 0; row < 6; row++) {
        const cells = board.slice(row * 7, row * 7 + 7).map(cell => cell || '.');
        rows.push(cells.join(' '));
    }
    return rows;
}

// Is the game already decided? Search 5 moves ahead from the opening (X to move).
// If X's best move scores a win (+100000) or every X move loses (-100000),
// one side has a forced win no matter how deep the AIs search, so the opening is unfair.
function isDecided(board) {
    const { columnScores } = chooseMove(board.slice(), 'X', CHECK_DEPTH, true, 'basic');
    const best = Math.max(...columnScores.filter(score => score !== undefined));
    return Math.abs(best) >= 90000;    // win scores are ±100000 (+ depth); heuristic scores are far smaller
}

const openings = [];
let rejected = 0;
while (openings.length < NUM_OPENINGS) {
    const opening = makeRandomOpening();
    const alreadyHave = openings.some(o => o.join() === opening.join());   // skip duplicates
    if (alreadyHave) continue;
    if (isDecided(opening)) {                                               // skip already-won openings
        rejected++;
        if (rejected === 1) console.log('Example of a rejected opening (X to move):\n' + picture(opening).join('\n'));
        continue;
    }
    openings.push(opening);
}
console.log(`Rejected ${rejected} decided openings`);

// Write the file by hand so each opening is easy to read:
// its id, its picture (one line per row), and the board (on one line)
const entries = openings.map((board, i) => {
    const pictureLines = picture(board).map(line => `      "${line}"`).join(',\n');
    return `  {\n    "id": ${i + 1},\n    "picture": [\n${pictureLines}\n    ],\n    "board": ${JSON.stringify(board)}\n  }`;
});
fs.writeFileSync(OPENINGS_FILE, '[\n' + entries.join(',\n') + '\n]\n');
console.log(`Saved ${openings.length} openings to ${OPENINGS_FILE}`);