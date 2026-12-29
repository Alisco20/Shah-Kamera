import { START_FEN } from "./constants.js";
import * as core from "./wasm/core.js";
export const newGame = (start = START_FEN) => ({
    fen: start,
    moves: "",
    start,
    lastMove: "",
    fromOpponent: false,
    times: []
});
export const makeUpdatePayload = (board, fromOpponent = false) => ({
    moves: board.moves,
    fen: board.fen,
    lastMove: board.lastMove,
    fromOpponent
});
// The times of the moves `moves` shares with the game, from the start
export const keptTimes = (game, moves) => Array.from(core.call(() => core.keptTimes(game.start, game.moves, Float64Array.from(game.times), moves)));
// Moves kept from before keep their times, so a move shown before it was confirmed is timed from when it was first
// seen. New moves are timed at `elapsed`, less how long ago each was seen (`ago`, ms, by index in the game),
// as a move the tracker corrects may have been played a few seconds before it was shown, and without `elapsed` the
// game is untimed.
export const updateTimes = (game, moves, elapsed, ago = []) => Array.from(core.call(() => core.updateTimes(game.start, game.moves, Float64Array.from(game.times), moves, elapsed, Float64Array.from(ago, (a) => a ?? Number.NaN))));
// Full PGN for export, with the seven standard tags plus any extra headers, and with times, the
// time each move took as a [%emt] comment
export const makePgn = (game, headers = {}) => {
    const entries = Object.entries(headers);
    return core.call(() => core.makePgn(game.start, game.moves, Float64Array.from(game.times ?? []), entries.map(([key]) => key), entries.map(([, value]) => value)));
};
//# sourceMappingURL=game.js.map