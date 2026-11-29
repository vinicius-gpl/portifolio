// Whether the opening screen (MascotSplash) has finished, so entrance
// animations behind it start only once the page is actually visible.

let _done = $state(false);
const waiting: (() => void)[] = [];

export const splash = {
	get done() {
		return _done;
	},

	finish() {
		if (_done) return;
		_done = true;
		waiting.splice(0).forEach((cb) => cb());
	},

	/** Runs `cb` right away if the splash is gone, otherwise when it leaves. */
	whenDone(cb: () => void) {
		if (_done) cb();
		else waiting.push(cb);
	}
};
