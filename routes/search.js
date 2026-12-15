import {Router} from 'express';
import {getAllListings} from '../data/listings.js';
import {sendError} from '../helpers.js';

const router = Router();

router.route('/searchresults').get(async (req, res) => {
  let searchTerm;
  let sortPrice;
  let availability;

  try {
    searchTerm = req.query.searchTerm;
    sortPrice = req.query.sortPrice;
    availability = req.query.availability;

    if (typeof searchTerm !== 'string' || searchTerm.trim().length === 0) {
      throw 'Search term must be a nonempty string';
    }

    searchTerm = searchTerm.trim();

    if (sortPrice === undefined) {
      sortPrice = '';
    }

    if (
      typeof sortPrice !== 'string' ||
      !['', 'lowToHigh', 'highToLow'].includes(sortPrice)
    ) {
      throw 'Invalid price sorting option';
    }

    if (availability === undefined) {
      availability = '';
    }

    if (
      typeof availability !== 'string' ||
      !['', 'available', 'unavailable'].includes(availability)
    ) {
      throw 'Invalid availability option';
    }
  } catch (e) {
    return sendError(req, res, 400, e instanceof Error ? e.message : e);
  }

  try {
    const listings = await getAllListings();
    let listingsResult = listings.filter((listing) => {
      return listing.isActive === true &&
        listing.category.toLowerCase().includes(searchTerm.toLowerCase());
    });

    for (const listing of listingsResult) {
      if (
        !listing.artistProfile ||
        typeof listing.artistProfile.isAvailable !== 'boolean'
      ) {
        throw new Error('Invalid artist availability');
      }

      listing.isAvailable = listing.artistProfile.isAvailable;
    }

    if (availability === 'available') {
      listingsResult = listingsResult.filter((listing) => listing.isAvailable === true);
    } else if (availability === 'unavailable') {
      listingsResult = listingsResult.filter((listing) => listing.isAvailable === false);
    }

    if (sortPrice === 'lowToHigh') {
      listingsResult.sort((a, b) => a.priceCents - b.priceCents);
    } else if (sortPrice === 'highToLow') {
      listingsResult.sort((a, b) => b.priceCents - a.priceCents);
    }

    listingsResult = listingsResult.map((listing) => ({
      ...listing,
      _id: listing._id.toString(),
      artistId: listing.artistId.toString()
    }));

    const user = req.session.user;
    const authenticated = Boolean(user);

    return res.status(200).render('searchresults', {
      title: 'Search Results',
      authenticated: authenticated,
      unauthenticated: !authenticated,
      artist: authenticated && user.role === 'artist',
      customer: authenticated && user.role === 'customer',
      searchTerm: searchTerm,
      listingsResult: listingsResult,
      sortPrice: sortPrice,
      availability: availability
    });
  } catch (e) {
    return sendError(req, res, 500, 'Unable to load search results');
  }
});

export default router;
