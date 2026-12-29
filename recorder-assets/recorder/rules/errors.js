export class IllegalSetupError extends Error {
    reason;
    constructor(reason, options) {
        super(`Illegal position: ${reason}`, options);
        this.name = "IllegalSetupError";
        this.reason = reason;
    }
}
export class FenError extends Error {
    constructor(fen, options) {
        super(`Invalid FEN: ${fen}`, options);
        this.name = "FenError";
    }
}
//# sourceMappingURL=errors.js.map