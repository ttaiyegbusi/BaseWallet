type PlayBack = (goBack: () => void) => void;

let playBack: PlayBack | null = null;

/** What to play when the browser goes back to the planner's first page. */
export function setPlayBack(play: PlayBack | null) {
  playBack = play;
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
      location.pathname !== "/trip-planner" ||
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
