import { Board, ROLES } from "./board.js";
import * as core from "../wasm/core.js";
export const emptySetup = () => ({
    board: Board.empty(),
    turn: "white",
    castling: 0,
    epSquare: undefined,
    halfmoves: 0,
    fullmoves: 1
});
// A move as the core takes it: from | to << 6 | (promotion's role + 1) << 12
export const encodeMove = (move) => 
// biome-ignore lint/suspicious/noBitwiseOperators: a move packs its squares and promotion into bits
move.from | (move.to << 6) | (move.promotion === undefined ? 0 : (ROLES.indexOf(move.promotion) + 1) << 12);
export const decodeMove = (code) => {
    // biome-ignore lint/suspicious/noBitwiseOperators: a move packs its squares and promotion into bits
    const move = { from: code & 63, to: (code >> 6) & 63 };
    // biome-ignore lint/suspicious/noBitwiseOperators: as above
    const promotion = code >> 12;
    if (promotion !== 0) {
        move.promotion = ROLES[promotion - 1];
    }
    return move;
};
const setupArgs = (setup) => [
    setup.board.squares,
    setup.turn === "white",
    setup.castling,
    setup.epSquare ?? -1,
    setup.halfmoves,
    setup.fullmoves
];
// The core's position, for the modules built on it
export let wasmOf;
// A standard chess position: the board, whose turn it is, castling rights, the en passant square and move counters.
// It is held by the core: the fields are read from it, and `board` is a copy.
export class Position {
    #pos;
    static {
        wasmOf = (pos) => pos.#pos;
    }
    constructor(pos) {
        this.#pos = pos;
    }
    static default() {
        return Position.fromFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    }
    // A position the core made, kept as it is
    static wrap(pos) {
        return new Position(pos);
    }
    // Why the setup is not a legal position, if it isn't
    static validate(setup) {
        return (core.WasmPosition.validate(...setupArgs(setup)) ?? null);
    }
    // The position, with castling rights and an en passant square the board can't have dropped. Throws an
    // IllegalSetupError if it is not a legal position.
    static fromSetup(setup) {
        return new Position(core.call(() => core.WasmPosition.fromSetup(...setupArgs(setup))));
    }
    static fromFen(fen) {
        return new Position(core.call(() => core.WasmPosition.fromFen(fen)));
    }
    get board() {
        return new Board(this.#pos.squares());
    }
    get turn() {
        return this.#pos.white() ? "white" : "black";
    }
    get castling() {
        return this.#pos.castling();
    }
    // The square a pawn passed over on the last move, whether or not it can be taken there
    get epSquare() {
        const ep = this.#pos.ep();
        return ep < 0 ? undefined : ep;
    }
    get halfmoves() {
        return this.#pos.halfmoves();
    }
    get fullmoves() {
        return this.#pos.fullmoves();
    }
    // The setup, with the en passant square only if a pawn can legally take there
    toSetup() {
        return {
            board: this.board,
            turn: this.turn,
            castling: this.castling,
            epSquare: this.legalEpSquare(),
            halfmoves: this.halfmoves,
            fullmoves: this.fullmoves
        };
    }
    fen() {
        return this.#pos.fen();
    }
    clone() {
        return new Position(this.#pos.copy());
    }
    isCheck() {
        return this.#pos.isCheck();
    }
    // Every legal move, by the square it is from, then the square it goes to (castling counts as going to the rook's
    // square), with promotions queen first
    legalMoves() {
        return Array.from(this.#pos.legalMoves(), decodeMove);
    }
    isLegal(move) {
        return this.#pos.isLegal(encodeMove(move));
    }
    // Plays a move. Throws if it is not legal.
    play(move) {
        core.call(() => this.#pos.play(encodeMove(move)));
    }
    isCheckmate() {
        return this.#pos.isCheckmate();
    }
    isStalemate() {
        return this.#pos.isStalemate();
    }
    // Neither side has the pieces to mate, even with the other's help
    isInsufficientMaterial() {
        return this.#pos.isInsufficientMaterial();
    }
    // The game's result, if it is over by checkmate, stalemate or insufficient material
    outcome() {
        const outcome = this.#pos.outcome();
        if (outcome < 0) {
            return undefined;
        }
        if (outcome === 0) {
            return { winner: undefined };
        }
        return { winner: outcome === 1 ? "white" : "black" };
    }
    legalEpSquare() {
        const ep = this.#pos.legalEpSquare();
        return ep < 0 ? undefined : ep;
    }
}
// Reads a FEN. Missing fields after the board take their usual values. Throws a FenError if it can't be read.
export const parseFen = (fen) => {
    const fields = core.call(() => core.parseFen(fen));
    return {
        board: new Board(Int8Array.from(fields.subarray(0, 64))),
        turn: fields[64] === 1 ? "white" : "black",
        castling: fields[65],
        epSquare: fields[66] < 0 ? undefined : fields[66],
        halfmoves: fields[67],
        fullmoves: fields[68]
    };
};
export const makeFen = (setup) => core.makeFen(...setupArgs(setup));
//# sourceMappingURL=position.js.map