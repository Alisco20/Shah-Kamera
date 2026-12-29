import { wrapBoard } from "../chess/board.js";
import * as core from "../wasm/core.js";
// Tuned on the 95-game validation split and verified on the 78-game held-out test split (F2c):
// wider beam, larger margin, and no horizon cutoff keep the true line alive through brief occlusions.
export const DEFAULT_BEAM_OPTIONS = { width: 8, margin: 60 };
// A frame as the core takes it: 64 squares by 13 labels, flat
const frame = new Float64Array(64 * 13);
export const flatten = (update) => {
    for (let i = 0; i < 64; i++) {
        frame.set(update[i], 13 * i);
    }
    return frame;
};
export const toBeamMove = (tracked) => {
    if (tracked === undefined) {
        return null;
    }
    const board = wrapBoard(tracked.board());
    const times = Array.from(tracked.times(), (time) => (Number.isNaN(time) ? null : time));
    tracked.free();
    return { board, times };
};
// Calibration temperature is baked into the model weights (ChessCamResearch scripts/calibrate_temperature.py), so
// plain Bayes' rule (no tracker-side temperature, floor, or evidenceWeight) beats the earlier hand-tuned settings.
export const DEFAULT_BAYESIAN_OPTIONS = {
    moveChance: 0.01,
    threshold: 0.95,
    flipChance: 0.05
};
export class BeamTracker {
    #tracker;
    constructor(trackerOptions = {}, options = {}) {
        const beam = { ...DEFAULT_BEAM_OPTIONS, ...options };
        const bayes = { ...DEFAULT_BAYESIAN_OPTIONS, ...trackerOptions };
        this.#tracker = new core.WasmBeamTracker(bayes.moveChance, bayes.threshold, bayes.flipChance, beam.width, beam.margin);
    }
    // The histories kept, best first
    get histories() {
        const tracker = this.#tracker;
        return Array.from({ length: tracker.historyCount() }, (_, i) => ({
            sans: tracker.historySans(i),
            times: Array.from(tracker.historyTimes(i)),
            fen: tracker.historyFen(i),
            score: tracker.historyScore(i),
            greedy: tracker.historyGreedy(i) ?? null
        }));
    }
    // `update` is a 64x13 state in square order for one frame, `now` its time in ms, and `game` the game as it is
    // now. Returns the game to show, if it changed.
    update(update, now, game) {
        return toBeamMove(core.call(() => this.#tracker.update(flatten(update), now, game.start, game.moves)));
    }
}
//# sourceMappingURL=beamTracker.js.map