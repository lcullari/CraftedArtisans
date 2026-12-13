import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {getArtistById} from '../data/users.js';
import {getArtworkByArtist} from '../data/artwork.js';
import {getListingsByArtist} from '../data/listings.js';
import {getReviewsByArtist} from '../data/reviews.js';

const router = Router();

router.route('/:id').get(async (req, res) => {
  let id;

  try {
    id = req.params.id.trim();

    if (!ObjectId.isValid(id)) {
      throw 'Invalid artist ID';
    }
  } catch (e) {
    return res.status(400).json({error: 'Invalid artist ID'});
  }

  try {
    const artist = await getArtistById(id);

    if (!artist.artistProfile || typeof artist.artistProfile.isAvailable !== 'boolean') {
      throw new Error('Invalid artist profile');
    }

    const artworks = await getArtworkByArtist(id);
    const listings = await getListingsByArtist(id);
    const reviews = await getReviewsByArtist(id);
    const reviewCount = reviews.length;
    let totalRating = 0;
    let averageRating = 0;

    for (const review of reviews) {
      totalRating += review.rating;
    }

    if (reviewCount > 0) {
      averageRating = totalRating / reviewCount;
    }

    const user = req.session.user;
    const authenticated = Boolean(user);

    return res.status(200).render('artistprofile', {
      title: artist.displayName + "'s Profile",
      authenticated: authenticated,
      isArtist: authenticated && user.role === 'artist',
      customer: authenticated && user.role === 'customer',
      artist: {
        _id: artist._id.toString(),
        displayName: artist.displayName,
        artistProfile: artist.artistProfile,
        createdAt: artist.createdAt,
        artworks: artworks.map((artwork) => ({
          _id: artwork._id.toString(),
          title: artwork.title,
          category: artwork.category,
          style: artwork.style
        })),
        listings: listings.map((listing) => ({
          ...listing,
          _id: listing._id.toString(),
          artistId: listing.artistId.toString(),
          isAvailable: artist.artistProfile.isAvailable
        }))
      },
      reviews: reviews.map((review) => ({
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt
      })),
      averageRating: averageRating,
      reviewCount: reviewCount
    });
  } catch (e) {
    if (e === 'Artist not found') {
      return res.status(404).json({error: 'Artist not found'});
    }

    return res.status(500).json({error: 'Unable to load artist profile'});
  }
});

export default router;
