// Experiment 2: Depth comparison (Depth 2 vs 4, and Depth 4 vs 6)
// Both AIs use Alpha-Beta and the Basic heuristic. Only the depth is different.
//
// Run from the Connect-4 folder:
//   node --no-warnings experiments/experiment2.mjs

import fs from 'fs';
import { chooseMove, calculateWinner, getLowestEmptySquare } from '../src/logic.js';

// ---------- Settings ----------
const MATCHUPS = [
    { shallow: 2, deep: 4 },
    { shallow: 4, deep: 6 },
];
const NUM_OPENINGS = 50;    // each opening is played twice (once per side) → 100 games per matchup
const OPENING_MOVES = 4;    // random moves at the start (2 for X, 2 for O)
const OPENINGS_FILE = 'experiments/openings.json';
const GAMES_FILE = 'experiments/results_exp2_games.csv';   // one row per game
const MOVES_FILE = 'experiments/results_exp2_moves.csv';   // one row per AI move


// ---------- Step 1: Get the openings ----------
// Made once and saved, so every run (and every experiment) uses the same openings.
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

let openings = [];
if (fs.existsSync(OPENINGS_FILE)) {
    openings = JSON.parse(fs.readFileSync(OPENINGS_FILE, 'utf8'));
    console.log(`Using ${openings.length} saved openings from ${OPENINGS_FILE}`);
} else {
    while (openings.length < NUM_OPENINGS) {
        const opening = makeRandomOpening();
        const alreadyHave = openings.some(o => o.join() === opening.join());   // skip duplicates
        if (!alreadyHave) openings.push(opening);
    }
    fs.writeFileSync(OPENINGS_FILE, JSON.stringify(openings));
    console.log(`Made ${openings.length} new openings and saved them to ${OPENINGS_FILE}`);
}


// ---------- Step 2: Play one game ----------
// xDepth / oDepth = how deep X and O search.
// Returns the winner ('X', 'O' or 'Tie'), the game length, each side's totals, and a list of every move.
function playGame(opening, xDepth, oDepth) {
    const board = opening.slice();       // copy, so the saved opening isn't changed
    let player = 'X';                    // after 4 opening moves, it's X's turn
    const stats = {
        X: { time: 0, states: 0, moves: 0 },
        O: { time: 0, states: 0, moves: 0 },
    };
    const moves = [];                    // every AI move: who, depth, column, time, states

    while (!calculateWinner(board) && board.includes(null)) {
        const depth = player === 'X' ? xDepth : oDepth;
        const result = chooseMove(board, player, depth, true, 'basic');   // true = Alpha-Beta

        board[result.move] = player;                 // make the move
        stats[player].time += result.timeMs;
        stats[player].states += result.boardsExamined;
        stats[player].moves++;
        moves.push({
            moveNumber: board.filter(cell => cell !== null).length,   // 5 = first AI move after the opening
            player,
            depth,
            column: result.move % 7,
            time: result.timeMs,
            states: result.boardsExamined,
        });

        player = player === 'X' ? 'O' : 'X';         // next player's turn
    }

    return {
        winner: calculateWinner(board) || 'Tie',
        length: board.filter(cell => cell !== null).length,   // pieces on the board = moves played
        stats,
        moves,
    };
}


// ---------- Step 3: Run every matchup and log the results ----------
const moveRows = ['Matchup,Game,Move number,Player,Side,Depth,Column,Time (ms),States examined'];
const rows = ['Matchup,Game,Opening,Deep plays,Winner,Game length,Deep avg time (ms),Shallow avg time (ms),Deep avg states,Shallow avg states'];

for (const { shallow, deep } of MATCHUPS) {
    const matchup = `D${shallow} vs D${deep}`;
    console.log(`\n${matchup}: playing ${openings.length * 2} games...`);

    let deepWins = 0, shallowWins = 0, ties = 0;
    let totalLength = 0, deepTime = 0, shallowTime = 0, deepStates = 0, shallowStates = 0;
    let game = 0;

    for (let i = 0; i < openings.length; i++) {
        for (const deepSide of ['X', 'O']) {         // alternate who goes first
            game++;
            const shallowSide = deepSide === 'X' ? 'O' : 'X';
            const xDepth = deepSide === 'X' ? deep : shallow;
            const oDepth = deepSide === 'O' ? deep : shallow;

            const g = playGame(openings[i], xDepth, oDepth);

            // Who won: the deep AI, the shallow AI, or a tie?
            let winner = 'Tie';
            if (g.winner === deepSide) { winner = 'Deep'; deepWins++; }
            else if (g.winner === shallowSide) { winner = 'Shallow'; shallowWins++; }
            else { ties++; }

            // Each side's averages for this game
            const d = g.stats[deepSide];
            const s = g.stats[shallowSide];
            const dTime = d.time / d.moves, sTime = s.time / s.moves;
            const dStates = d.states / d.moves, sStates = s.states / s.moves;

            totalLength += g.length;
            deepTime += dTime;  shallowTime += sTime;
            deepStates += dStates;  shallowStates += sStates;

            rows.push([matchup, game, i + 1, deepSide, winner, g.length,
                       dTime.toFixed(2), sTime.toFixed(2), Math.round(dStates), Math.round(sStates)].join(','));

            // One row per move for the moves file
            for (const m of g.moves) {
                const side = m.player === deepSide ? 'Deep' : 'Shallow';
                moveRows.push([matchup, game, m.moveNumber, m.player, side, m.depth, m.column,
                               m.time.toFixed(3), m.states].join(','));
            }
        }
    }

    // ---------- Step 4: Summary for this matchup ----------
    const p = deepWins / game;
    const margin = 1.96 * Math.sqrt(p * (1 - p) / game);     // 95% margin of error
    console.log(`  Deep (D${deep}) wins: ${deepWins}   Shallow (D${shallow}) wins: ${shallowWins}   Ties: ${ties}`);
    console.log(`  Deep win rate: ${(p * 100).toFixed(1)}% ± ${(margin * 100).toFixed(1)}%`);
    console.log(`  Avg game length: ${(totalLength / game).toFixed(1)} moves`);
    console.log(`  Avg time per move:   D${deep} ${(deepTime / game).toFixed(2)} ms   D${shallow} ${(shallowTime / game).toFixed(2)} ms`);
    console.log(`  Avg states per move: D${deep} ${Math.round(deepStates / game)}   D${shallow} ${Math.round(shallowStates / game)}`);
}

fs.writeFileSync(GAMES_FILE, rows.join('\n'));
fs.writeFileSync(MOVES_FILE, moveRows.join('\n'));
console.log(`\nSaved ${rows.length - 1} games to ${GAMES_FILE}`);
console.log(`Saved ${moveRows.length - 1} moves to ${MOVES_FILE}`);