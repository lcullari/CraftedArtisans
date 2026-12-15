import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {createCommission, getCommissionById, updateCommissionStatus} from '../data/commissions.js';
import {createUpdate, getUpdatesByCommission, respondToUpdate} from '../data/updates.js';
import {getMessagesByCommission} from '../data/messages.js';
import {getListingById} from '../data/listings.js';
import {getReviewsByUser} from '../data/reviews.js';
import {requireAuth, requireCommissionArtist, requireCommissionCustomer} from '../middleware.js';
import {
  validateListingTitle,
  validateDescription,
  validatePrice,
  validatePaymentMethod,
  validateImageUrls,
  validateUpdateType,
  validateCustomerResponse,
  sendError
} from '../helpers.js';

const router = Router();

const workflowError = (req, res, error, message) => {
  if (['Commission not found', 'User not found', 'Update not found'].includes(error)) {
    return sendError(req, res, 404, error);
  }

  if ([
    'User does not belong to commission',
    'Artist does not belong to commission',
    'Only customer can respond to this update'
  ].includes(error)) {
    return sendError(req, res, 403, error);
  }

  if ([
    'Invalid commission status change',
    'Commission must be in progress to add an update',
    'Customer can only respond to final updates',
    'Customer has already responded to this update',
    'Commission is not awaiting approval'
  ].includes(error)) {
    return sendError(req, res, 400, error);
  }

  return sendError(req, res, 500, message);
};

const changeStatus = async (req, res, status, redirect) => {
  try {
    await updateCommissionStatus(req.params.id, req.session.user._id.toString(), status);
    return res.redirect(redirect);
  } catch (e) {
    return workflowError(req, res, e, 'Unable to update commission status');
  }
};

router.route('/commissionrequest').post(requireAuth, async (req, res) => {
  const user = req.session.user;

  if (user.role !== 'customer') {
    return sendError(req, res, 403, 'Only customers can request commissions');
  }

  let listingId;
  let title;
  let description;
  let priceCents;
  let paymentMethod;

  try {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw 'Request body must be an object';
    }

    if (typeof body.listingId !== 'string' || !ObjectId.isValid(body.listingId.trim())) {
      throw 'Invalid listing ID';
    }

    listingId = body.listingId.trim();
    title = validateListingTitle(body.title);
    description = validateDescription(body.description);
    priceCents = validatePrice(
      typeof body.priceCents === 'string' ? Number(body.priceCents) : body.priceCents
    );
    paymentMethod = validatePaymentMethod(body.paymentMethod);
  } catch (e) {
    return sendError(req, res, 400, e instanceof Error ? e.message : e);
  }

  let listing;

  try {
    listing = await getListingById(listingId);
  } catch (e) {
    if (e === 'Listing not found') {
      return sendError(req, res, 404, 'Listing not found');
    }

    return sendError(req, res, 500, 'Unable to load commission listing');
  }

  if (listing.isActive !== true) {
    return sendError(req, res, 400, 'This listing is not accepting requests');
  }

  try {
    const commission = await createCommission(
      listing.artistId.toString(),
      user._id.toString(),
      title,
      description,
      listing.category,
      listing.style,
      priceCents,
      paymentMethod
    );

    return res.redirect('/commission/' + commission._id.toString());
  } catch (e) {
    if (e === 'Artist not found' || e === 'Customer not found') {
      return sendError(req, res, 404, 'Artist or customer not found');
    }

    if (
      e === 'Artist not accepting commissions' ||
      e === 'Artist does not accept this payment method'
    ) {
      return sendError(req, res, 400, e);
    }

    return sendError(req, res, 500, 'Unable to create commission request');
  }
});

