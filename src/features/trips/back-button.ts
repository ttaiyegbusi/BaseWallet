type PlayBack = (goBack: () => void) => void;

let playBack: PlayBack | null = null;
let firstPage = "";

/** What to play when the browser goes back to the first page at this address. */
export function setPlayBack(play: PlayBack | null, path = "") {
  playBack = play;
  firstPage = path;
}

/**
 * Holds the browser's back button until the way back can play, as the router
 * changes the page at once. It has to listen before the router does, so it
 * starts in instrumentation-client.ts.
 */
export function watchBackButton() {
  addEventListener("popstate", (event) => {
    if (
      !playBack ||
      location.pathname !== firstPage ||
      // Phones that swipe back have already moved the page.
      event.hasUAVisualTransition
    )
      return;
    event.stopImmediatePropagation();
    const play = playBack;
    // The event sent on below has to get through.
    playBack = null;
    play(() =>
      dispatchEvent(new PopStateEvent("popstate", { state: history.state })),
    );
  });
}
