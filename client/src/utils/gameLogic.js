export const generateBoard = (rows, cols, numLogos) => {
  // A board should have a border of -1 around it.
  // So actual dimensions are (rows + 2) x (cols + 2).
  // Total playable cells = rows * cols. Must be even.
  const playableCells = rows * cols;
  if (playableCells % 2 !== 0) throw new Error("Total cells must be even");

  const pairsCount = playableCells / 2;
  const tiles = [];
  
  // We want to distribute numLogos evenly among pairs.
  for (let i = 0; i < pairsCount; i++) {
    const logoId = i % numLogos;
    tiles.push(logoId, logoId);
  }

  // Shuffle tiles
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  // Create board with padding
  const board = Array.from({ length: rows + 2 }, () =>
    Array(cols + 2).fill(-1)
  );

  let tileIndex = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      board[r][c] = tiles[tileIndex++];
    }
  }

  return board;
};

export const findPath = (board, p1, p2) => {
  if (p1.r === p2.r && p1.c === p2.c) return null;
  if (board[p1.r][p1.c] === -1 || board[p2.r][p2.c] === -1) return null;
  if (board[p1.r][p1.c] !== board[p2.r][p2.c]) return null;

  const rows = board.length;
  const cols = board[0].length;
  
  // Directions: Up, Right, Down, Left
  const dirs = [
    { dr: -1, dc: 0 },
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
  ];

  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const queue = [];

  queue.push({ r: p1.r, c: p1.c, segments: 0, path: [{ r: p1.r, c: p1.c }] });
  dist[p1.r][p1.c] = 0;

  while (queue.length > 0) {
    const curr = queue.shift();

    if (curr.segments >= 3) continue;

    for (const dir of dirs) {
      let r = curr.r;
      let c = curr.c;

      while (true) {
        r += dir.dr;
        c += dir.dc;

        if (r < 0 || r >= rows || c < 0 || c >= cols) break;

        if (r === p2.r && c === p2.c) {
          return [...curr.path, { r, c }];
        }

        if (board[r][c] !== -1) break;

        const nextSegments = curr.segments + 1;
        
        if (nextSegments < dist[r][c]) {
          dist[r][c] = nextSegments;
          queue.push({ r, c, segments: nextSegments, path: [...curr.path, { r, c }] });
        }
      }
    }
  }

  return null;
};

export const shuffleBoard = (board) => {
  const rows = board.length;
  const cols = board[0].length;
  const tiles = [];

  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (board[r][c] !== -1) {
        tiles.push(board[r][c]);
      }
    }
  }

  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  let tileIndex = 0;
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      if (board[r][c] !== -1) {
        board[r][c] = tiles[tileIndex++];
      }
    }
  }

  // Check if after shuffle there is any valid move. If not, we might need to shuffle again.
  // We'll leave that check to the game loop.
  return [...board]; // Return a new reference for React state
};

export const checkAnyMovesLeft = (board) => {
  const rows = board.length;
  const cols = board[0].length;
  
  const cellsByLogo = {};
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const logo = board[r][c];
      if (logo !== -1) {
        if (!cellsByLogo[logo]) cellsByLogo[logo] = [];
        cellsByLogo[logo].push({ r, c });
      }
    }
  }

  for (const logo in cellsByLogo) {
    const cells = cellsByLogo[logo];
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        if (findPath(board, cells[i], cells[j])) {
          return true; // Found at least one valid move
        }
      }
    }
  }

  return false; // No valid moves left
};
