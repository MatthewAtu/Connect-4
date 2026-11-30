const lines = [
    // Horizontal
    [0, 1, 2, 3],
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [3, 4, 5, 6],

    [7, 8, 9, 10],
    [8, 9, 10, 11],
    [9, 10, 11, 12],
    [10, 11, 12, 13],

    [14, 15, 16, 17],
    [15, 16, 17, 18],
    [16, 17, 18, 19],
    [17, 18, 19, 20],

    [21, 22, 23, 24],
    [22, 23, 24, 25],
    [23, 24, 25, 26],
    [24, 25, 26, 27],

    [28, 29, 30, 31],
    [29, 30, 31, 32],
    [30, 31, 32, 33],
    [31, 32, 33, 34],

    [35, 36, 37, 38],
    [36, 37, 38, 39],
    [37, 38, 39, 40],
    [38, 39, 40, 41],

    // Vertical
    [0, 7, 14, 21],
    [1, 8, 15, 22],
    [2, 9, 16, 23],
    [3, 10, 17, 24],
    [4, 11, 18, 25],
    [5, 12, 19, 26],
    [6, 13, 20, 27],

    [7, 14, 21, 28],
    [8, 15, 22, 29],
    [9, 16, 23, 30],
    [10, 17, 24, 31],
    [11, 18, 25, 32],
    [12, 19, 26, 33],
    [13, 20, 27, 34],

    [14, 21, 28, 35],
    [15, 22, 29, 36],
    [16, 23, 30, 37],
    [17, 24, 31, 38],
    [18, 25, 32, 39],
    [19, 26, 33, 40],
    [20, 27, 34, 41],

    // Diagonal ↘
    [0, 8, 16, 24],
    [1, 9, 17, 25],
    [2, 10, 18, 26],
    [3, 11, 19, 27],

    [7, 15, 23, 31],
    [8, 16, 24, 32],
    [9, 17, 25, 33],
    [10, 18, 26, 34],

    [14, 22, 30, 38],
    [15, 23, 31, 39],
    [16, 24, 32, 40],
    [17, 25, 33, 41],

    // Diagonal ↙
    [3, 9, 15, 21],
    [4, 10, 16, 22],
    [5, 11, 17, 23],
    [6, 12, 18, 24],

    [10, 16, 22, 28],
    [11, 17, 23, 29],
    [12, 18, 24, 30],
    [13, 19, 25, 31],

    [17, 23, 29, 35],
    [18, 24, 30, 36],
    [19, 25, 31, 37],
    [20, 26, 32, 38],
    ];

let Winner = '';
let Ocalculationtimes = [];
let Xcalculationtimes = [];
let Xalgorithm = '';
let Oalgorithm = '';
let XDepth = '';
let ODepth = '';

//if at any point there are three matching symbols on the board
//in any of the listed orders the game is won for that symbol
function calculateWinner(squares) {  
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c, d] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c] && squares[a] === squares[d]) {// if a = b and a = c then b = c
        //save square for csv write
        Winner = squares[a];
        return squares[a];
    }
  }
  return null;
}

const scores = {
    X: 100000,
    O: -100000,
    tie: 0
}

let nodesExamined = 0;   // boards looked at during the current move
let branchesPruned = 0;  // times Alpha-Beta cut off a branch during the current move
let currentHeuristic = null;  // which heuristic the search uses; chooseMove sets it each move

const min = (val1, val2) => {
    if (val1 < val2) {
        return val1;
    } else {
        return val2;
    }
}

const max = (val1, val2) => {
    if (val1 > val2) {
        return val1;
    } else {
        return val2;
    }
}

