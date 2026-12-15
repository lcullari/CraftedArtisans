import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {createListing, getListingById, updateListing, deleteListing} from '../data/listings.js';
import {getArtistById} from '../data/users.js';
import {requireArtist, requireListingOwner, requirePageAuth} from '../middleware.js';
import {
  validateListingTitle,
  validateDescription,
  validateCategory,
  validateStyle,
  validatePrice,
  validateEstimatedDays,
  validateImageUrls
} from '../helpers.js';

const router = Router();

const checkListingFields = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw 'Request body must be an object';
  }

  const title = validateListingTitle(body.title);
  const description = validateDescription(body.description);
  const category = validateCategory(body.category);
  const style = validateStyle(body.style);
  const priceCents = validatePrice(
    typeof body.priceCents === 'string' ? Number(body.priceCents) : body.priceCents
  );
  const estimatedDays = validateEstimatedDays(
    typeof body.estimatedDays === 'string' ? Number(body.estimatedDays) : body.estimatedDays
  );
  let exampleImageUrls = body.exampleImageUrls;

  if (typeof exampleImageUrls === 'string') {
    exampleImageUrls = exampleImageUrls.split(',').map((url) => url.trim())
      .filter((url) => url !== '');
  }

  exampleImageUrls = validateImageUrls(exampleImageUrls);

  return {title, description, category, style, priceCents, estimatedDays, exampleImageUrls};
};

router.route('/').post(requireArtist, async (req, res) => {
  const user = req.session.user;

  let fields;

  try {
    fields = checkListingFields(req.body);
  } catch (e) {
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  try {
    const listing = await createListing(
      user._id.toString(),
      fields.title,
      fields.description,
      fields.category,
      fields.style,
      fields.priceCents,
      fields.estimatedDays,
      fields.exampleImageUrls
    );

    return res.status(201).json({redirect: '/commissionlisting/' + listing._id.toString()});
  } catch (e) {
    if (e === 'Artist not found') {
      return res.status(404).json({error: 'Artist not found'});
    }

    return res.status(500).json({error: 'Unable to create commission listing'});
  }
});

router.route('/:id').get(async (req, res) => {
  let id;

  try {
    id = req.params.id.trim();

    if (!ObjectId.isValid(id)) {
      throw 'Invalid listing ID';
    }
  } catch (e) {
    return res.status(400).json({error: 'Invalid listing ID'});
  }

  try {
    const listing = await getListingById(id);
    const listingArtist = await getArtistById(listing.artistId.toString());

    if (
      !listingArtist.artistProfile ||
      typeof listingArtist.artistProfile.isAvailable !== 'boolean'
    ) {
      throw new Error('Invalid artist availability');
    }

    const user = req.session.user;
    const authenticated = Boolean(user);

    return res.status(200).render('commissionlisting', {
      title: listing.title,
      authenticated: authenticated,
      artist: authenticated && user.role === 'artist',
      customer: authenticated && user.role === 'customer',
      isOwner: authenticated && user.role === 'artist' &&
        user._id.toString() === listing.artistId.toString(),
      listing: {
        ...listing,
        _id: listing._id.toString(),
        artistId: listing.artistId.toString(),
        exampleImageUrlsText: listing.exampleImageUrls.join(', ')
      },
      paymentMethods: listingArtist.artistProfile.paymentMethods,
      isAvailable: listingArtist.artistProfile.isAvailable
    });
  } catch (e) {
    if (e === 'Listing not found' || e === 'Artist not found') {
      return res.status(404).json({error: 'Listing or artist not found'});
    }

    return res.status(500).json({error: 'Unable to load commission listing'});
  }
}).post(requireListingOwner, async (req, res) => {
  const user = req.session.user;
  const listing = res.locals.listing;
  const id = listing._id.toString();

  let fields;

  try {
    fields = checkListingFields(req.body);
  } catch (e) {
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  try {
    await updateListing(
      id,
      user._id.toString(),
      fields.title,
      fields.description,
      fields.category,
      fields.style,
      fields.priceCents,
      fields.estimatedDays,
      fields.exampleImageUrls,
      listing.isActive
    );

    return res.json({redirect: '/commissionlisting/' + id});
  } catch (e) {
    if (e === 'Listing not found or does not belong to artist') {
      return res.status(404).json({error: 'Listing not found or no longer editable'});
    }

    return res.status(500).json({error: 'Unable to update commission listing'});
  }
});

router.route('/:id/deactivate').post(requireListingOwner, async (req, res) => {
  const listingId = res.locals.listing._id.toString();
  const artistId = req.session.user._id.toString();

  try {
    await deleteListing(listingId, artistId);

    return res.json({redirect: '/commissionlisting/' + listingId});
  } catch (e) {
    if (e === 'Listing not found or does not belong to artist') {
      return res.status(404).json({error: 'Listing not found or no longer editable'});
    }

    return res.status(500).json({error: 'Unable to deactivate commission listing'});
  }
});

router.route('/:id/delete').post(requirePageAuth, async (req, res) => {
  const user = req.session.user;
  const renderError = (status, error) => {
    return res.status(status).render('error', {title: 'Error', error: error});
  };

  if (user.role !== 'artist') {
    return renderError(403, 'Only artists can delete listings');
  }

  let id;

  try {
    id = req.params.id.trim();

    if (!ObjectId.isValid(id)) {
      throw 'Invalid listing ID';
    }
  } catch (e) {
    return renderError(400, 'Invalid listing ID');
  }

  try {
    const listing = await getListingById(id);
    const artistId = user._id.toString();

    if (listing.artistId.toString() !== artistId) {
      return renderError(403, 'You can only delete your own listings');
    }

    await deleteListing(id, artistId);
    return res.redirect('/artistdashboard');
  } catch (e) {
    if (e === 'Listing not found' || e === 'Listing not found or does not belong to artist') {
      return renderError(404, 'Listing not found or no longer editable');
    }

    return renderError(500, 'Unable to delete commission listing');
  }
});

export default router;
