import * as core from "../wasm/core.js";
export const ROLES = ["pawn", "knight", "bishop", "rook", "queen", "king"];
// A piece as a number: 0 for an empty square, 1-6 white pawn to king, 7-12 black pawn to king
export const pieceCode = (piece) => ROLES.indexOf(piece.role) + (piece.color === "white" ? 1 : 7);
// One shared object per piece, so reading the board never allocates
export const PIECES = [
    undefined,
    ...["white", "black"].flatMap((color) => ROLES.map((role) => Object.freeze({ role, color })))
];
export class Board {
    squares;
    constructor(squares = new Int8Array(64)) {
        this.squares = squares;
    }
    static empty() {
        return new Board();
    }
    get(square) {
        return PIECES[this.squares[square]];
    }
    has(square) {
        return this.squares[square] !== 0;
    }
    set(square, piece) {
        this.squares[square] = pieceCode(piece);
    }
    take(square) {
        const piece = this.get(square);
        this.squares[square] = 0;
        return piece;
    }
    clone() {
        return new Board(this.squares.slice());
    }
}
// The board part of a FEN, rank 8 first
export const makeBoardFen = (board) => core.makeBoardFen(board.squares);
export const parseBoardFen = (text) => {
    const squares = core.parseBoardFen(text);
    return squares === undefined ? undefined : new Board(squares);
};
//# sourceMappingURL=board.js.map