# Admin Diagnostics

The admin dashboard is intentionally not exposed through the public Nginx routes. It is served by the backend on port 4000 and is restricted to loopback requests. Do not add a public `/admin` or `/api/admin` proxy route.

## Open the dashboard

From your Mac, start an SSH tunnel to the VM:

```bash
gcloud compute ssh whope2@instance-2 --project first-project-297916 --zone us-east4-a -- -N -T -L 4400:127.0.0.1:4000
```

The command stays in the foreground without opening a remote shell. Leave that terminal running, then visit:

```text
http://127.0.0.1:4400/admin
```

Close the browser tab and press `Ctrl+C` in the tunnel terminal when finished. No dashboard password is used; access relies on your Google Cloud SSH identity and the loopback-only backend guard. The guard also rejects forwarded requests and cross-origin browser requests.

## Current coverage and limits

- Reader profiles, saved books, current status, scene, reading goals, login streak, current active-session duration, and the most recent device type and browser.
- Device type and browser are inferred from the user-agent header when a reader profile is accessed (including sign-in and reload). Only the latest category, browser name, and access time are stored, not the raw user-agent. Detection is approximate and can be unavailable or spoofed; earlier accesses cannot be recovered.
- Today's aggregate visits, unique readers, reading minutes, and top readers.
- Live Book Chat, private mailbox messages, and Bulletin posts still retained by the existing two-day retention policy. The dashboard shows private-mail sender, recipient, content, timestamp, and read state. It can delete individual retained Chat messages/Bulletin posts, mark an active reader away, or permanently delete a reader.
- Permanent reader deletion removes the profile and books, messages they sent or received, their authored retained Bulletin posts, pings, login streak, last-device information, per-reader minutes, visitor-list entry, and exact-name favorite-author references. The dashboard requires typing the exact reader name before sending this irreversible action.
- Daily aggregate visit counts remain because the database does not record how many visits belong to each individual reader. The unique-reader list is scrubbed and attributable per-reader minutes are removed from the aggregate reading-time total.
- Historical per-page views, past devices, completed per-session durations, and login-event timelines were not recorded by earlier releases. They cannot be reconstructed retroactively. Today's visit and reading-minute values are aggregates, not a complete historical event log.

The existing read-only `/api/profiles/all` endpoint is restricted to loopback because it exposes full profile data. Admin API responses use `Cache-Control: no-store`.