// heurstic evaluation function to assess the board state and return a score
const evaluateBoard = (gameState) => { //how close are we to any winning positions
    let score = 0;
    for (const line of lines){
        let xCount = 0;
        let oCount = 0;
        let emptyCount = 0;

        for (const index of line){
            if (gameState[index] === 'X'){
                xCount++;
            } 
            else if (gameState[index] === 'O'){
                oCount++;
            } 
            else {
                emptyCount++;
            }
        }

        //check good states for X
        if (xCount === 3 && emptyCount === 1){
            score += 100;
        }
        if (xCount === 2 && emptyCount === 2){
            score += 5;
        }  
        if (xCount === 1 && emptyCount === 3) {
            score += 1;
        }

        //get good states for o
        if (oCount === 3 && emptyCount === 1){
            score -= 100;
        }
        if (oCount === 2 && emptyCount === 2){
            score -= 5;
        }
        if (oCount === 1 && emptyCount === 3) {
            score -= 1;
        }
    }

    return score;
}

// Center control: pieces in the middle columns are part of more possible four-in-a-rows
const CenterControlHeuristic = (gameState) => {
    const columnValues = [1, 2, 3, 4, 3, 2, 1];
    let score = 0;
    for (let row = 0; row < 6; row++) {
        for (let column = 0; column < 7; column++) {
            const index = row * 7 + column;
            if (gameState[index] === 'X') {
                score += columnValues[column];
            } else if (gameState[index] === 'O') {
                score -= columnValues[column];
            }
        }
    }
    return score;
};

// Rewards playable squares that would extend several winning lines at once
const DoubleThreatSetupHeuristic = (gameState) => {
    let score = 0;
    for (let column = 0; column < 7; column++) {
        const index = getLowestEmptySquare(gameState, column);
        if (index === -1) {
            continue;
        }
        let xOpportunities = 0;
        let oOpportunities = 0;
        for (const line of lines) {
            if (!line.includes(index)) {
                continue;
            }
            let xCount = 0;
            let oCount = 0;
            for (const position of line) {
                if (gameState[position] === 'X') {
                    xCount++;
                } else if (gameState[position] === 'O') {
                    oCount++;
                }
            }
            if (oCount === 0 && xCount >= 1) {
                xOpportunities++;
            }
            if (xCount === 0 && oCount >= 1) {
                oOpportunities++;
            }
        }
        if (xOpportunities >= 2) {
            score += xOpportunities * 15;
        }
        if (oOpportunities >= 2) {
            score -= oOpportunities * 15;
        }
    }
    return score;
};

// Enhanced = Basic line counting + center control + multi-line setups
const evaluateBoardEnhanced = (gameState) => {
    return evaluateBoard(gameState) + CenterControlHeuristic(gameState) + DoubleThreatSetupHeuristic(gameState);
};

const getLowestEmptySquare = (squares, column) => {
    for (let index = 5; index >= 0; index--) {
        const columnIndex = index * 7 + column;
        if (squares[columnIndex] === null){
            return columnIndex;
        } 
    }
    return -1;
}

// Runs whichever search is selected: Alpha-Beta (usePruning = true) or plain Minimax (false)
const search = (GameState, depth, isMaximizing, usePruning, alpha, beta) => {
    if (usePruning) {
        return minimax(GameState, depth, alpha, beta, isMaximizing);
    }
    return minimaxNoPruning(GameState, depth, isMaximizing);
}


const chooseMove = (GameState, player, depth, usePruning, heuristic ='basic') => {
    currentHeuristic = heuristic === 'enhanced' ? evaluateBoardEnhanced : evaluateBoard;
    const isX = player === 'X';
    let bestScore = isX ? -Infinity : Infinity;
    let move = null;
    let alpha = -Infinity; // best score X is guaranteed so far (shared across the 7 columns)
    let beta = Infinity;   // best score O is guaranteed so far
    const columnScores = [];   // the score of each column the AI tried

    nodesExamined = 0;
    branchesPruned = 0;
    const start = performance.now();

    for (let index = 0; index < 7; index++) {
        const columnIndex = getLowestEmptySquare(GameState, index);
        if (columnIndex !== -1) {
            GameState[columnIndex] = player;
            const score = search(GameState, depth - 1, !isX, usePruning, alpha, beta);
            GameState[columnIndex] = null;
            columnScores[index] = score;
            if ((isX && score > bestScore) || (!isX && score < bestScore)) {
                bestScore = score;
                move = columnIndex;
            }
            if (isX) {
                alpha = max(alpha, score);
            } else {
                beta = min(beta, score);
            }
        }
    }

    return {
        move,                              // cell 0–41
        boardsExamined: nodesExamined,
        timeMs: performance.now() - start,
        branchesPruned,
        columnScores                       // the score of each column the AI tried
    };
};

