import {Router} from 'express';
import {createMessage, getMessagesByCommission, markMessagesAsRead} from '../data/messages.js';
import {requireMessageParticipant} from '../middleware.js';
import {validateMessage} from '../helpers.js';

const router = Router();

const messageError = (res, error, message) => {
  if (error === 'Commission not found') {
    return res.status(404).json({error: error});
  }

  if (error === 'User does not belong to commission') {
    return res.status(403).json({error: error});
  }

  return res.status(500).json({error: message});
};

router.route('/commission/:id/messages')
  .get(requireMessageParticipant, async (req, res) => {
    try {
      const messages = await getMessagesByCommission(req.params.id, req.session.user._id.toString());

      return res.json(messages.map((message) => ({
        ...message,
        _id: message._id.toString(),
        commissionId: message.commissionId.toString(),
        senderId: message.senderId.toString(),
        receiverId: message.receiverId.toString()
      })));
    } catch (e) {
      return messageError(res, e, 'Unable to load commission messages');
    }
  })
  .post(requireMessageParticipant, async (req, res) => {
    let message;

    try {
      const body = req.body;

      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw 'Request body must be an object';
      }

      message = validateMessage(body.message);
    } catch (e) {
      return res.status(400).json({error: e instanceof Error ? e.message : e});
    }

    try {
      await createMessage(req.params.id, req.session.user._id.toString(), message);
      return res.redirect('/commission/' + req.params.id);
    } catch (e) {
      return messageError(res, e, 'Unable to send commission message');
    }
  });

router.route('/commission/:id/messages/read').post(requireMessageParticipant, async (req, res) => {
  try {
    const result = await markMessagesAsRead(req.params.id, req.session.user._id.toString());
    return res.json(result);
  } catch (e) {
    return messageError(res, e, 'Unable to mark messages as read');
  }
});

export default router;
