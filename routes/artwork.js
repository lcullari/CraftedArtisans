import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {getArtworkById, deleteArtwork} from '../data/artwork.js';
import {requireArtist} from '../middleware.js';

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

router.route('/:id/delete').post(requireArtist, async (req, res) => {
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
    const artistId = req.session.user._id.toString();

    if (artwork.artistId.toString() !== artistId) {
      return res.status(403).json({error: 'You can only delete your own artwork'});
    }

    await deleteArtwork(id, artistId);
    return res.redirect('/artistdashboard');
  } catch (e) {
    if (e === 'Artwork not found' || e === 'Artwork not found or does not belong to this artist') {
      return res.status(404).json({error: 'Artwork not found or no longer editable'});
    }

    return res.status(500).json({error: 'Unable to delete artwork'});
  }
});

export default router;
