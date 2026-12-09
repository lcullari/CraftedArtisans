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
import helpers from './helpers.js';

export const logger = (req, res, next) => {
    //insert code here
    const user = req.session && req.session.user;
    const status = user ? `Authenticated ${user.accountRole === 'organizer' ? 'Organizer' : 'Attendee'}` : 'Non-Authenticated';
    console.log(`[${new Date().toUTCString()}]: ${req.method} ${req.path} (${status})`);
    next();
};

export const requireAuth = (req, res, next) => {
    //insert code here
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    next();
};

export const requireOrganizer = (req, res, next) => {
    //insert code here
    const user = req.session && req.session.user;
    if (!user || user.accountRole !== 'organizer') {
        return res.status(403).json({ error: 'Access denied: Organizer required' });
    }
    next();
};

export const requireAttendee = (req, res, next) => {
    //insert code here
    const user = req.session && req.session.user;
    if (!user || user.accountRole !== 'attendee') {
        return res.status(403).json({ error: 'Access denied: Attendee required' });
    }
    next();
};
