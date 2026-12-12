// Setup your Express server, Handlebars view engine, request-body parsing,
// static assets, express-session, custom middleware, routes, and server here.

/*
Important middleware/order requirements from the Lab 10 specification:

1. Enable URL-encoded form parsing before your application routes:
   app.use(express.urlencoded({ extended: true }));

2. Serve the public folder for CSS and client-side JavaScript.

3. Configure express-session BEFORE any custom middleware that reads req.session.
   The session cookie MUST be named: EventAuthState

   Example configuration from the assignment:

   app.use(
     session({
       name: 'EventAuthState',
       secret: 'some secret string!',
       resave: false,
       saveUninitialized: false
     })
   );

4. Register the global requestLogger middleware after express-session so it can
   inspect req.session.user.

5. Register your application routes after the required middleware.

Your four custom middleware functions are:
- requestLogger
- redirectIfAuthenticated
- requireAuthentication
- requireOrganizer

The route-specific middleware should be attached in the routes file as described
in the assignment. In particular, GET /organizer must use middleware chaining:

requireAuthentication -> requireOrganizer -> route handler

Do not create separate middleware functions for routes that share the same behavior.
*/
import express from 'express';
import session from 'express-session';
import exphbs from 'express-handlebars';
import configRoutes from './routes/index.js';
import {requestLogger} from './middleware.js';

const app = express();

//Config Handlebars
app.engine('handlebars', exphbs.engine({
   defaultLayout: 'main',
   layoutsDir: './views/layouts'
}));

app.set('view engine', 'handlebars');
app.set('views', './views');

//Parse URL
app.use(express.json());
app.use(express.urlencoded({extended: true}));

//Serve CSS and JS
app.use('/public', express.static('public'))

//Config sessions
app.use(
   session({
      name: 'EventAuthState',
      secret: 'some secret string',
      saveUninitialized: false,
      resave: false
   })
);

//Log every app request
app.use(requestLogger);

//Reg app routes
configRoutes(app);

//Start server
app.listen(3000, () => {
   console.log("We've now got a server!");
   console.log('Your routes will be running on http://localhost:3000');
});
