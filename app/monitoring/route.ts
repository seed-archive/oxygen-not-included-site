// The error monitor's tunnel: the browser sends its Sentry events here, on the
// site's own address, where ad-blockers leave them, and this forwards them to
// Sentry for the server's own DSN (portal docs/monitoring.md).
export { POST } from "@sentry/nextjs/tunnel";
