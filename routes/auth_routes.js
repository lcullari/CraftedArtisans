import {Router} from 'express';
import {createUser, authenticateUser} from '../data/users.js';
import {
  validateDisplayName,
  validateEmail,
  validatePassword
} from '../helpers.js';
import {requireAuth} from '../middleware.js';

const router = Router();



router
//GET register & POST register
  .route('/register')
  .get(async (req, res) => {
    if (req.session.user) {
      return res.redirect('/');
    }

    return res.render('register', {title: 'Register'});
  })
  .post(async (req, res) => {
    if (req.session.user) {
      return res.redirect('/');
    }

    let displayName;
    let email;
    let password;
    let role;

    try {
      const body = req.body || {};
      displayName = validateDisplayName(body.displayName);
      email = validateEmail(body.email);
      password = validatePassword(body.password);
      role = body.role;

      if (typeof role !== 'string' || !['artist', 'customer'].includes(role)) {
        throw 'Role must be artist or customer';
      }
    } catch (e) {
      return res.status(400).render('register', {
        title: 'Register',
        error: e instanceof Error ? e.message : e
      });
    }

    try {
      const result = await createUser(displayName, email, password, role);

      if (!result || result.userCreated !== true) {
        throw new Error('Could not create user');
      }

      return res.redirect('/signin');
    } catch (e) {
      if (e === 'There is already a user with that username') {
        return res.status(400).render('register', {
          title: 'Register',
          error: 'There is already an account with that email'
        });
      }

      return res.status(500).render('register', {
        title: 'Register',
        error: 'Unable to register. Please try again later.'
      });
    }
  });

router

// GET signin, POST signin
  .route('/signin')
  .get(async (req, res) => {
    if (req.session.user) {
      return res.redirect('/');
    }

    return res.render('signin', {title: 'Sign In'});
  })
  .post(async (req, res) => {
    if (req.session.user) {
      return res.redirect('/');
    }

    let email;
    let password;

    try {
      const body = req.body || {};
      email = validateEmail(body.email);
      password = body.password;

      if (typeof password !== 'string' || password.length === 0) {
        throw 'Password must be a nonempty string';
      }
    } catch (e) {
      return res.status(400).render('signin', {
        title: 'Sign In',
        error: e instanceof Error ? e.message : e
      });
    }

    let user;

    try {
      user = await authenticateUser(email, password);
    } catch (e) {
      if (
        e === 'Either the email or password is invalid' ||
        e === 'Either the username or password is invalid'
      ) {
        return res.status(401).render('signin', {
          title: 'Sign In',
          error: 'Either the email or password is invalid'
        });
      }

      return res.status(500).render('signin', {
        title: 'Sign In',
        error: 'Unable to sign in. Please try again later.'
      });
    }

    req.session.user = {
      _id: user._id.toString(),
      displayName: user.displayName,
      email: user.email,
      role: user.role
    };

    return res.redirect('/');
  });

router.route('/signout').post(requireAuth, async (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        error: 'Unable to sign out. Please try again later.'
      });
    }

    res.clearCookie('EventAuthState');
    return res.redirect('/');
  });
});

export default router;
