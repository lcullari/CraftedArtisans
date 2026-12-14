import {Router} from 'express';
import {createReview} from '../data/reviews.js';
import {requireCommissionCustomer} from '../middleware.js';
import {validateRating, validateReviewComment} from '../helpers.js';

const router = Router();

router.route('/commission/:id/review').post(requireCommissionCustomer, async (req, res) => {
  let rating;
  let comment = null;

  try {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw 'Request body must be an object';
    }

    rating = validateRating(typeof body.rating === 'string' ? Number(body.rating) : body.rating);

    if (body.comment !== undefined && body.comment !== null) {
      if (typeof body.comment !== 'string' || body.comment.trim() !== '') {
        comment = validateReviewComment(body.comment);
      }
    }
  } catch (e) {
    return res.status(400).json({error: e instanceof Error ? e.message : e});
  }

  try {
    const review = await createReview(req.params.id, req.session.user._id.toString(), rating, comment);
    return res.redirect('/artist/' + review.artistId.toString());
  } catch (e) {
    if (e === 'Commission not found') {
      return res.status(404).json({error: 'Commission not found'});
    }

    if (e === 'Only customer can review commission') {
      return res.status(403).json({error: e});
    }

    if (
      e === 'Only completed commissions can be reviewed' ||
      e === 'This commission already has review'
    ) {
      return res.status(400).json({error: e});
    }

    return res.status(500).json({error: 'Unable to submit review'});
  }
});

export default router;
