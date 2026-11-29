import { useState, useEffect, useRef } from "react";
import { bestMove, bestMoveO, calculateWinner, getLowestEmptySquare, WriteDataToCSV } from "./logic";

function Square({ value, onSquareClick }) {
  return (
    <button
      className="square"
      onClick={onSquareClick}
      style={{
        width: "50px",
        height: "50px",
        minWidth: "50px",
        maxWidth: "50px",
        minHeight: "50px",
        maxHeight: "50px",
        padding: 0,
        margin: 0,
        boxSizing: "border-box",
        border: "1px solid black",
        borderRadius: 0,
        fontSize: "24px",
        flex: "0 0 50px",
      }}
    >
      {value}
    </button>
  );
}

const contains = (Array, value) => {
  for (let i = 0; i < Array.length; i++) {
    if (Array[i] === value) {
      return true;
    }
  }
  return false;
};

function Board({ xIsNext, squares, onPlay, xDepth, oDepth, xPruning, oPruning, xHeuristic,oHeuristic,xPlayer, oPlayer, isRunning }) {
  const nextSquares = squares.slice();
  const aiMoving = useRef(false); // true only while the AI is clicking its square
  const currentIsAI = xIsNext ? xPlayer === "ai" : oPlayer === "ai";
  const hasMoved = useRef(false);
  function handleClick(i) {
    if (currentIsAI && !aiMoving.current) return;
    //get the index of the clicked square and place the corresponting shape there
    const column = i % 7;
    if (calculateWinner(squares)) {
      return;
    }

    const index = getLowestEmptySquare(nextSquares, column);

    if (index === -1) {
      alert("Row is Full");
      return;
    }

    nextSquares[index] = xIsNext ? "X" : "O";

    onPlay(nextSquares);
  }

  useEffect(() => {
    // stop when the game is over
    if (!isRunning) return; // wait for Start
    if (!currentIsAI) return; 
    if (calculateWinner(squares) || !squares.includes(null)) return;

      const timer = setTimeout(() => {
        const board = squares.slice();
        aiMoving.current = true;    // let the AI's click through handleClick
        if (xIsNext) {
          bestMove(board, xDepth, xPruning, xHeuristic);
        } else {
          bestMoveO(board, oDepth, oPruning, oHeuristic);
        }
        aiMoving.current = false;   // block clicks again
      }, 300);

    return () => clearTimeout(timer);
  }, [squares, xIsNext, xDepth, oDepth, xPruning, oPruning, xHeuristic, oHeuristic, isRunning, currentIsAI]);

  const rowStyle = {
    display: "flex",
    width: "350px",
    height: "50px",
  };

  const winner = calculateWinner(squares);
  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else if (!contains(squares, null)) {
    status = "Tie";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row" style={rowStyle}>
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
      </div>
      <div className="board-row" style={rowStyle}>
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
        <Square value={squares[9]} onSquareClick={() => handleClick(9)} />
        <Square value={squares[10]} onSquareClick={() => handleClick(10)} />
        <Square value={squares[11]} onSquareClick={() => handleClick(11)} />
        <Square value={squares[12]} onSquareClick={() => handleClick(12)} />
        <Square value={squares[13]} onSquareClick={() => handleClick(13)} />
      </div>
      <div className="board-row" style={rowStyle}>
        <Square value={squares[14]} onSquareClick={() => handleClick(14)} />
        <Square value={squares[15]} onSquareClick={() => handleClick(15)} />
        <Square value={squares[16]} onSquareClick={() => handleClick(16)} />
        <Square value={squares[17]} onSquareClick={() => handleClick(17)} />
        <Square value={squares[18]} onSquareClick={() => handleClick(18)} />
        <Square value={squares[19]} onSquareClick={() => handleClick(19)} />
        <Square value={squares[20]} onSquareClick={() => handleClick(20)} />
      </div>
      <div className="board-row" style={rowStyle}>
        <Square value={squares[21]} onSquareClick={() => handleClick(21)} />
        <Square value={squares[22]} onSquareClick={() => handleClick(22)} />
        <Square value={squares[23]} onSquareClick={() => handleClick(23)} />
        <Square value={squares[24]} onSquareClick={() => handleClick(24)} />
        <Square value={squares[25]} onSquareClick={() => handleClick(25)} />
        <Square value={squares[26]} onSquareClick={() => handleClick(26)} />
        <Square value={squares[27]} onSquareClick={() => handleClick(27)} />
      </div>
      <div className="board-row" style={rowStyle}>
        <Square value={squares[28]} onSquareClick={() => handleClick(28)} />
        <Square value={squares[29]} onSquareClick={() => handleClick(29)} />
        <Square value={squares[30]} onSquareClick={() => handleClick(30)} />
        <Square value={squares[31]} onSquareClick={() => handleClick(31)} />
        <Square value={squares[32]} onSquareClick={() => handleClick(32)} />
        <Square value={squares[33]} onSquareClick={() => handleClick(33)} />
        <Square value={squares[34]} onSquareClick={() => handleClick(34)} />
      </div>
      <div className="board-row" style={rowStyle}>
        <Square value={squares[35]} onSquareClick={() => handleClick(35)} />
        <Square value={squares[36]} onSquareClick={() => handleClick(36)} />
        <Square value={squares[37]} onSquareClick={() => handleClick(37)} />
        <Square value={squares[38]} onSquareClick={() => handleClick(38)} />
        <Square value={squares[39]} onSquareClick={() => handleClick(39)} />
        <Square value={squares[40]} onSquareClick={() => handleClick(40)} />
        <Square value={squares[41]} onSquareClick={() => handleClick(41)} />
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(42).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [xDepth, setXDepth] = useState(4);
  const [oDepth, setODepth] = useState(4);
  const [isRunning, setIsRunning] = useState(false);
  const [xPruning, setXPruning] = useState(true); // true = Alpha-Beta, false = plain Minimax
  const [oPruning, setOPruning] = useState(true);
  const [xHeuristic, setXHeuristic] = useState("basic"); // "basic" or "enhanced"
  const [oHeuristic, setOHeuristic] = useState("basic");
  const [xPlayer, setXPlayer] = useState("ai"); // "ai" or "human"
  const [oPlayer, setOPlayer] = useState("ai");
  //if the number is even it is X's Turn
  // if this is true then it is the AI's Turn to
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  const gameOver = calculateWinner(currentSquares) || !currentSquares.includes(null);//its game over there is a winner for the current squares or there is no null squares

 useEffect(() => {
    if (gameOver && xPlayer === "ai" && oPlayer === "ai") {
      WriteDataToCSV();
    }
}, [gameOver]);

  // clear the board; keepRunning = true starts the next game right away
  function newGame(keepRunning) {
    setHistory([Array(42).fill(null)]);
    setCurrentMove(0);
    setIsRunning(keepRunning);
  }

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  return (
    <div className="game">
      <div className="game-board">
        <Board
          xIsNext={xIsNext}
          squares={currentSquares}
          onPlay={handlePlay}
          xDepth={xDepth}
          oDepth={oDepth}
          xPruning={xPruning}
          oPruning={oPruning}
          isRunning={isRunning}
          xHeuristic={xHeuristic}
          oHeuristic={oHeuristic}
          xPlayer={xPlayer}
          oPlayer={oPlayer}
        />{" "}
      </div>
      <div className="game-info">
        <div>
          <label>
            X player:{" "}
            <select value={xPlayer} onChange={(e) => setXPlayer(e.target.value)}>
              <option value="ai">AI</option>
              <option value="human">Human</option>
            </select>
          </label>
          <label>
            {" "}O player:{" "}
            <select value={oPlayer} onChange={(e) => setOPlayer(e.target.value)}>
              <option value="ai">AI</option>
              <option value="human">Human</option>
            </select>
          </label>
        </div>
        <div>
          <button onClick={() => setIsRunning(true)} disabled={isRunning || gameOver}>
            Start
          </button>
          <button onClick={() => newGame(false)}>Reset</button>
          {gameOver && <button onClick={() => newGame(true)}>Play again</button>}
        </div>
        <label>
          X depth:{" "}
          <select value={xDepth} onChange={(e) => setXDepth(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label>
          {" "}
          O depth:{" "}
          <select value={oDepth} onChange={(e) => setODepth(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <div>
          <label>
            X algorithm:{" "}
            <select value={xPruning ? "ab" : "mm"} onChange={(e) => setXPruning(e.target.value === "ab")}>
              <option value="ab">Alpha-Beta</option>
              <option value="mm">Minimax (no pruning)</option>
            </select>
          </label>
          <label>
            {" "}O algorithm:{" "}
            <select value={oPruning ? "ab" : "mm"} onChange={(e) => setOPruning(e.target.value === "ab")}>
              <option value="ab">Alpha-Beta</option>
              <option value="mm">Minimax (no pruning)</option>
            </select>
          </label>
        </div>
        <div>
          <label>
            X heuristic:{" "}
            <select value={xHeuristic} onChange={(e) => setXHeuristic(e.target.value)}>
              <option value="basic">Basic</option>
              <option value="enhanced">Enhanced</option>
            </select>
          </label>
          <label>
            {" "}O heuristic:{" "}
            <select value={oHeuristic} onChange={(e) => setOHeuristic(e.target.value)}>
              <option value="basic">Basic</option>
              <option value="enhanced">Enhanced</option>
            </select>
          </label>
        </div>        
      </div>
    </div>
  );
}
