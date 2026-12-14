import {Router} from 'express';
import {ObjectId} from 'mongodb';
import {createArtwork, getArtworkById, updateArtwork, deleteArtwork} from '../data/artwork.js';
import {requireArtist} from '../middleware.js';
import {
  validateListingTitle,
  validateDescription,
  validateCategory,
  validateStyle
} from '../helpers.js';

const router = Router();

const checkArtworkFields = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw 'Request body must be an object';
  }

  return {
    title: validateListingTitle(body.title),
    description: validateDescription(body.description),
    category: validateCategory(body.category),
    style: validateStyle(body.style)
  };
};

const checkArtworkImage = (file) => {
  if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
    throw 'Please select an image file';
  }

  if (file.buffer.length > 5 * 1024 * 1024) {
    throw 'Image cannot be larger than 5 MB';
  }

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
    throw 'Image must be JPEG, PNG, or WebP';
  }
};

const renderArtwork = (req, res, artwork, status = 200, error = '', editValues = artwork) => {
  const user = req.session.user;
  const authenticated = Boolean(user);

  return res.status(status).render('artwork', {
    title: artwork.title,
    authenticated: authenticated,
    artist: authenticated && user.role === 'artist',
    customer: authenticated && user.role === 'customer',
    isOwner: authenticated && user.role === 'artist' &&
      user._id.toString() === artwork.artistId.toString(),
    error: error,
    editValues: {
      title: editValues.title,
      description: editValues.description,
      category: editValues.category,
      style: editValues.style
    },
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
};

router.route('/').post(requireArtist, async (req, res) => {
  if (!req.body && (req.headers['content-type'] || '').toLowerCase().startsWith('multipart/form-data')) {
    return res.status(503).json({error: 'Artwork upload middleware is not connected yet'});
  }

  let fields;

  try {
    fields = checkArtworkFields(req.body);
    checkArtworkImage(req.file);
  } catch (e) {
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  try {
    await createArtwork(
      req.session.user._id.toString(),
      fields.title, fields.description, fields.category, fields.style,
      req.file.buffer, req.file.mimetype
    );

    return res.redirect('/artistdashboard');
  } catch (e) {
    if (e === 'Artist not found') {
      return res.status(404).json({error: 'Artist not found'});
    }

    return res.status(500).json({error: 'Unable to create artwork'});
  }
});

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
    return renderArtwork(req, res, artwork);
  } catch (e) {
    if (e === 'Artwork not found') {
      return res.status(404).json({error: 'Artwork not found'});
    }

    return res.status(500).json({error: 'Unable to load artwork'});
  }
}).post(requireArtist, async (req, res) => {
  let id;

  try {
    id = req.params.id.trim();

    if (!ObjectId.isValid(id)) {
      throw 'Invalid artwork ID';
    }
  } catch (e) {
    return res.status(400).json({error: 'Invalid artwork ID'});
  }

  let artwork;

  try {
    artwork = await getArtworkById(id);
  } catch (e) {
    if (e === 'Artwork not found') {
      return res.status(404).json({error: 'Artwork not found'});
    }

    return res.status(500).json({error: 'Unable to load artwork'});
  }

  const artistId = req.session.user._id.toString();

  if (artwork.artistId.toString() !== artistId) {
    return res.status(403).json({error: 'You can only edit your own artwork'});
  }

  if (!req.body && (req.headers['content-type'] || '').toLowerCase().startsWith('multipart/form-data')) {
    return res.status(503).json({error: 'Artwork upload middleware is not connected yet'});
  }

  const editValues = {};

  for (const field of ['title', 'description', 'category', 'style']) {
    editValues[field] = req.body && typeof req.body[field] === 'string' ? req.body[field] : artwork[field];
  }

  let fields;

  try {
    fields = checkArtworkFields(req.body);

    if (req.file) {
      checkArtworkImage(req.file);
    }
  } catch (e) {
    return renderArtwork(req, res, artwork, 400, e instanceof Error ? e.message : e, editValues);
  }

  try {
    await updateArtwork(
      id, artistId, fields.title, fields.description, fields.category, fields.style,
      req.file ? req.file.buffer : undefined,
      req.file ? req.file.mimetype : undefined
    );

    return res.redirect('/artwork/' + id);
  } catch (e) {
    if (e === 'Artwork not found or does not belong to this artist') {
      return res.status(404).json({error: 'Artwork not found or no longer editable'});
    }

    return renderArtwork(req, res, artwork, 500, 'Unable to update artwork', editValues);
  }
});

router.route('/:id/image').get(async (req, res) => {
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
    let imageData = artwork.imageData;

    if (!imageData || !['image/jpeg', 'image/png', 'image/webp'].includes(artwork.contentType)) {
      return res.status(404).json({error: 'Artwork image not found'});
    }

    if (!Buffer.isBuffer(imageData)) {
      imageData = Buffer.from(imageData.value());
    }

    if (imageData.length === 0) {
      return res.status(404).json({error: 'Artwork image not found'});
    }

    res.type(artwork.contentType);
    return res.send(imageData);
  } catch (e) {
    if (e === 'Artwork not found') {
      return res.status(404).json({error: 'Artwork not found'});
    }

    return res.status(500).json({error: 'Unable to load artwork image'});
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
