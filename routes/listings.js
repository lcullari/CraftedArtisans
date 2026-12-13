import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {getListingById} from '../data/listings.js';
import {getArtistById} from '../data/users.js';

const router = Router();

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
      listing: {
        ...listing,
        _id: listing._id.toString(),
        artistId: listing.artistId.toString()
      },
      isAvailable: listingArtist.artistProfile.isAvailable
    });
  } catch (e) {
    if (e === 'Listing not found' || e === 'Artist not found') {
      return res.status(404).json({error: 'Listing or artist not found'});
    }

    return res.status(500).json({error: 'Unable to load commission listing'});
  }
});

export default router;
