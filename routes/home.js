import {Router} from 'express';
import {getRandomArtwork} from '../data/artwork.js';

const router = Router();

router.route('/').get(async (req, res) => {
  try {
    const artworkList = await getRandomArtwork();
    const artworks = artworkList.map((artwork) => ({
      _id: artwork._id.toString(),
      artistId: artwork.artistId.toString(),
      title: artwork.title,
      description: artwork.description,
      category: artwork.category,
      style: artwork.style,
      artistName: artwork.artistName
    }));

    const user = req.session.user;
    const authenticated = Boolean(user);

    return res.status(200).render('home', {
      title: 'CraftedArtisans',
      authenticated: authenticated,
      unauthenticated: !authenticated,
      artist: authenticated && user.role === 'artist',
      customer: authenticated && user.role === 'customer',
      artworks: artworks
    });
  } catch (e) {
    return res.status(500).json({error: 'Unable to load the homepage'});
  }
});

export default router;