const bestMove = (GameState, depth, usePruning, heuristic = 'basic') => {
    XDepth = depth;
    Xalgorithm = usePruning;
    const result = chooseMove(GameState, 'X', depth, usePruning, heuristic);
    console.log(`X | ${usePruning ? 'Alpha-Beta' : 'Minimax'} | ${heuristic} | depth ${depth} | ${result.boardsExamined} boards | ${result.timeMs.toFixed(1)} ms`);
    Xcalculationtimes = [...Xcalculationtimes, Number(result.timeMs.toFixed(1))];
    document.getElementsByClassName('square')[result.move].click();
};

const bestMoveO = (GameState, depth, usePruning, heuristic = 'basic') => {
    ODepth = depth;
    Oalgorithm = usePruning;
    const result = chooseMove(GameState, 'O', depth, usePruning, heuristic);
    console.log(`O | ${usePruning ? 'Alpha-Beta' : 'Minimax'} | ${heuristic} | depth ${depth} | ${result.boardsExamined} boards | ${result.timeMs.toFixed(1)} ms`);
    Ocalculationtimes = [...Ocalculationtimes, Number(result.timeMs.toFixed(1))];
    document.getElementsByClassName('square')[result.move].click();
};

// //makes the best move on the board
// const bestMove = (GameState, depth, usePruning) => {
//     const buttons = document.getElementsByClassName('square');
//     let bestScore = -Infinity;
//     let move;
//     let alpha = -Infinity; // worst possible score for max player
//     let beta = Infinity; // worst possible score for min player
//     //reset the nodes examined counter for this move
//     nodesExamined = 0;
//     const start = performance.now();
//     for (let index = 0; index < 7; index++) {
//         const columnIndex = getLowestEmptySquare(GameState, index);
//         if (columnIndex !== -1){
//             GameState[columnIndex] = 'X'; 
//             let score = search(GameState, depth, false, usePruning);
//             GameState[columnIndex] = null; 
//             if (score > bestScore){
//                 bestScore = score;
//                 move = columnIndex;
//             }
//         }
//     }
//     // log the results of the search
//     const ms = performance.now() - start;
//     console.log(`X | ${usePruning ? 'Alpha-Beta' : 'Minimax'} | depth ${depth} | column ${move % 7} | ${nodesExamined} boards | ${ms.toFixed(1)} ms`);
//     buttons[move].click();
//     // make the best move on the board
//     GameState[move] = 'X'; 
// }

// const bestMoveO = (GameState, depth, usePruning) => {
//   const buttons = document.getElementsByClassName('square');
//   let bestScore = Infinity;                       // 1. start HIGH (O wants low scores)
//   let move;

//   nodesExamined = 0;   // reset the nodes examined counter for this move
//   const start = performance.now();
//   for (let index = 0; index < 7; index++) {
//     const columnIndex = getLowestEmptySquare(GameState, index);
//     if (columnIndex !== -1) {
//       GameState[columnIndex] = 'O';               // 2. try the move as O
//       let score = search(GameState, depth, true, usePruning);  // 3. X replies next → maximizing
//       GameState[columnIndex] = null;
//       if (score < bestScore) {                    // 4. keep the LOWEST score
//         bestScore = score;
//         move = columnIndex;
//       }
//     }
//   }
//   const ms = performance.now() - start;
//   console.log(`O | ${usePruning ? 'Alpha-Beta' : 'Minimax'} | depth ${depth} | column ${move % 7} | ${nodesExamined} boards | ${ms.toFixed(1)} ms`);
//   buttons[move].click();
// }

