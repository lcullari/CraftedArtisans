import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {getArtworkById} from '../data/artwork.js';

const router = Router();

router.route('/:id').get(async (req, res) => {
  let id;

  try {
    id = req.params.id.trim();

    if (!ObjectId.isValid(id)) {
      throw 'Invalid artwork ID';
    }
  } catch (e) {
    return res.status(400).json({error: 'Invalid artwork ID'});
  }

  try {
    const artwork = await getArtworkById(id);
    const user = req.session.user;
    const authenticated = Boolean(user);

    return res.status(200).render('artwork', {
      title: artwork.title,
      authenticated: authenticated,
      artist: authenticated && user.role === 'artist',
      customer: authenticated && user.role === 'customer',
      artwork: {
        _id: artwork._id.toString(),
        artistId: artwork.artistId.toString(),
        title: artwork.title,
        description: artwork.description,
        category: artwork.category,
        style: artwork.style,
        createdAt: artwork.createdAt
      }
    });
  } catch (e) {
    if (e === 'Artwork not found') {
      return res.status(404).json({error: 'Artwork not found'});
    }

    return res.status(500).json({error: 'Unable to load artwork'});
  }
});

export default router;