router.route('/commission/:id').get(async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/signin');
  }

  let id;

  try {
    id = req.params.id.trim();

    if (!ObjectId.isValid(id)) {
      throw 'Invalid commission ID';
    }
  } catch (e) {
    return res.status(400).json({error: 'Invalid commission ID'});
  }

  try {
    const commission = await getCommissionById(id);
    const user = req.session.user;
    const userId = user._id.toString();
    const artist = user.role === 'artist' && commission.artistId.toString() === userId;
    const customer = user.role === 'customer' && commission.userId.toString() === userId;

    if (!artist && !customer) {
      return res.status(403).json({error: 'You do not have access to this commission'});
    }

    const updates = await getUpdatesByCommission(id, userId);
    const messages = await getMessagesByCommission(id, userId);
    let existingReview = null;

    if (customer && commission.status === 'completed') {
      const reviews = await getReviewsByUser(userId);
      const review = reviews.find((entry) =>
        entry.artistId.toString() === commission.artistId.toString());

      if (review) {
        existingReview = {_id: review._id.toString(), rating: review.rating, comment: review.comment};
      }
    }

    return res.status(200).render('commission', {
      title: commission.title,
      authenticated: true,
      artist: artist,
      customer: customer,
      existingReview: existingReview,
      user: {
        _id: userId,
        displayName: user.displayName,
        role: user.role
      },
      messages: messages.map((message) => ({
        ...message,
        _id: message._id.toString(),
        commissionId: message.commissionId.toString(),
        senderId: message.senderId.toString(),
        receiverId: message.receiverId.toString()
      })),
      updates: updates.map((update) => ({
        ...update,
        _id: update._id.toString(),
        commissionId: update.commissionId.toString(),
        artistId: update.artistId.toString()
      })),
      commission: {
        ...commission,
        _id: commission._id.toString(),
        artistId: commission.artistId.toString(),
        userId: commission.userId.toString()
      }
    });
  } catch (e) {
    if (e === 'Commission not found') {
      return res.status(404).json({error: 'Commission not found'});
    }

    return res.status(500).json({error: 'Unable to load commission'});
  }
});

router.route('/dashboard/artist/commission/:id/accept').post(
  requireCommissionArtist,
  async (req, res) => {
    return changeStatus(req, res, 'accepted', '/artistdashboard');
  }
);

router.route('/dashboard/artist/commission/:id/reject').post(
  requireCommissionArtist,
  async (req, res) => {
    return changeStatus(req, res, 'rejected', '/artistdashboard');
  }
);

router.route('/commission/:id/start').post(requireCommissionArtist, async (req, res) => {
  return changeStatus(req, res, 'in_progress', '/commission/' + req.params.id);
});

router.route('/commission/:id/updates').post(requireCommissionArtist, async (req, res) => {
  let description;
  let artworkUrl;
  let updateType;

  try {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw 'Request body must be an object';
    }

    description = validateDescription(body.description);
    updateType = validateUpdateType(body.updateType);

    if (typeof body.artworkUrl !== 'string') {
      throw 'Artwork URL must be a string';
    }

    artworkUrl = body.artworkUrl.trim();
    validateImageUrls([artworkUrl]);
  } catch (e) {
    return sendError(req, res, 400, e instanceof Error ? e.message : e);
  }

  try {
    await createUpdate(
      req.params.id, req.session.user._id.toString(), description, artworkUrl, updateType
    );

    return res.redirect('/commission/' + req.params.id);
  } catch (e) {
    return workflowError(req, res, e, 'Unable to submit commission update');
  }
});

router.route('/commission/:id/updates/:updateId/respond').post(
  requireCommissionCustomer,
  async (req, res) => {
    let updateId;
    let customerResponse;
    let customerFeedback = null;

    try {
      updateId = req.params.updateId.trim();

      if (!ObjectId.isValid(updateId)) {
        throw 'Invalid update ID';
      }

      const body = req.body;

      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw 'Request body must be an object';
      }

      customerResponse = validateCustomerResponse(body.customerResponse);

      if (customerResponse === 'revision_requested') {
        customerFeedback = validateDescription(body.customerFeedback);
      }
    } catch (e) {
      return sendError(req, res, 400, e instanceof Error ? e.message : e);
    }

    try {
      const userId = req.session.user._id.toString();
      const updates = await getUpdatesByCommission(req.params.id, userId);
      let belongsToCommission = false;

      for (const update of updates) {
        if (update._id.toString() === updateId) {
          belongsToCommission = true;
          break;
        }
      }

      if (!belongsToCommission) {
        return sendError(req, res, 404, 'Update not found for this commission');
      }

      await respondToUpdate(updateId, userId, customerResponse, customerFeedback);
      return res.redirect('/commission/' + req.params.id);
    } catch (e) {
      return workflowError(req, res, e, 'Unable to respond to commission update');
    }
  }
);

export default router;