//returns the score of the best path
const minimax = (GameState, depth, alpha, beta, isMaximizing) => { //try to re-write this with your new knowledge + add depth(Score + depth)
    nodesExamined++;
    // Base case: check for a winner or tie
    let result = calculateWinner(GameState);
    if (result === 'X') {
        return scores.X + depth;
    }

    if (result === 'O') {
        return scores.O - depth;
    }

    if (!GameState.includes(null)) {
        return scores.tie;
    }

    if (depth === 0) {
        return currentHeuristic(GameState);
    }
    
    // Recursive case: maximize or minimize the score
    if (isMaximizing){
        let bestScore = -Infinity;
        for (let index = 0; index < 7; index++) {
            const columnIndex = getLowestEmptySquare(GameState, index);
            if (columnIndex !== -1) {
                GameState[columnIndex] = 'X'; 
                let score = minimax(GameState, depth - 1, alpha, beta, false);
                GameState[columnIndex] = null; 
                bestScore = max(score, bestScore);
                alpha = max(alpha, score);
                if (beta <= alpha){ //check to see if min has better available move
                    branchesPruned++;
                    break;
                }
            }
        }
    return bestScore;
    } else {
        let bestScore = Infinity;
        for (let index = 0; index < 7; index++) {
            const columnIndex = getLowestEmptySquare(GameState, index);
            if (columnIndex !== -1){
                GameState[columnIndex] = 'O'; 
                let score = minimax(GameState, depth - 1, alpha, beta, true);
                GameState[columnIndex] = null; 
                bestScore = min(score, bestScore);
                beta = min(beta, score);
                if (beta <= alpha) { // if beta is greater than or equal to 
                    branchesPruned++;
                    break;
                }
            }
        }
    return bestScore;
    }
}

// Plain Minimax: same as minimax, but searches every branch (no alpha-beta)
const minimaxNoPruning = (GameState, depth, isMaximizing) => {
    nodesExamined++;
    let result = calculateWinner(GameState);
    if (result === 'X') {
        return scores.X + depth;
    }
    if (result === 'O') {
        return scores.O - depth;
    }
    if (!GameState.includes(null)) {
        return scores.tie;
    }
    if (depth === 0) {
        return currentHeuristic(GameState);
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let index = 0; index < 7; index++) {
            const columnIndex = getLowestEmptySquare(GameState, index);
            if (columnIndex !== -1) {
                GameState[columnIndex] = 'X';
                let score = minimaxNoPruning(GameState, depth - 1, false);
                GameState[columnIndex] = null;
                bestScore = max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let index = 0; index < 7; index++) {
            const columnIndex = getLowestEmptySquare(GameState, index);
            if (columnIndex !== -1) {
                GameState[columnIndex] = 'O';
                let score = minimaxNoPruning(GameState, depth - 1, true);
                GameState[columnIndex] = null;
                bestScore = min(score, bestScore);
            }
        }
        return bestScore;
    }
};

const CalculateTotal = (Xcalculationtimes = [], Ocalculationtimes = []) => {
    let total = 0;
    for(let i = 0; i < Xcalculationtimes.length; i++){
        total += Xcalculationtimes[i];
    }

    for(let i = 0; i < Ocalculationtimes.length; i++){
        total += Ocalculationtimes[i];
    }
    
    return total;
}

const CalculateAverage = (arr = []) => {
    let sum = 0;
    for(let i = 0; i < arr.length; i++){
        sum += arr[i];
    }
    let Average = sum/arr.length;
    return Average;
};

const WriteDataToCSV = async () => {
    //time is in ms
    let AverageXTime = CalculateAverage(Xcalculationtimes);
    let AverageOTime = CalculateAverage(Ocalculationtimes);
    let TotalGameLength = CalculateTotal(Xcalculationtimes, Ocalculationtimes);

    const response = await fetch(
        "http://localhost:5000/save-result",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                Winner, 
                AverageXTime, 
                AverageOTime, 
                Xalgorithm, 
                Oalgorithm, 
                XDepth, 
                ODepth,
                TotalGameLength
            })
        }
    );

    if (!response.ok) {
        throw new Error("Failed to save game result");
    }

    Xcalculationtimes.length = 0;
    Ocalculationtimes.length = 0;
};

export { bestMove, bestMoveO, calculateWinner, getLowestEmptySquare, chooseMove, WriteDataToCSV, evaluateBoard, evaluateBoardEnhanced};