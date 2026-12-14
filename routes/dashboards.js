import {Router} from 'express';
import {getListingsByArtist} from '../data/listings.js';
import {getCommissionsByArtist, getCommissionsByUser} from '../data/commissions.js';

const router = Router();

router.route('/artistdashboard').get(async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/signin');
  }

  const user = req.session.user;

  if (user.role !== 'artist') {
    return res.status(403).json({error: 'Artist access required'});
  }

  try {
    const userId = user._id.toString();
    const listings = await getListingsByArtist(userId);
    const commissions = await getCommissionsByArtist(userId);

    return res.status(200).render('artistdashboard', {
      title: 'Artist Dashboard',
      authenticated: true,
      artist: true,
      customer: false,
      user: {
        _id: userId,
        displayName: user.displayName,
        email: user.email,
        role: user.role
      },
      listings: listings.map((listing) => ({
        ...listing,
        _id: listing._id.toString(),
        artistId: listing.artistId.toString()
      })),
      commissions: commissions.map((commission) => ({
        ...commission,
        _id: commission._id.toString(),
        artistId: commission.artistId.toString(),
        userId: commission.userId.toString()
      }))
    });
  } catch (e) {
    return res.status(500).json({error: 'Unable to load artist dashboard'});
  }
});

router.route('/customerdashboard').get(async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/signin');
  }

  const user = req.session.user;

  if (user.role !== 'customer') {
    return res.status(403).json({error: 'Customer access required'});
  }

  try {
    const userId = user._id.toString();
    const commissions = await getCommissionsByUser(userId);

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
      commissions: commissions.map((commission) => ({
        ...commission,
        _id: commission._id.toString(),
        artistId: commission.artistId.toString(),
        userId: commission.userId.toString()
      }))
    });
  } catch (e) {
    return res.status(500).json({error: 'Unable to load customer dashboard'});
  }
});

export default router;
