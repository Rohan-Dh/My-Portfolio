export type Notice = { kind: "success" | "error"; message: string };
export const NOTICE_EVENT = "portfolio:notice";
const pending: Notice[] = [];
let listener: ((notice: Notice) => void) | undefined;

function send(kind: Notice["kind"], message: string) {
  const notice = { kind, message };
  if (listener) listener(notice);
  else {
    pending.push(notice);
    window.dispatchEvent(new Event(NOTICE_EVENT));
  }
}

export const toast = {
  success: (message: string) => send("success", message),
  error: (message: string) => send("error", message),
};
export const hasPendingNotices = () => pending.length > 0;
export function subscribeNotices(callback: (notice: Notice) => void) {
  listener = callback;
  pending.splice(0).forEach(callback);
  return () => { listener = undefined; };
}
