import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {createCommission, getCommissionById} from '../data/commissions.js';
import {getListingById} from '../data/listings.js';
import {requireAuth} from '../middleware.js';
import {
  validateListingTitle,
  validateDescription,
  validatePrice,
  validatePaymentMethod
} from '../helpers.js';

const router = Router();

router.route('/commissionrequest').post(requireAuth, async (req, res) => {
  const user = req.session.user;

  if (user.role !== 'customer') {
    return res.status(403).json({error: 'Only customers can request commissions'});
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
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  let listing;

  try {
    listing = await getListingById(listingId);
  } catch (e) {
    if (e === 'Listing not found') {
      return res.status(404).json({error: 'Listing not found'});
    }

    return res.status(500).json({error: 'Unable to load commission listing'});
  }

  if (listing.isActive !== true) {
    return res.status(400).json({error: 'This listing is not accepting requests'});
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
      return res.status(404).json({error: 'Artist or customer not found'});
    }

    if (
      e === 'Artist not accepting commissions' ||
      e === 'Artist does not accept this payment method'
    ) {
      return res.status(400).json({error: e});
    }

    return res.status(500).json({error: 'Unable to create commission request'});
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

    return res.status(200).render('commission', {
      title: commission.title,
      authenticated: true,
      artist: artist,
      customer: customer,
      user: {
        _id: userId,
        displayName: user.displayName,
        role: user.role
      },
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

export default router;
