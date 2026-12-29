import { decodeMove, Position } from "../rules/position.js";
import * as core from "../wasm/core.js";
// A board the core made, for the constructor to take instead of making one
let adopted = null;
// A board the core made, kept as it is
export const wrapBoard = (board) => {
    adopted = board;
    return new GameBoard("");
};
// A game from its start position, keeping the moves played so they can be numbered and undone. It is held by the
// core: `position` and `history` are copies.
export class GameBoard {
    #board;
    #history = null;
    constructor(start) {
        const board = adopted;
        adopted = null;
        this.#board = board ?? core.call(() => new core.WasmGameBoard(start));
    }
    get start() {
        return this.#board.start();
    }
    get history() {
        if (this.#history === null) {
            const moves = this.#board.historyMoves();
            this.#history = this.#board.historySans().map((san, i) => ({ move: decodeMove(moves[i]), san }));
        }
        return this.#history;
    }
    get position() {
        return Position.wrap(this.#board.position());
    }
    get fen() {
        return this.#board.fen();
    }
    // The last move in UCI, or "" before any move
    get lastMove() {
        return this.#board.lastMove();
    }
    // Numbered SAN from the start position, e.g. "1... e5 2. Nf3"
    get moves() {
        return this.#board.moves();
    }
    // Each play returns the move, or null if it is not legal here
    playSan(san) {
        return this.#played(this.#board.playSan(san));
    }
    playUci(uci) {
        return this.#played(this.#board.playUci(uci));
    }
    undo() {
        this.#board.undo();
        this.#history = null;
    }
    #played(code) {
        if (code < 0) {
            return null;
        }
        this.#history = null;
        return decodeMove(code);
    }
}
// The board for a game's start position and moves (numbered SAN, as a Game keeps them)
export const makeBoard = (game) => wrapBoard(core.call(() => core.WasmGameBoard.makeBoard(game.moves, game.start)));
//# sourceMappingURL=board.js.map