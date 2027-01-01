const LEAVE_MS = 120;
const ARRIVE_MS = 400;
/** Pages with the same scene, where only the words and the box change. */
const FIRST_PAGES = ["/", "/trip-planner", "/flight-tracker"];

let timer: ReturnType<typeof setTimeout> | undefined;

function setPage(state?: "leaving" | "arriving") {
  const { dataset } = document.documentElement;
  if (state) dataset.page = state;
  else delete dataset.page;
}

/** Fades the page out before it changes. header-tabs.css has the fades. */
export function leavePage(navigate: () => void) {
  clearTimeout(timer);
  const hasFade = FIRST_PAGES.includes(location.pathname);
  setPage("leaving");
  if (hasFade) timer = setTimeout(navigate, LEAVE_MS);
  else navigate();
}

/** Fades in the page that is there now, if it was on its way in or out. */
export function arriveOnPage() {
  if (!document.documentElement.dataset.page) return;
  clearTimeout(timer);
  setPage("arriving");
  timer = setTimeout(() => setPage(), ARRIVE_MS);
}
