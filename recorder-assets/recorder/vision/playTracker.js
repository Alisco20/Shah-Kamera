import * as core from "../wasm/core.js";
import { flatten, toBeamMove } from "./beamTracker.js";
// The operating point the core's built-in weights were tuned for
export const DEFAULT_PLAY_OPTIONS = { color: null, tau: 0.95, hold: 0 };
const colorCode = (color) => {
    if (color === null) {
        return -1;
    }
    return color === "white" ? 0 : 1;
};
/**
 * Learned streaming play-mode move tracker (SymmetricSquareScorer + dt, 5,357 params).
 * Runs a shared per-(square, class) GRU continuously across frames and scores all legal
 * moves with a piece-identity-invariant readout and leave-one-out competitor comparison.
 */
export class PlayTracker {
    #tracker;
    constructor(options = {}) {
        const opts = { ...DEFAULT_PLAY_OPTIONS, ...options };
        // The core has the weights built in
        this.#tracker = core.call(() => new core.WasmPlayTracker(colorCode(opts.color), opts.tau, opts.hold));
    }
    setColor(color) {
        this.#tracker.setColor(colorCode(color));
    }
    reset() {
        this.#tracker.reset();
    }
    update(update, now, game) {
        return toBeamMove(core.call(() => this.#tracker.update(flatten(update), now, game.start, game.moves)));
    }
}
//# sourceMappingURL=playTracker.js.map