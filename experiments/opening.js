// Makes the random openings used by Experiments 2–4 and saves them to openings.json.
// Run once from the Connect-4 folder:
//   node --no-warnings experiments/openings.mjs
// Running it again makes NEW openings (overwrites the file).

import fs from 'fs';
import { getLowestEmptySquare } from '../src/logic.js';

const NUM_OPENINGS = 50;    // each experiment plays every opening twice (once per side)
const OPENING_MOVES = 4;    // random moves per opening (2 for X, 2 for O)
const OPENINGS_FILE = 'experiments/openings.json';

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

const openings = [];
while (openings.length < NUM_OPENINGS) {
    const opening = makeRandomOpening();
    const alreadyHave = openings.some(o => o.join() === opening.join());   // skip duplicates
    if (!alreadyHave) openings.push(opening);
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

// Write the file by hand so each opening is easy to read:
// its id, its picture (one line per row), and the board (on one line)
const entries = openings.map((board, i) => {
    const pictureLines = picture(board).map(line => `      "${line}"`).join(',\n');
    return `  {\n    "id": ${i + 1},\n    "picture": [\n${pictureLines}\n    ],\n    "board": ${JSON.stringify(board)}\n  }`;
});
fs.writeFileSync(OPENINGS_FILE, '[\n' + entries.join(',\n') + '\n]\n');
console.log(`Saved ${openings.length} openings to ${OPENINGS_FILE}`);