import {Router} from 'express';
import {createReview, updateReview} from '../data/reviews.js';
import {requireCommissionCustomer, requireReviewAuthor} from '../middleware.js';
import {validateRating, validateReviewComment, sendError} from '../helpers.js';

const router = Router();

const saveReview = async (req, res) => {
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
    return sendError(req, res, 400, e instanceof Error ? e.message : e);
  }

  try {
    const userId = req.session.user._id.toString();
    let review;

    if (res.locals.review) {
      review = await updateReview(req.params.id, userId, rating, comment);
    } else {
      review = await createReview(req.params.id, userId, rating, comment);
    }

    return res.redirect('/artist/' + review.artistId.toString());
  } catch (e) {
    if (e === 'Commission not found' || e === 'Review not found or does not belong to customer') {
      return sendError(req, res, 404, e);
    }

    if (e === 'Only customer can review commission') {
      return sendError(req, res, 403, e);
    }

    if (
      e === 'Only completed commissions can be reviewed' ||
      e === 'You have already reviewed this artist'
    ) {
      return sendError(req, res, 400, e);
    }

    if (e?.code === 11000) {
      return sendError(req, res, 400, 'You have already reviewed this artist');
    }

    return sendError(req, res, 500, 'Unable to save review');
  }
};

router.route('/commission/:id/review').post(requireCommissionCustomer, saveReview);
router.route('/review/:id').post(requireReviewAuthor, saveReview);

export default router;
