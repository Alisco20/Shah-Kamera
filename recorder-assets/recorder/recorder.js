// biome-ignore-all lint/style/noExcessiveLinesPerFile: the recorder's options, loop and API belong together
import { START_FEN } from "./constants.js";
import { toRecorderError } from "./errors.js";
import { makePgn } from "./game.js";
import { flatten } from "./vision/beamTracker.js";
import { videoReady } from "./vision/video.js";
import * as core from "./wasm/core.js";
// How often the FPS reported updates, in ms
const FPS_INTERVAL = 1000;
// Detections per second of video, to spare the CPU and battery. Faster playback scales it, e.g. 16 FPS at 4x.
const DEFAULT_MAX_FPS = 4;
// Waits between loop ticks, in ms, when no detection is due sooner, about as often as animation frames
const TICK_MS = 16;
// Ticks the loop from a worker's timer: a hidden page gets no animation frames and its own timers are throttled to
// once a second, but a worker's timers are not, so recording carries on while the tab is in the background
const createTicker = (onTick) => {
    const url = URL.createObjectURL(new Blob(["onmessage = (event) => setTimeout(() => postMessage(0), event.data)"]));
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = onTick;
    return {
        after: (ms) => worker.postMessage(ms),
        stop: () => worker.terminate()
    };
};
// requestVideoFrameCallback only fires for frames the page shows, so while the tab is hidden or the app is in the
// background it stops, or (desktop Chrome) fires about once a second, though the video still has new frames to read.
// So a frame also counts as new when the video has decoded more frames since the last read, and after this long
// without either, every frame counts as new. Checking document.hidden instead misses some of these cases, e.g. a
// backgrounded Android Chrome with DevTools attached.
const FRAME_STALL_MS = 1000;
// Frames the video has decoded so far, or null where the browser doesn't count them
const decodedFrames = (video) => typeof video.getVideoPlaybackQuality === "function" ? video.getVideoPlaybackQuality().totalVideoFrames : null;
const roiArray = (roi) => roi === null ? undefined : Float64Array.of(roi.x, roi.y, roi.width, roi.height);
const toRoi = (values) => ({ x: values[0], y: values[1], width: values[2], height: values[3] });
const fitArray = (fit) => fit === null ? undefined : Float64Array.from([...fit.corners.flat(), fit.inliers, fit.sigma]);
const colorCode = (color) => {
    if (color === null) {
        return -1;
    }
    return color === "white" ? 0 : 1;
};
// Kind of core.WasmStep
const IGNORED = 0;
const READ_AGAIN = 1;
const NON_FINITE = 2;
// Reads moves off a board in a video, a frame at a time, until destroyed. Starts paused: call start().
// What is done with each frame read is the Rust core's (rust/core/src/session.rs); this runs the loop and the model.
// biome-ignore lint/complexity/noExcessiveLinesPerFunction: the recorder's state is shared by the closures it returns
export const createRecorder = (options) => {
    const { model, timed = true, play = false, maxFps = DEFAULT_MAX_FPS } = options;
    let video = options.video;
    const session = core.call(() => new core.WasmSession(options.start ?? START_FEN, timed, play, colorCode(options.color ?? null), model.locates, roiArray(options.roi ?? null)));
    // The game as the session has it, made again only when it changes
    const readGame = () => ({
        fen: session.gameFen(),
        moves: session.gameMoves(),
        start: session.gameStart(),
        lastMove: session.gameLastMove(),
        fromOpponent: session.gameFromOpponent(),
        times: Array.from(session.gameTimes())
    });
    let game = readGame();
    // When the board is looked for afresh (a new region or video), the crop the session kept is dropped
    const reportCropDropped = (dropped) => {
        if (dropped) {
            options.onRoi?.(null);
        }
    };
    // Detections started since the FPS was last reported, which is about once a second
    let fpsSince = 0;
    let fpsFrames = 0;
    let active = true;
    // When the next detection may start
    let nextRunTime = 0;
    // Whether the video has shown a frame that has not been detected yet. Browsers without
    // requestVideoFrameCallback cannot tell, so every frame counts as new.
    let frameVideo = null;
    let frameCallbackId;
    let newFrame = true;
    // When requestVideoFrameCallback last fired, or the video was first watched
    let lastFrameTime = 0;
    // How many frames the video had decoded at the last read
    let readFrames = null;
    // Whether detection was running at the last frame, to report when it stops
    let running = false;
    const watchFrames = (next) => {
        if (next === frameVideo) {
            return;
        }
        if (frameVideo !== null && frameCallbackId !== undefined) {
            frameVideo.cancelVideoFrameCallback(frameCallbackId);
        }
        frameVideo = next;
        frameCallbackId = undefined;
        newFrame = true;
        lastFrameTime = performance.now();
        if (next === null || typeof next.requestVideoFrameCallback !== "function") {
            return;
        }
        const onFrame = () => {
            newFrame = true;
            lastFrameTime = performance.now();
            frameCallbackId = next.requestVideoFrameCallback(onFrame);
        };
        frameCallbackId = next.requestVideoFrameCallback(onFrame);
    };
    const stopped = () => {
        if (running) {
            options.onFps?.(null);
            fpsFrames = 0;
            running = false;
        }
    };
    // biome-ignore lint/complexity/noExcessiveLinesPerFunction: one frame's steps, in order
    // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: one frame's steps, in order
    const detectFrame = async (now) => {
        newFrame = frameCallbackId === undefined;
        readFrames = decodedFrames(video);
        const minFrameTime = 1000 / (maxFps * (video.playbackRate || 1));
        // Steps by the interval, so the frames a display ticks on do not round the rate down,
        // but catches up by at most half an interval after a slow frame
        nextRunTime = Math.max(nextRunTime + minFrameTime, now + minFrameTime / 2);
        const startTime = performance.now();
        // The real rate, from start to start, so it shows the cap and any time between detections
        if (fpsFrames === 0) {
            fpsSince = startTime;
        }
        else if (startTime - fpsSince >= FPS_INTERVAL) {
            options.onFps?.((1000 * fpsFrames) / (startTime - fpsSince));
            fpsSince = startTime;
            fpsFrames = 0;
        }
        fpsFrames += 1;
        const epoch = session.epoch();
        const crop = session.crop();
        let detection = await model.detect(video, crop === undefined ? null : toRoi(crop));
        const pass = (reading, reread) => {
            const args = [
                epoch,
                flatten(reading.update),
                reading.direction === null ? undefined : Float64Array.from(reading.direction),
                fitArray(reading.board),
                video.videoWidth,
                video.videoHeight
            ];
            return core.call(() => (reread ? session.onReread(...args) : session.onRead(...args)));
        };
        // The session is freed on destroy, which may come while the model reads
        if (!active) {
            return;
        }
        let step = pass(detection, false);
        // While looking for the board, a rough fit of the whole frame proposes a crop to read the frame again in
        const again = step.readAgain();
        if (again !== undefined) {
            step.free();
            detection = await model.detect(video, toRoi(again));
            if (!active) {
                return;
            }
            step = pass(detection, true);
        }
        try {
            const kind = step.kind();
            if (kind === NON_FINITE) {
                // biome-ignore lint/suspicious/noConsole: a dropped frame isn't an error to report, but is worth seeing
                console.warn("Skipped a frame with non-finite probabilities");
            }
            // Read before the board was looked for afresh, or paused while the frame was read
            if (kind === IGNORED || kind === NON_FINITE || kind === READ_AGAIN) {
                return;
            }
            running = true;
            if (step.roiChanged()) {
                const roi = step.roi();
                options.onRoi?.(roi === undefined ? null : toRoi(roi));
            }
            const orientation = step.orientation();
            if (orientation !== undefined) {
                options.onOrientation?.(orientation);
            }
            if (step.gameChanged()) {
                game = readGame();
                options.onUpdate?.(game);
            }
        }
        finally {
            step.free();
        }
        options.onDetect?.(detection);
    };
    // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: when to read: a new frame, more decoded, or a stall
    const loop = async () => {
        let ranDetection = false;
        try {
            watchFrames(video);
            const now = performance.now();
            session.tick(now, video.playbackRate);
            // The tracker keeps its ways the game may have gone over a pause. It starts again only when the game is
            // changed other than by it.
            if (!(session.playing() && videoReady(video))) {
                stopped();
            }
            else if ((newFrame ||
                (decodedFrames(video) ?? 0) > (readFrames ?? Number.POSITIVE_INFINITY) ||
                now - lastFrameTime >= FRAME_STALL_MS) &&
                now >= nextRunTime) {
                ranDetection = true;
                await detectFrame(now);
            }
        }
        catch (error) {
            // biome-ignore lint/suspicious/noConsole: the console shows the failure even when no onError is set
            console.error("Piece detection failed", error);
            options.onError?.(toRecorderError(error));
        }
        finally {
            if (active) {
                // When a detection just ran and the next one is already due, start immediately rather than sleeping TICK_MS
                const delay = ranDetection ? Math.max(0, nextRunTime - performance.now()) : TICK_MS;
                ticker.after(delay);
            }
        }
    };
    const ticker = createTicker(() => {
        void loop();
    });
    ticker.after(0);
    return {
        get game() {
            return game;
        },
        get running() {
            return running;
        },
        // After destroy the session is freed, so these do nothing, as a caller may still hold the recorder for a moment
        start: () => {
            if (active) {
                session.start();
            }
        },
        pause: () => {
            if (active) {
                session.pause();
            }
        },
        setRoi: (next) => {
            if (active) {
                // Looks for the board afresh if the region is cleared later
                reportCropDropped(session.setRoi(roiArray(next)));
            }
        },
        setVideo: (next) => {
            if (active && next !== video) {
                reportCropDropped(session.resetCrop());
            }
            video = next;
        },
        setColor: (next) => {
            if (active) {
                session.setColor(colorCode(next));
            }
        },
        setGame: (change) => {
            if (active &&
                core.call(() => session.setGame(change.moves, change.start, change.fromOpponent ?? false, change.times === undefined ? undefined : Float64Array.from(change.times)))) {
                game = readGame();
            }
        },
        reset: (start) => {
            if (active) {
                core.call(() => session.reset(start));
                game = readGame();
            }
        },
        pgn: (headers = {}) => {
            if (!active) {
                // The last game it had
                return makePgn(game, headers);
            }
            const entries = Object.entries(headers);
            return core.call(() => session.pgn(entries.map(([key]) => key), entries.map(([, value]) => value)));
        },
        destroy: () => {
            if (!active) {
                return;
            }
            active = false;
            ticker.stop();
            watchFrames(null);
            // A detection still reading checks active before it uses the session again
            session.free();
        }
    };
};
//# sourceMappingURL=recorder.js.map