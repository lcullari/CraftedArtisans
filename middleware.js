/*
Implement and export the FOUR reusable middleware functions required by the spec.
Do not create separate middleware functions for routes that perform identical checks.
*/

// Runs for every application-route request and logs:
// - new Date().toUTCString()
// - req.method
// - req.path
// - whether req.session.user exists
// - if authenticated, accountRole (organizer or attendee)
