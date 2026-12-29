/* @ts-self-types="./chesscam_wasm.d.ts" */

/**
 * Finds the board and keeps a crop around it (`chesscam_core::autocrop`)
 */
export class WasmAutoCrop {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmAutoCropFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmautocrop_free(ptr, 0);
    }
    /**
     * A crop that starts by reading the whole frame
     */
    constructor() {
        const ret = wasm.wasmautocrop_new();
        this.__wbg_ptr = ret;
        WasmAutoCropFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * While looking for the board, a crop to read the frame again in, from a rough fit of the whole frame
     *
     * # Errors
     *
     * Throws if the fit isn't 10 numbers
     * @param {Float64Array | number[] | null | undefined} fit
     * @param {number} width
     * @param {number} height
     * @returns {Float64Array | undefined}
     */
    propose(fit, width, height) {
        const val2 = +width;
        const val3 = +height;
        var ptr0 = isLikeNone(fit) ? 0 : passArrayF64ToWasm0(fit, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmautocrop_propose(this.__wbg_ptr, ptr0, len0, val2, val3);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        let v4;
        if (ret[0] !== 0) {
            v4 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        }
        return v4;
    }
    /**
     * Starts looking for the board again
     */
    reset() {
        wasm.wasmautocrop_reset(this.__wbg_ptr);
    }
    /**
     * The crop as x, y, width, height, or nothing before a board is found
     * @returns {Float64Array | undefined}
     */
    roi() {
        const ret = wasm.wasmautocrop_roi(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        }
        return v1;
    }
    /**
     * Moves the crop for a read's fit; whether the read is of the board's crop with a good fit, and so to be used
     *
     * # Errors
     *
     * Throws if the fit isn't 10 numbers
     * @param {Float64Array | number[] | null | undefined} fit
     * @param {number} width
     * @param {number} height
     * @param {number} now
     * @returns {boolean}
     */
    update(fit, width, height, now) {
        const val2 = +width;
        const val3 = +height;
        const val4 = +now;
        var ptr0 = isLikeNone(fit) ? 0 : passArrayF64ToWasm0(fit, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmautocrop_update(this.__wbg_ptr, ptr0, len0, val2, val3, val4);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
}
if (Symbol.dispose) WasmAutoCrop.prototype[Symbol.dispose] = WasmAutoCrop.prototype.free;

/**
 * The tracker of every mode but play (`chesscam_core::beam`)
 */
export class WasmBeamTracker {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmBeamTrackerFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmbeamtracker_free(ptr, 0);
    }
    /**
     * How many histories are kept
     * @returns {number}
     */
    historyCount() {
        const ret = wasm.wasmbeamtracker_historyCount(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * The position after a history's moves, as FEN
     * @param {number} index
     * @returns {string}
     */
    historyFen(index) {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmbeamtracker_historyFen(this.__wbg_ptr, index);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The move a history shows provisionally in SAN, if any
     * @param {number} index
     * @returns {string | undefined}
     */
    historyGreedy(index) {
        const ret = wasm.wasmbeamtracker_historyGreedy(this.__wbg_ptr, index);
        let v1;
        if (ret[0] !== 0) {
            v1 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
    /**
     * A history's moves after the final ones in SAN, by its index, best first
     * @param {number} index
     * @returns {string[]}
     */
    historySans(index) {
        const ret = wasm.wasmbeamtracker_historySans(this.__wbg_ptr, index);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * A history's score, as a log-probability
     * @param {number} index
     * @returns {number}
     */
    historyScore(index) {
        const ret = wasm.wasmbeamtracker_historyScore(this.__wbg_ptr, index);
        return ret;
    }
    /**
     * When each of a history's moves was played, in ms
     * @param {number} index
     * @returns {Float64Array}
     */
    historyTimes(index) {
        const ret = wasm.wasmbeamtracker_historyTimes(this.__wbg_ptr, index);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * A tracker with the Bayesian trackers' settings and the beam's
     * @param {number} move_chance
     * @param {number} threshold
     * @param {number} flip_chance
     * @param {number} width
     * @param {number} margin
     */
    constructor(move_chance, threshold, flip_chance, width, margin) {
        const ret = wasm.wasmbeamtracker_new(move_chance, threshold, flip_chance, width, margin);
        this.__wbg_ptr = ret;
        WasmBeamTrackerFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * `update` is a 64x13 frame in square order, and the game is the app's: its start position and moves. Returns the
     * game to show, if it changed.
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, "illegal:<reason>" if it isn't a legal position, or an error if the
     * frame isn't 64x13 numbers
     * @param {Float64Array | number[]} update
     * @param {number} now
     * @param {string} start
     * @param {string} moves
     * @returns {WasmTracked | undefined}
     */
    update(update, now, start, moves) {
        const val4 = +now;
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passArrayF64ToWasm0(update, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passStringToWasm0(moves, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len2 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.wasmbeamtracker_update(this.__wbg_ptr, ptr0, len0, val4, ptr1, len1, ptr2, len2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] === 0 ? undefined : WasmTracked.__wrap(ret[0]);
    }
}
if (Symbol.dispose) WasmBeamTracker.prototype[Symbol.dispose] = WasmBeamTracker.prototype.free;

/**
 * A game from its start position, keeping the moves played so they can be numbered and undone
 */
export class WasmGameBoard {
    static __wrap(ptr) {
        const obj = Object.create(WasmGameBoard.prototype);
        obj.__wbg_ptr = ptr;
        WasmGameBoardFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmGameBoardFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmgameboard_free(ptr, 0);
    }
    /**
     * A copy, to play moves on
     * @returns {WasmGameBoard}
     */
    copy() {
        const ret = wasm.wasmgameboard_copy(this.__wbg_ptr);
        return WasmGameBoard.__wrap(ret);
    }
    /**
     * The position after the moves, as FEN
     * @returns {string}
     */
    fen() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmgameboard_fen(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The moves played, encoded
     * @returns {Uint32Array}
     */
    historyMoves() {
        const ret = wasm.wasmgameboard_historyMoves(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * The moves played, in SAN
     * @returns {string[]}
     */
    historySans() {
        const ret = wasm.wasmgameboard_historySans(this.__wbg_ptr);
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * The last move in UCI, or "" before any move
     * @returns {string}
     */
    lastMove() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmgameboard_lastMove(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The board for a start position and numbered SAN, skipping moves that are not legal
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
     * @param {string} moves
     * @param {string} start
     * @returns {WasmGameBoard}
     */
    static makeBoard(moves, start) {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(moves, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.wasmgameboard_makeBoard(ptr0, len0, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmGameBoard.__wrap(ret[0]);
    }
    /**
     * The last one or two moves, numbered, e.g. "3...Nc6 4.Bb5"
     * @returns {string}
     */
    moveText() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmgameboard_moveText(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Numbered SAN from the start position, e.g. "1... e5 2. Nf3"
     * @returns {string}
     */
    moves() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmgameboard_moves(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * A game with no moves yet from a FEN
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
     * @param {string} start
     */
    constructor(start) {
        const ptr0 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmgameboard_new(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmGameBoardFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * The move played, or -1 if the SAN is not legal here
     * @param {string} san
     * @returns {number}
     */
    playSan(san) {
        const ptr0 = passStringToWasm0(san, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmgameboard_playSan(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    /**
     * The move played, or -1 if the UCI is not legal here
     * @param {string} uci
     * @returns {number}
     */
    playUci(uci) {
        const ptr0 = passStringToWasm0(uci, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmgameboard_playUci(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    /**
     * The position after the moves
     * @returns {WasmPosition}
     */
    position() {
        const ret = wasm.wasmgameboard_position(this.__wbg_ptr);
        return WasmPosition.__wrap(ret);
    }
    /**
     * The start position, as FEN
     * @returns {string}
     */
    start() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmgameboard_start(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Takes back the last move, if any
     */
    undo() {
        wasm.wasmgameboard_undo(this.__wbg_ptr);
    }
}
if (Symbol.dispose) WasmGameBoard.prototype[Symbol.dispose] = WasmGameBoard.prototype.free;

/**
 * Play mode's tracker (`chesscam_core::play`)
 */
export class WasmPlayTracker {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmPlayTrackerFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmplaytracker_free(ptr, 0);
    }
    /**
     * `color` 0 for White, 1 for Black, -1 for whichever side is to move; with the built-in weights
     *
     * # Errors
     *
     * Throws a message if the built-in weights don't fit the network, which tests/session.rs rules out
     * @param {number} color
     * @param {number} tau
     * @param {number} hold
     */
    constructor(color, tau, hold) {
        const ret = wasm.wasmplaytracker_new(color, tau, hold);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmPlayTrackerFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Forgets every frame, and looks for a move in the game afresh
     */
    reset() {
        wasm.wasmplaytracker_reset(this.__wbg_ptr);
    }
    /**
     * The side the user plays: 0 for White, 1 for Black, -1 for whichever side is to move
     * @param {number} color
     */
    setColor(color) {
        wasm.wasmplaytracker_setColor(this.__wbg_ptr, color);
    }
    /**
     * The weights' tensors, in the order the constructor takes them
     * @returns {string[]}
     */
    static tensorNames() {
        const ret = wasm.wasmplaytracker_tensorNames();
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * `update` is a 64x13 frame in square order, and the game is the app's: its start position and moves. Returns the
     * game with the user's move, once the tracker is sure of it.
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, "illegal:<reason>" if it isn't a legal position, or an error if the
     * frame isn't 64x13 numbers
     * @param {Float64Array | number[]} update
     * @param {number} now
     * @param {string} start
     * @param {string} moves
     * @returns {WasmTracked | undefined}
     */
    update(update, now, start, moves) {
        const val4 = +now;
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passArrayF64ToWasm0(update, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passStringToWasm0(moves, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len2 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.wasmplaytracker_update(this.__wbg_ptr, ptr0, len0, val4, ptr1, len1, ptr2, len2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] === 0 ? undefined : WasmTracked.__wrap(ret[0]);
    }
}
if (Symbol.dispose) WasmPlayTracker.prototype[Symbol.dispose] = WasmPlayTracker.prototype.free;

/**
 * A legal position
 */
export class WasmPosition {
    static __wrap(ptr) {
        const obj = Object.create(WasmPosition.prototype);
        obj.__wbg_ptr = ptr;
        WasmPositionFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmPositionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmposition_free(ptr, 0);
    }
    /**
     * The castling rights: 1 white king's side, 2 white queen's side, 4 black king's side, 8 black queen's side
     * @returns {number}
     */
    castling() {
        const ret = wasm.wasmposition_castling(this.__wbg_ptr);
        return ret;
    }
    /**
     * A copy, to play moves on
     * @returns {WasmPosition}
     */
    copy() {
        const ret = wasm.wasmposition_copy(this.__wbg_ptr);
        return WasmPosition.__wrap(ret);
    }
    /**
     * The square a pawn passed over on the last move, or -1
     * @returns {number}
     */
    ep() {
        const ret = wasm.wasmposition_ep(this.__wbg_ptr);
        return ret;
    }
    /**
     * The position as FEN, with the en passant square only if a pawn can legally take there
     * @returns {string}
     */
    fen() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmposition_fen(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The position a FEN gives
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
     * @param {string} fen
     * @returns {WasmPosition}
     */
    static fromFen(fen) {
        const ptr0 = passStringToWasm0(fen, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmposition_fromFen(ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmPosition.__wrap(ret[0]);
    }
    /**
     * The position a FEN's fields give (as `parseFen` gives them, but the board as an `Int8Array`)
     *
     * # Errors
     *
     * Throws "illegal:<reason>" if they aren't a legal position, or a message if the board isn't 64 squares
     * @param {Int8Array | number[]} squares
     * @param {boolean} white
     * @param {number} castling
     * @param {number} ep
     * @param {number} halfmoves
     * @param {number} fullmoves
     * @returns {WasmPosition}
     */
    static fromSetup(squares, white, castling, ep, halfmoves, fullmoves) {
        const val2 = +white;
        const val3 = +castling;
        const val4 = +ep;
        const val5 = +halfmoves;
        const val6 = +fullmoves;
        const ptr0 = passArray8ToWasm0(squares, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmposition_fromSetup(ptr0, len0, val2, val3, val4, val5, val6);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmPosition.__wrap(ret[0]);
    }
    /**
     * The number of the move, from 1
     * @returns {number}
     */
    fullmoves() {
        const ret = wasm.wasmposition_fullmoves(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Moves since the last capture or pawn move
     * @returns {number}
     */
    halfmoves() {
        const ret = wasm.wasmposition_halfmoves(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * Whether the side to move is in check
     * @returns {boolean}
     */
    isCheck() {
        const ret = wasm.wasmposition_isCheck(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Whether the side to move is checkmated
     * @returns {boolean}
     */
    isCheckmate() {
        const ret = wasm.wasmposition_isCheckmate(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Whether neither side has the pieces to mate
     * @returns {boolean}
     */
    isInsufficientMaterial() {
        const ret = wasm.wasmposition_isInsufficientMaterial(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Whether an encoded move is legal here
     * @param {number} mv
     * @returns {boolean}
     */
    isLegal(mv) {
        const ret = wasm.wasmposition_isLegal(this.__wbg_ptr, mv);
        return ret !== 0;
    }
    /**
     * Whether the side to move is stalemated
     * @returns {boolean}
     */
    isStalemate() {
        const ret = wasm.wasmposition_isStalemate(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * What makes positions the same for repetition: the board, the side to move, castling and en passant
     * @returns {string}
     */
    key() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmposition_key(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The en passant square if a pawn can legally take there, or -1
     * @returns {number}
     */
    legalEpSquare() {
        const ret = wasm.wasmposition_legalEpSquare(this.__wbg_ptr);
        return ret;
    }
    /**
     * Every legal move, encoded, by the square it is from
     * @returns {Uint32Array}
     */
    legalMoves() {
        const ret = wasm.wasmposition_legalMoves(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * The SAN of a legal move
     *
     * # Errors
     *
     * Throws a message for a move that isn't legal here
     * @param {number} mv
     * @returns {string}
     */
    makeSan(mv) {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.wasmposition_makeSan(this.__wbg_ptr, mv);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    /**
     * -1 while the game goes on, 0 for a draw, 1 if White won, 2 if Black did
     * @returns {number}
     */
    outcome() {
        const ret = wasm.wasmposition_outcome(this.__wbg_ptr);
        return ret;
    }
    /**
     * The move, or -1 if the SAN names no legal move, or more than one
     * @param {string} text
     * @returns {number}
     */
    parseSan(text) {
        const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmposition_parseSan(this.__wbg_ptr, ptr0, len0);
        return ret;
    }
    /**
     * Plays a legal move
     *
     * # Errors
     *
     * Throws a message for a move that isn't legal here
     * @param {number} mv
     */
    play(mv) {
        const ret = wasm.wasmposition_play(this.__wbg_ptr, mv);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Each square's piece code, a1 to h8
     * @returns {Int8Array}
     */
    squares() {
        const ret = wasm.wasmposition_squares(this.__wbg_ptr);
        var v1 = getArrayI8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * Why the setup is not a legal position, if it isn't
     *
     * # Errors
     *
     * Throws a message if the board isn't 64 squares
     * @param {Int8Array | number[]} squares
     * @param {boolean} white
     * @param {number} castling
     * @param {number} ep
     * @param {number} halfmoves
     * @param {number} fullmoves
     * @returns {string | undefined}
     */
    static validate(squares, white, castling, ep, halfmoves, fullmoves) {
        const val2 = +white;
        const val3 = +castling;
        const val4 = +ep;
        const val5 = +halfmoves;
        const val6 = +fullmoves;
        const ptr0 = passArray8ToWasm0(squares, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmposition_validate(ptr0, len0, val2, val3, val4, val5, val6);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        let v7;
        if (ret[0] !== 0) {
            v7 = getStringFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v7;
    }
    /**
     * Whether White is to move
     * @returns {boolean}
     */
    white() {
        const ret = wasm.wasmposition_white(this.__wbg_ptr);
        return ret !== 0;
    }
}
if (Symbol.dispose) WasmPosition.prototype[Symbol.dispose] = WasmPosition.prototype.free;

/**
 * The recorder's per-frame logic (`chesscam_core::session`); the page runs the loop and the model
 */
export class WasmSession {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmSessionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmsession_free(ptr, 0);
    }
    /**
     * The region to read, as x, y, width, height; nothing for the whole frame
     * @returns {Float64Array | undefined}
     */
    crop() {
        const ret = wasm.wasmsession_crop(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        }
        return v1;
    }
    /**
     * The epoch, as a u32 so it crosses as a number
     * @returns {number}
     */
    epoch() {
        const ret = wasm.wasmsession_epoch(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * The game's position, as FEN
     * @returns {string}
     */
    gameFen() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmsession_gameFen(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * Whether the game's last move came from outside the board
     * @returns {boolean}
     */
    gameFromOpponent() {
        const ret = wasm.wasmsession_gameFromOpponent(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * The game's last move in UCI, or ""
     * @returns {string}
     */
    gameLastMove() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmsession_gameLastMove(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The game's moves, as numbered SAN
     * @returns {string}
     */
    gameMoves() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmsession_gameMoves(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The game's start position, as FEN
     * @returns {string}
     */
    gameStart() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.wasmsession_gameStart(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * For a timed game, the ms since recording started at each move
     * @returns {Float64Array}
     */
    gameTimes() {
        const ret = wasm.wasmsession_gameTimes(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
    /**
     * `color` 0 for White, 1 for Black, -1 for whichever side is to move; `roi` x, y, width, height
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
     * @param {string} start
     * @param {boolean} timed
     * @param {boolean} play
     * @param {number} color
     * @param {boolean} locates
     * @param {Float64Array | number[] | null} [roi]
     */
    constructor(start, timed, play, color, locates, roi) {
        const val3 = +timed;
        const val4 = +play;
        const val5 = +color;
        const val6 = +locates;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = isLikeNone(roi) ? 0 : passArrayF64ToWasm0(roi, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.wasmsession_new(ptr0, len0, val3, val4, val5, val6, ptr1, len1);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WasmSessionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * A read: the 64x13 frame in square order, rank 8's direction (x, y) and the board's fit (as fitBoard gives it),
     * if the model gave them
     *
     * # Errors
     *
     * Throws if the frame isn't 64x13 numbers, the direction 2 or the fit 10
     * @param {number} epoch
     * @param {Float64Array | number[]} update
     * @param {Float64Array | number[] | null | undefined} direction
     * @param {Float64Array | number[] | null | undefined} fit
     * @param {number} width
     * @param {number} height
     * @returns {WasmStep}
     */
    onRead(epoch, update, direction, fit, width, height) {
        const val4 = +epoch;
        const val5 = +width;
        const val6 = +height;
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passArrayF64ToWasm0(update, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = isLikeNone(direction) ? 0 : passArrayF64ToWasm0(direction, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = isLikeNone(fit) ? 0 : passArrayF64ToWasm0(fit, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.wasmsession_onRead(this.__wbg_ptr, val4, ptr0, len0, ptr1, len1, ptr2, len2, val5, val6);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmStep.__wrap(ret[0]);
    }
    /**
     * The read a step that reads again asked for, in place of the first read
     *
     * # Errors
     *
     * Throws if the frame isn't 64x13 numbers, the direction 2 or the fit 10
     * @param {number} epoch
     * @param {Float64Array | number[]} update
     * @param {Float64Array | number[] | null | undefined} direction
     * @param {Float64Array | number[] | null | undefined} fit
     * @param {number} width
     * @param {number} height
     * @returns {WasmStep}
     */
    onReread(epoch, update, direction, fit, width, height) {
        const val4 = +epoch;
        const val5 = +width;
        const val6 = +height;
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passArrayF64ToWasm0(update, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = isLikeNone(direction) ? 0 : passArrayF64ToWasm0(direction, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = isLikeNone(fit) ? 0 : passArrayF64ToWasm0(fit, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 8, 8); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 8, 8); }
            throw e;
        }
        const ret = wasm.wasmsession_onReread(this.__wbg_ptr, val4, ptr0, len0, ptr1, len1, ptr2, len2, val5, val6);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return WasmStep.__wrap(ret[0]);
    }
    /**
     * Stops reading the board until `start()`
     */
    pause() {
        wasm.wasmsession_pause(this.__wbg_ptr);
    }
    /**
     * The game so far as PGN, with the headers `keys` and `values`
     * @param {string[]} keys
     * @param {string[]} values
     * @returns {string}
     */
    pgn(keys, values) {
        let deferred3_0;
        let deferred3_1;
        try {
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passArrayJsValueToWasm0(keys, wasm.__wbindgen_malloc);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passArrayJsValueToWasm0(values, wasm.__wbindgen_malloc);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__externref_drop_slice(ptr1, len1); wasm.__wbindgen_free(ptr1, len1 * 4, 4); }
                if (ptr0) { wasm.__externref_drop_slice(ptr0, len0); wasm.__wbindgen_free(ptr0, len0 * 4, 4); }
                throw e;
            }
            const ret = wasm.wasmsession_pgn(this.__wbg_ptr, ptr0, len0, ptr1, len1);
            deferred3_0 = ret[0];
            deferred3_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    /**
     * Whether it is reading the board, rather than paused
     * @returns {boolean}
     */
    playing() {
        const ret = wasm.wasmsession_playing(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Looks for the board afresh; whether the crop was dropped (to report as null)
     * @returns {boolean}
     */
    resetCrop() {
        const ret = wasm.wasmsession_resetCrop(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Starts a new game, and the tracker afresh, from `start` or the game's start position
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
     * @param {string | null} [start]
     */
    reset(start) {
        var ptr0 = isLikeNone(start) ? 0 : passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmsession_reset(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * The side the user plays: 0 for White, 1 for Black, -1 for whichever side is to move
     * @param {number} color
     */
    setColor(color) {
        wasm.wasmsession_setColor(this.__wbg_ptr, color);
    }
    /**
     * Changes the game other than by the board; whether it changed
     *
     * # Errors
     *
     * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
     * @param {string} moves
     * @param {string | null | undefined} start
     * @param {boolean} from_opponent
     * @param {Float64Array | number[] | null} [times]
     * @returns {boolean}
     */
    setGame(moves, start, from_opponent, times) {
        const val4 = +from_opponent;
        let ptr0, len0, ptr1, len1, ptr2, len2;
        try {
            ptr0 = passStringToWasm0(moves, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = isLikeNone(start) ? 0 : passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = isLikeNone(times) ? 0 : passArrayF64ToWasm0(times, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.wasmsession_setGame(this.__wbg_ptr, ptr0, len0, ptr1, len1, val4, ptr2, len2);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
    /**
     * The board's region as x, y, width, height, or nothing to find it; whether the crop was dropped
     *
     * # Errors
     *
     * Throws if the region isn't 4 numbers
     * @param {Float64Array | number[] | null} [roi]
     * @returns {boolean}
     */
    setRoi(roi) {
        var ptr0 = isLikeNone(roi) ? 0 : passArrayF64ToWasm0(roi, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.wasmsession_setRoi(this.__wbg_ptr, ptr0, len0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return ret[0] !== 0;
    }
    /**
     * Starts or resumes reading the board
     */
    start() {
        wasm.wasmsession_start(this.__wbg_ptr);
    }
    /**
     * Moves the play clock on to `now` (ms), at `rate` times real time
     * @param {number} now
     * @param {number} rate
     */
    tick(now, rate) {
        wasm.wasmsession_tick(this.__wbg_ptr, now, rate);
    }
}
if (Symbol.dispose) WasmSession.prototype[Symbol.dispose] = WasmSession.prototype.free;

/**
 * What became of a read: `kind` 0 dropped (stale or paused), 1 read again in `readAgain()`, 2 not finite, 3 taken.
 *
 * A taken read says what changed, in the order to report it: the crop, the board's orientation, then the game.
 */
export class WasmStep {
    static __wrap(ptr) {
        const obj = Object.create(WasmStep.prototype);
        obj.__wbg_ptr = ptr;
        WasmStepFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmStepFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmstep_free(ptr, 0);
    }
    /**
     * Whether the game changed
     * @returns {boolean}
     */
    gameChanged() {
        const ret = wasm.wasmstep_gameChanged(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 0 dropped, 1 read again, 2 not finite, 3 taken
     * @returns {number}
     */
    kind() {
        const ret = wasm.wasmstep_kind(this.__wbg_ptr);
        return ret;
    }
    /**
     * The board's corners, if its orientation changed
     * @returns {string[] | undefined}
     */
    orientation() {
        const ret = wasm.wasmstep_orientation(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
            wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        }
        return v1;
    }
    /**
     * The region to read the frame again in, as x, y, width, height
     * @returns {Float64Array | undefined}
     */
    readAgain() {
        const ret = wasm.wasmstep_readAgain(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        }
        return v1;
    }
    /**
     * Whether the crop changed
     * @returns {boolean}
     */
    roiChanged() {
        const ret = wasm.wasmstep_roiChanged(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * The new crop, if it changed to one
     * @returns {Float64Array | undefined}
     */
    roi() {
        const ret = wasm.wasmstep_roi(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        }
        return v1;
    }
}
if (Symbol.dispose) WasmStep.prototype[Symbol.dispose] = WasmStep.prototype.free;

/**
 * What a tracker shows: the game, and when each move was played in ms (NaN for none)
 */
export class WasmTracked {
    static __wrap(ptr) {
        const obj = Object.create(WasmTracked.prototype);
        obj.__wbg_ptr = ptr;
        WasmTrackedFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WasmTrackedFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_wasmtracked_free(ptr, 0);
    }
    /**
     * The game
     * @returns {WasmGameBoard}
     */
    board() {
        const ret = wasm.wasmtracked_board(this.__wbg_ptr);
        return WasmGameBoard.__wrap(ret);
    }
    /**
     * When each move was played, in ms, NaN for none
     * @returns {Float64Array}
     */
    times() {
        const ret = wasm.wasmtracked_times(this.__wbg_ptr);
        var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
        return v1;
    }
}
if (Symbol.dispose) WasmTracked.prototype[Symbol.dispose] = WasmTracked.prototype.free;

/**
 * The direction of rank 8 from a board's corners, as x, y
 *
 * # Errors
 *
 * Throws if the corners aren't 8 numbers
 * @param {Float64Array | number[]} corners
 * @returns {Float64Array}
 */
export function boardDirection(corners) {
    const ptr0 = passArrayF64ToWasm0(corners, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.boardDirection(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v2;
}

/**
 * The rectangle around four corners, as x, y, width, height
 *
 * # Errors
 *
 * Throws if the corners aren't 8 numbers
 * @param {Float64Array | number[]} corners
 * @returns {Float64Array}
 */
export function boundingBox(corners) {
    const ptr0 = passArrayF64ToWasm0(corners, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.boundingBox(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v2;
}

/**
 * Whether four corners, as x, y pairs, make a convex shape
 *
 * # Errors
 *
 * Throws if the corners aren't 8 numbers
 * @param {Float64Array | number[]} corners
 * @returns {boolean}
 */
export function convex(corners) {
    const ptr0 = passArrayF64ToWasm0(corners, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.convex(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return ret[0] !== 0;
}

/**
 * The crop's padding (PAD, `TOP_WIDTH_PAD`) and how long a board may go unseen before it counts as lost (`LOST_MS`)
 * @returns {Float64Array}
 */
export function cropSettings() {
    const ret = wasm.cropSettings();
    var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v1;
}

/**
 * Play mode's built-in weights, end to end in `tensorNames()` order, to check against src/test/playWeights.ts
 * @returns {Float32Array}
 */
export function defaultPlayWeights() {
    const ret = wasm.defaultPlayWeights();
    var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * The board fitted to the model's square positions for a read of a region of the video, as 10 numbers: the corners
 * a8, h8, h1, a1 as x, y pairs, then inliers and sigma
 * @param {Float32Array | number[]} positions
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @returns {Float64Array | undefined}
 */
export function fitBoard(positions, x, y, width, height) {
    const val2 = +x;
    const val3 = +y;
    const val4 = +width;
    const val5 = +height;
    const ptr0 = passArrayF32ToWasm0(positions, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.fitBoard(ptr0, len0, val2, val3, val4, val5);
    let v6;
    if (ret[0] !== 0) {
        v6 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    }
    return v6;
}

/**
 * The square names of the region's corners, clockwise from the top left, for a direction of rank 8
 * @param {number} x
 * @param {number} y
 * @returns {string[]}
 */
export function getOrientation(x, y) {
    const ret = wasm.getOrientation(x, y);
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
}

/**
 * Whether a fit (as `fitBoard` gives it) is surely of a board
 *
 * # Errors
 *
 * Throws if the fit isn't 10 numbers
 * @param {Float64Array | number[]} fit
 * @returns {boolean}
 */
export function goodFit(fit) {
    const ptr0 = passArrayF64ToWasm0(fit, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.goodFit(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return ret[0] !== 0;
}

/**
 * The times of the moves `after` shares with the game (`before`, timed by `times`), from the start
 *
 * # Errors
 *
 * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
 * @param {string} start
 * @param {string} before
 * @param {Float64Array | number[]} times
 * @param {string} after
 * @returns {Float64Array}
 */
export function keptTimes(start, before, times, after) {
    let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
    try {
        ptr0 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(before, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
        ptr2 = passArrayF64ToWasm0(times, wasm.__wbindgen_malloc);
        len2 = WASM_VECTOR_LEN;
        ptr3 = passStringToWasm0(after, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len3 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 1, 1); }
        if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.keptTimes(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v5 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v5;
}

/**
 * The kings' squares (black, white) with the highest combined score
 * @param {Float64Array | number[]} state
 * @returns {Uint32Array}
 */
export function kingSquares(state) {
    const ptr0 = passArrayF64ToWasm0(state, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.kingSquares(ptr0, len0);
    var v2 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v2;
}

/**
 * The board part of a FEN, rank 8 first
 *
 * # Errors
 *
 * Throws a message if the board isn't 64 squares
 * @param {Int8Array | number[]} squares
 * @returns {string}
 */
export function makeBoardFen(squares) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passArray8ToWasm0(squares, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.makeBoardFen(ptr0, len0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Seconds as H:MM:SS, for [%emt] and [%clk]
 * @param {number} seconds
 * @returns {string}
 */
export function makeClock(seconds) {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.makeClock(seconds);
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * The FEN of a setup's fields, as `parseFen` gives them but the board as an `Int8Array`
 *
 * # Errors
 *
 * Throws a message if the board isn't 64 squares
 * @param {Int8Array | number[]} squares
 * @param {boolean} white
 * @param {number} castling
 * @param {number} ep
 * @param {number} halfmoves
 * @param {number} fullmoves
 * @returns {string}
 */
export function makeFen(squares, white, castling, ep, halfmoves, fullmoves) {
    let deferred8_0;
    let deferred8_1;
    try {
        const val2 = +white;
        const val3 = +castling;
        const val4 = +ep;
        const val5 = +halfmoves;
        const val6 = +fullmoves;
        const ptr0 = passArray8ToWasm0(squares, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.makeFen(ptr0, len0, val2, val3, val4, val5, val6);
        var ptr7 = ret[0];
        var len7 = ret[1];
        if (ret[3]) {
            ptr7 = 0; len7 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred8_0 = ptr7;
        deferred8_1 = len7;
        return getStringFromWasm0(ptr7, len7);
    } finally {
        wasm.__wbindgen_free(deferred8_0, deferred8_1, 1);
    }
}

/**
 * Full PGN for export, with the seven standard tags plus the headers `keys` and `values`, and with each move's time
 *
 * # Errors
 *
 * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
 * @param {string} start
 * @param {string} moves
 * @param {Float64Array | number[]} times
 * @param {string[]} keys
 * @param {string[]} values
 * @returns {string}
 */
export function makePgn(start, moves, times, keys, values) {
    let deferred7_0;
    let deferred7_1;
    try {
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4;
        try {
            ptr0 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(moves, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArrayF64ToWasm0(times, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArrayJsValueToWasm0(keys, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
            ptr4 = passArrayJsValueToWasm0(values, wasm.__wbindgen_malloc);
            len4 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr4) { wasm.__externref_drop_slice(ptr4, len4); wasm.__wbindgen_free(ptr4, len4 * 4, 4); }
            if (ptr3) { wasm.__externref_drop_slice(ptr3, len3); wasm.__wbindgen_free(ptr3, len3 * 4, 4); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.makePgn(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4);
        var ptr6 = ret[0];
        var len6 = ret[1];
        if (ret[3]) {
            ptr6 = 0; len6 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred7_0 = ptr6;
        deferred7_1 = len6;
        return getStringFromWasm0(ptr6, len6);
    } finally {
        wasm.__wbindgen_free(deferred7_0, deferred7_1, 1);
    }
}

/**
 * An encoded move in UCI
 * @param {number} mv
 * @returns {string}
 */
export function makeUci(mv) {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.makeUci(mv);
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * A box padded by `pad` of its size on every side, and above by at least `top_width_pad` of its width
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {number} pad
 * @param {number} top_width_pad
 * @returns {Float64Array}
 */
export function padBox(x, y, width, height, pad, top_width_pad) {
    const ret = wasm.padBox(x, y, width, height, pad, top_width_pad);
    var v1 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v1;
}

/**
 * The piece codes the board part of a FEN gives, a1 to h8, or nothing if it can't be read
 * @param {string} text
 * @returns {Int8Array | undefined}
 */
export function parseBoardFen(text) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.parseBoardFen(ptr0, len0);
    let v2;
    if (ret[0] !== 0) {
        v2 = getArrayI8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    }
    return v2;
}

/**
 * A FEN's fields: the 64 squares, then turn (1 for White), castling, en passant square (-1 for none), halfmoves and
 * fullmoves
 *
 * # Errors
 *
 * Throws "fen:<fen>" if the FEN can't be read
 * @param {string} fen
 * @returns {Float64Array}
 */
export function parseFen(fen) {
    const ptr0 = passStringToWasm0(fen, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.parseFen(ptr0, len0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v2;
}

/**
 * The SAN in PGN move text, without numbers, comments or the result
 * @param {string} text
 * @returns {string[]}
 */
export function parseMoveText(text) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.parseMoveText(ptr0, len0);
    var v2 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v2;
}

/**
 * The move, or -1 if the text isn't UCI
 * @param {string} text
 * @returns {number}
 */
export function parseUci(text) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.parseUci(ptr0, len0);
    return ret;
}

/**
 * A point mapped by a homography, given as its 9 entries row by row
 * @param {Float64Array | number[]} h
 * @param {number} x
 * @param {number} y
 * @returns {Float64Array}
 */
export function project(h, x, y) {
    const val2 = +x;
    const val3 = +y;
    const ptr0 = passArrayF64ToWasm0(h, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.project(ptr0, len0, val2, val3);
    var v4 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v4;
}

/**
 * The most likely board for a 64x13 state, with exactly one king per side, as piece codes
 * @param {Float64Array | number[]} state
 * @returns {Int8Array}
 */
export function stateToBoard(state) {
    const ptr0 = passArrayF64ToWasm0(state, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.stateToBoard(ptr0, len0);
    var v2 = getArrayI8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * The direction of rank 8 in video pixels, from the attention centroids in FEN order
 * @param {Float32Array | number[]} centroids
 * @param {number} width
 * @param {number} height
 * @returns {Float64Array}
 */
export function toDirection(centroids, width, height) {
    const val2 = +width;
    const val3 = +height;
    const ptr0 = passArrayF32ToWasm0(centroids, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.toDirection(ptr0, len0, val2, val3);
    var v4 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v4;
}

/**
 * The model's probabilities, in FEN order, as a 64x13 frame in square order
 * @param {Float32Array | number[]} probs
 * @returns {Float64Array}
 */
export function toUpdate(probs) {
    const ptr0 = passArrayF32ToWasm0(probs, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.toUpdate(ptr0, len0);
    var v2 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v2;
}

/**
 * The times of the moves of `after`, given those of the game `before` (see `chesscam_core::game::update_times`).
 * `ago` has NaN where a move has no time.
 *
 * # Errors
 *
 * Throws "fen:<fen>" if the FEN can't be read, or "illegal:<reason>" if it isn't a legal position
 * @param {string} start
 * @param {string} before
 * @param {Float64Array | number[]} times
 * @param {string} after
 * @param {number | null | undefined} elapsed
 * @param {Float64Array | number[]} ago
 * @returns {Float64Array}
 */
export function updateTimes(start, before, times, after, elapsed, ago) {
    const val6 = +(isLikeNone(elapsed) ? 0 : elapsed);
    let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4;
    try {
        ptr0 = passStringToWasm0(start, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(before, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
        ptr2 = passArrayF64ToWasm0(times, wasm.__wbindgen_malloc);
        len2 = WASM_VECTOR_LEN;
        ptr3 = passStringToWasm0(after, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len3 = WASM_VECTOR_LEN;
        ptr4 = passArrayF64ToWasm0(ago, wasm.__wbindgen_malloc);
        len4 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr4) { wasm.__wbindgen_free(ptr4, len4 * 8, 8); }
        if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 1, 1); }
        if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 8, 8); }
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.updateTimes(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, !isLikeNone(elapsed), val6, ptr4, len4);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v7 = getArrayF64FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 8, 8);
    return v7;
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./chesscam_wasm_bg.js": import0,
    };
}

const WasmAutoCropFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmautocrop_free(ptr, 1));
const WasmBeamTrackerFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmbeamtracker_free(ptr, 1));
const WasmGameBoardFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmgameboard_free(ptr, 1));
const WasmPlayTrackerFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmplaytracker_free(ptr, 1));
const WasmPositionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmposition_free(ptr, 1));
const WasmSessionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmsession_free(ptr, 1));
const WasmStepFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmstep_free(ptr, 1));
const WasmTrackedFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_wasmtracked_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

function getArrayF64FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat64ArrayMemory0().subarray(ptr / 8, ptr / 8 + len);
}

function getArrayI8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getInt8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayU32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

let cachedInt8ArrayMemory0 = null;
function getInt8ArrayMemory0() {
    if (cachedInt8ArrayMemory0 === null || cachedInt8ArrayMemory0.byteLength === 0) {
        cachedInt8ArrayMemory0 = new Int8Array(wasm.memory.buffer);
    }
    return cachedInt8ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayJsValueToWasm0(array, malloc) {
    const ptr = malloc(array.length * 4, 4) >>> 0;
    for (let i = 0; i < array.length; i++) {
        const add = addToExternrefTable0(array[i]);
        getDataViewMemory0().setUint32(ptr + 4 * i, add, true);
    }
    WASM_VECTOR_LEN = array.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat32ArrayMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedInt8ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }


    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
