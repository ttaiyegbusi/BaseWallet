/** Plays a move to an address. Says no if there is nothing to play. */
type PlayStep = (path: string, go: () => void) => boolean;

let playStep: PlayStep | null = null;

export function setPlayStep(play: PlayStep | null) {
  playStep = play;
}

/**
 * Holds the browser's back and forward buttons until the move can play, like
 * the one in trips/back-button.ts. Starts in instrumentation-client.ts.
 */
export function watchStepButtons() {
  let isSentOn = false;
  addEventListener("popstate", (event) => {
    // Phones that swipe back have already moved the page.
    if (isSentOn || !playStep || event.hasUAVisualTransition) return;
    const isPlaying = playStep(location.pathname, () => {
      isSentOn = true;
      dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
      isSentOn = false;
    });
    if (isPlaying) event.stopImmediatePropagation();
  });
}
