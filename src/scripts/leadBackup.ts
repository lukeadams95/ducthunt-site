// Independent backup copy of every lead submission (Cloudflare Worker + D1).
// Fire-and-forget: never awaited, never throws, never blocks the normal submit.
// Call it FIRST in the submit handler, before the normal delivery path.
const LEAD_BACKUP_URL = "https://lead-backup.luke-04c.workers.dev/v1/lead";
const LEAD_BACKUP_SITE = "ducthunt";

export function backupLead(form: string, data: unknown): void {
  try {
    const body = JSON.stringify({
      site: LEAD_BACKUP_SITE,
      form,
      page: typeof window !== "undefined" ? window.location.href : "",
      client_ts: new Date().toISOString(),
      data,
    });
    const beacon = () => {
      try {
        navigator.sendBeacon?.(LEAD_BACKUP_URL, new Blob([body], { type: "text/plain;charset=UTF-8" }));
      } catch {
        // ignore
      }
    };
    try {
      fetch(LEAD_BACKUP_URL, {
        method: "POST",
        body,
        keepalive: body.length < 60000, // browsers cap keepalive bodies at 64 KB
        mode: "cors",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
      }).catch(beacon);
    } catch {
      beacon();
    }
  } catch {
    // never break the form
  }
}
