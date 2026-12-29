import * as core from "../wasm/core.js";
// Squares that must agree with a fit for it to count, of 64
export const MIN_INLIERS = 40;
// The most sigma (in squares) a fit may have to count. Passes 91% of whole frames with a board and 97% of crops of
// one, and 3% of images without one, as measured on the YunkerChess and ChessFlow test videos.
export const MAX_SIGMA = 0.6;
const flat = (rows) => Float64Array.from(rows.flat());
// The corners in the core's 8 numbers: x, y for each
const toCorners = (v) => [
    [v[0], v[1]],
    [v[2], v[3]],
    [v[4], v[5]],
    [v[6], v[7]]
];
// Whether the four corners make a convex shape, as a board seen by a camera does: each turn along them is the same way
export const convex = (corners) => core.convex(flat(corners));
// Whether a fit is surely of a board: most squares agree with it, the model is sure where they are, and it is the
// shape of one
export const goodFit = (fit) => fit !== null && core.goodFit(Float64Array.from([...fit.corners.flat(), fit.inliers, fit.sigma]));
// A point through a homography (3x3, rows)
export const project = (h, [x, y]) => {
    const [px, py] = core.project(flat(h), x, y);
    return [px, py];
};
// Fits the board to the model's square positions, (x, y, sigma) per square in FEN order in [0, 1] input coordinates,
// from a read of `rect` of the video (in video pixels). Null when no board can be fitted.
export const fitBoard = (positions, rect) => {
    const fit = core.fitBoard(positions, rect.x, rect.y, rect.width, rect.height);
    return fit === undefined ? null : { corners: toCorners(fit.subarray(0, 8)), inliers: fit[8], sigma: fit[9] };
};
// The rectangle around a board's corners
export const boundingBox = (corners) => {
    const [x, y, width, height] = core.boundingBox(flat(corners));
    return { x, y, width, height };
};
// Direction of rank 8 in video pixels, from the board's corners
export const boardDirection = (corners) => {
    const [x, y] = core.boardDirection(flat(corners));
    return [x, y];
};
//# sourceMappingURL=board.js.map