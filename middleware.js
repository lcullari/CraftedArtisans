import {getCommissionById} from './data/commissions.js';
import {getListingById} from './data/listings.js';
import {getReviewById} from './data/reviews.js';
import {getNotificationById} from './data/notifications.js';
import multer from 'multer';
import {sendError} from './helpers.js';

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const maxImageSize = 5 * 1024 * 1024;
const parseImageUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: maxImageSize,
        files: 1
    },
    fileFilter: (req, file, callback) => {
        if (!allowedImageTypes.has(file.mimetype)) {
            const error = new Error('Only JPEG, PNG, and WebP images are allowed');
            error.code = 'UNSUPPORTED_IMAGE_TYPE';
            return callback(error);
        }
        callback(null, true);
    }
});

export const requestLogger = (req, res, next) => {
    const user = req.session && req.session.user;
    const status = user ? `Authenticated ${user.role === 'artist' ? 'Artist' : 'Customer'}`: 'Non-Authenticated';
    console.log(`[${new Date().toUTCString()}]: ${req.method} ${req.path} (${status})`);
    next();
};

export const logger = requestLogger;

export const requireAuth = (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    next();
};

export const requireAuthentication = requireAuth;

export const requirePageAuth = (req, res, next) => {
    if (!req.session || !req.session.user) {
        return res.redirect('/signin');
    }
    next();
};

export const requireArtistPage = (req, res, next) => {
    const user = req.session && req.session.user;

    if(!user){
        return res.redirect('/signin');
    }

    if(user.role !== 'artist'){
        return res.status(403).render('error', {
            title: 'Access Denied',
            error: 'You do not have permission to access the Artist Dashboard. Please sign in with artist account.'
        });
    }

    next();
};

export const requireCustomerPage = (req, res, next) => {
    const user = req.session && req.session.user;

    if(!user){
        return res.redirect('/signin');
    }

    if(user.role !== 'customer'){
        return res.status(403).render('error', {
            title: 'Access Denied',
            error: 'You do not have permission to access the Customer Dashboard. Please sign in with customer account.'
        });
    }

    next();
};

export const redirectIfAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return res.redirect('/');
    }
    next();
};

export const requireArtist = (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role !== 'artist') {
        return res.status(403).json({ error: 'Access denied: Artist required' });
    }
    next();
};

export const requireCustomer = (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role !== 'customer') {
        return res.status(403).json({ error: 'Access denied: Customer required' });
    }
    next();
};

//require the logged-in user to be either the artist or the customer associated with it.
export const requireCommissionParticipant = async (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const commissionId = req.params.commissionId || req.params.id;
    let commission;

    try {
        commission = await getCommissionById(commissionId);
    } catch (error) {
        if (error === 'Invalid commissionId') {
            return res.status(400).json({ error: 'Invalid commission ID' });
        }
        if (error === 'Commission not found') {
            return res.status(404).json({ error: 'Commission not found' });
        }
        return res.status(500).json({ error: 'Unable to load commission' });
    }

    const currentUserId = user._id.toString();
    const isArtist = currentUserId === commission.artistId.toString();
    const isCustomer = currentUserId === commission.userId.toString();

    if (!isArtist && !isCustomer) {
        return res.status(403).json({
            error: 'Forbidden: You do not have access to this commission.'
        });
    }
    next();
};

//require the logged-in artist to own the commission.
export const requireCommissionArtist = async (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role !== 'artist') {
        return res.status(403).json({ error: 'Access denied: Artist required' });
    }

    const commissionId = req.params.commissionId || req.params.id;
    let commission;

    try {
        commission = await getCommissionById(commissionId);
    } catch (error) {
        if (error === 'Invalid commissionId') {
            return res.status(400).json({ error: 'Invalid commission ID' });
        }
        if (error === 'Commission not found') {
            return res.status(404).json({ error: 'Commission not found' });
        }
        return res.status(500).json({ error: 'Unable to load commission' });
    }

    const currentUserId = user._id.toString();
    const isArtist = currentUserId === commission.artistId.toString();

    if (!isArtist) {
        return res.status(403).json({
            error: 'Forbidden: You do not own this commission.'
        });
    }
    next();
};

