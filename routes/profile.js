import {Router} from 'express';
import {getArtistById, updateArtistProfile} from '../data/users.js';
import {validateBio, validateAvailability, validatePaymentMethod} from '../helpers.js';

const router = Router();

router.route('/profile').get(async (req, res) => {
  if (!req.session.user) {
    return res.redirect('/signin');
  }

  const user = req.session.user;

  if (!['artist', 'customer'].includes(user.role)) {
    return res.status(403).json({error: 'Invalid account role'});
  }

  try {
    const profileUser = {
      _id: user._id.toString(),
      displayName: user.displayName,
      email: user.email,
      role: user.role
    };
    let paymentMethodsText = '';

    if (user.role === 'artist') {
      const artist = await getArtistById(profileUser._id);
      profileUser.displayName = artist.displayName;
      profileUser.artistProfile = artist.artistProfile;
      profileUser.createdAt = artist.createdAt;
      paymentMethodsText = artist.artistProfile.paymentMethods.join(', ');
    }

    return res.status(200).render('profile', {
      title: 'Your Profile',
      authenticated: true,
      artist: user.role === 'artist',
      customer: user.role === 'customer',
      user: profileUser,
      paymentMethodsText: paymentMethodsText
    });
  } catch (e) {
    if (e === 'Artist not found') {
      return res.status(404).json({error: 'Artist not found'});
    }

    return res.status(500).json({error: 'Unable to load your profile'});
  }
}).post(async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({error: 'Authentication required'});
  }

  const user = req.session.user;

  if (user.role !== 'artist') {
    return res.status(403).json({error: 'Only artists can update their profile'});
  }

  let bio;
  let isAvailable;
  let paymentMethods;

  try {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw 'Request body must be an object';
    }

    bio = validateBio(body.bio);
    isAvailable = validateAvailability(body.isAvailable);

    if (!Array.isArray(body.paymentMethods)) {
      throw 'Payment methods must be an array';
    }

    paymentMethods = body.paymentMethods.map((method) => validatePaymentMethod(method));
  } catch (e) {
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  try {
    const updatedArtist = await updateArtistProfile(
      user._id.toString(), bio, isAvailable, paymentMethods
    );

    if (!updatedArtist) {
      throw new Error('Could not update artist profile');
    }

    return res.json({redirect: '/profile'});
  } catch (e) {
    if (e === 'Artist not found') {
      return res.status(404).json({error: 'Artist not found'});
    }

    return res.status(500).json({error: 'Unable to update your profile'});
  }
});

export default router;
