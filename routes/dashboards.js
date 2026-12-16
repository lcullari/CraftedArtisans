import {Router} from 'express';
import {getListingsByArtist} from '../data/listings.js';
import {getArtworkByArtist} from '../data/artwork.js';
import {getArtistById, updateArtistProfile} from '../data/users.js';
import {validateAvailability} from '../helpers.js';
import {getCommissionsByArtist, getCommissionsByUser} from '../data/commissions.js';
import {requireArtist, requireArtistPage, requireCustomer, requireCustomerPage, requirePageAuth} from '../middleware.js';

const router = Router();

router.route('/dashboard/artist').get(requirePageAuth, requireArtistPage, async (req, res) => {
  return res.redirect('/artistdashboard');
});

router.route('/artistdashboard').get(requirePageAuth, requireArtistPage, async (req, res) => {
  const user = req.session.user;

  try {
    const userId = user._id.toString();
    const artist = await getArtistById(userId);
    const artworks = await getArtworkByArtist(userId);
    const listings = await getListingsByArtist(userId);
    const commissions = await getCommissionsByArtist(userId);
    const commissionList = commissions.map((commission) => ({
      ...commission,
      _id: commission._id.toString(),
      artistId: commission.artistId.toString(),
      userId: commission.userId.toString()
    }));

    return res.status(200).render('artistdashboard', {
      title: 'Artist Dashboard',
      authenticated: true,
      artist: true,
      customer: false,
      user: {
        _id: userId,
        displayName: artist.displayName,
        email: user.email,
        role: user.role,
        artistProfile: artist.artistProfile
      },
      artworks: artworks.map((artwork) => ({
        _id: artwork._id.toString(),
        title: artwork.title,
        category: artwork.category,
        style: artwork.style
      })),
      listings: listings.map((listing) => ({
        ...listing,
        _id: listing._id.toString(),
        artistId: listing.artistId.toString()
      })),
      commissions: commissionList,
      incomingRequests: commissionList.filter((commission) => commission.status === 'requested'),
      activeCommissions: commissionList.filter((commission) =>
        ['accepted', 'in_progress', 'awaiting_approval'].includes(commission.status)),
      completedCommissions: commissionList.filter((commission) => commission.status === 'completed'),
      rejectedCommissions: commissionList.filter((commission) => commission.status === 'rejected')
    });
  } catch (e) {
    return res.status(500).json({error: 'Unable to load artist dashboard'});
  }
});

router.route('/dashboard/artist/availability').post(requireArtist, async (req, res) => {
  let isAvailable;

  try {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw 'Request body must be an object';
    }

    isAvailable = body.isAvailable;

    if (isAvailable === 'true') {
      isAvailable = true;
    } else if (isAvailable === 'false') {
      isAvailable = false;
    }

    isAvailable = validateAvailability(isAvailable);
  } catch (e) {
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  try {
    const artistId = req.session.user._id.toString();
    const artist = await getArtistById(artistId);
    const updatedArtist = await updateArtistProfile(
      artistId, artist.artistProfile.bio, isAvailable, artist.artistProfile.paymentMethods
    );

    if (!updatedArtist) {
      throw new Error('Could not update artist profile');
    }

    return res.json({redirect: '/artistdashboard'});
  } catch (e) {
    if (e === 'Artist not found') {
      return res.status(404).json({error: 'Artist not found'});
    }

    return res.status(500).json({error: 'Unable to update availability'});
  }
});

router.route('/customerdashboard').get(requirePageAuth, requireCustomerPage, async (req, res) => {
  const user = req.session.user;

  try {
    const userId = user._id.toString();
    const commissions = await getCommissionsByUser(userId);
    const commissionList = [];

    for (const commission of commissions) {
      const artist = await getArtistById(commission.artistId.toString());
      commissionList.push({
        ...commission,
        _id: commission._id.toString(),
        artistId: commission.artistId.toString(),
        userId: commission.userId.toString(),
        artistName: artist.displayName
      });
    }

    return res.status(200).render('customerdashboard', {
      title: 'Customer Dashboard',
      authenticated: true,
      artist: false,
      customer: true,
      user: {
        _id: userId,
        displayName: user.displayName,
        email: user.email,
        role: user.role
      },
      commissions: commissionList,
      pendingCommissions: commissionList.filter((commission) => commission.status === 'requested'),
      activeCommissions: commissionList.filter((commission) =>
        ['accepted', 'in_progress', 'awaiting_approval'].includes(commission.status)),
      completedCommissions: commissionList.filter((commission) => commission.status === 'completed')
    });
  } catch (e) {
    return res.status(500).json({error: 'Unable to load customer dashboard'});
  }
});

export default router;