//require the logged-in customer to own the commission.
export const requireCommissionCustomer = async (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role !== 'customer') {
        return res.status(403).json({ error: 'Access denied: Customer required' });
    }

    const commissionId = req.params.commissionId || req.params.id;
    let commission;

    try {
        commission = await getCommissionById(commissionId);
    } catch (error) {
        if (error === 'Invalid commissionId') {
            return res.status(400).json({ error: 'Invalid commission ID' });
        }
        if (error === 'Commission not found') {
            return res.status(404).json({ error: 'Commission not found' });
        }
        return res.status(500).json({ error: 'Unable to load commission' });
    }

    const currentUserId = user._id.toString();
    const isCustomer = currentUserId === commission.userId.toString();

    if (!isCustomer) {
        return res.status(403).json({
            error: 'Forbidden: You do not own this commission.'
        });
    }
    next();
};

//require the logged-in artist to own the listing.
export const requireListingOwner = async (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role !== 'artist') {
        return res.status(403).json({ error: 'Access denied: Artist required' });
    }

    const listingId = req.params.listingId || req.params.id;
    let listing;

    try {
        listing = await getListingById(listingId);
    } catch (error) {
        if (error === 'Invalid listingId') {
            return res.status(400).json({ error: 'Invalid listing ID' });
        }
        if (error === 'Listing not found') {
            return res.status(404).json({ error: 'Listing not found' });
        }
        return res.status(500).json({ error: 'Unable to load listing' });
    }

    const currentUserId = user._id.toString();
    const isOwner = currentUserId === listing.artistId.toString();

    if (!isOwner) {
        return res.status(403).json({
            error: 'Forbidden: You do not own this listing.'
        });
    }
    res.locals.listing = listing;
    next();
};

//messages are grouped by commission, whose participants are the only readers.
export const requireMessageParticipant = requireCommissionParticipant;

//require the logged-in customer to own the review.
export const requireReviewAuthor = async (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    if (user.role !== 'customer') {
        return res.status(403).json({ error: 'Access denied: Customer required' });
    }

    const reviewId = req.params.reviewId || req.params.id;
    let review;

    try {
        review = await getReviewById(reviewId);
    } catch (error) {
        if (error === 'Invalid reviewId') {
            return res.status(400).json({ error: 'Invalid review ID' });
        }
        if (error === 'Review not found') {
            return res.status(404).json({ error: 'Review not found' });
        }
        return res.status(500).json({ error: 'Unable to load review' });
    }

    const currentUserId = user._id.toString();
    const isAuthor = currentUserId === review.userId.toString();

    if (!isAuthor) {
        return res.status(403).json({
            error: 'Forbidden: You are not the author of this review.'
        });
    }
    res.locals.review = review;
    next();
};

//require the logged-in user to own the notification.
export const requireNotificationOwner = async (req, res, next) => {
    const user = req.session && req.session.user;
    if (!user) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    const notificationId = req.params.notificationId || req.params.id;
    let notification;

    try{
        notification = await getNotificationById(notificationId);
    } catch (error) {
        if (error === 'Invalid notificationId') {
            return res.status(400).json({ error: 'Invalid notification ID' });
        }
        if (error === 'Notification not found') {
            return res.status(404).json({ error: 'Notification not found' });
        }
        return res.status(500).json({ error: 'Unable to load notification' });
    }

    const currentUserId = user._id.toString();
    const isOwner = currentUserId === notification.userId.toString();

    if (!isOwner) {
        return res.status(403).json({
            error: 'Forbidden: You are not the owner of this notification.'
        });
    }
    res.locals.notification = notification;
    next();
};

export const fileUploadingMiddleware = (req, res, next, imageRequired = true) => {
    parseImageUpload.single('image')(req, res, (error) => {
        if (error) {
            if (error.code === 'UNSUPPORTED_IMAGE_TYPE') {
                return sendError(req, res, 415, error.message);
            }
            if (error instanceof multer.MulterError) {
                if (error.code === 'LIMIT_FILE_SIZE') {
                    return sendError(req, res, 413, 'Image cannot be larger than 5 MB');
                }
                if (error.code === 'LIMIT_UNEXPECTED_FILE') {
                    return sendError(req, res, 400, 'Expected one image file in the "image" field');
                }
                return sendError(req, res, 400, 'Invalid image upload');
            }
            if (['Unexpected end of form', 'Multipart: Boundary not found',
                'Unexpected end of multipart data'].includes(error.message)) {
                return sendError(req, res, 400, 'Invalid image upload');
            }
            return next(error);
        }

        if (imageRequired && !req.file) {
            return sendError(req, res, 400, 'An image file is required');
        }

        next();
    });
};
