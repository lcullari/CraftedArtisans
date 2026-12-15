import {randomBytes} from 'node:crypto';
import express from 'express';
import session from 'express-session';
import exphbs from 'express-handlebars';
import configRoutes from './routes/index.js';
import {requestLogger} from './middleware.js';

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const configuredSessionSecret = process.env.SESSION_SECRET;
const sessionSecret = configuredSessionSecret ||
   (isProduction ? null : randomBytes(32).toString('hex'));

if (!sessionSecret) {
   throw new Error('SESSION_SECRET must be set in production');
}
if (sessionSecret.length < 32) {
   throw new Error('SESSION_SECRET must be at least 32 characters long');
}

//Config Handlebars, added eq for commission.handlebars
app.engine('handlebars', exphbs.engine({
   defaultLayout: 'main',
   layoutsDir: './views/layouts',
   helpers: {
      eq: (a, b) => a === b
   }
}));

app.set('view engine', 'handlebars');
app.set('views', './views');

//Parse URL
app.use(express.json());
app.use(express.urlencoded({extended: true}));

//Serve CSS and JS
app.use('/public', express.static('public'))
app.use('/jquery', express.static('node_modules/jquery/dist'));

//Config sessions
app.use(
   session({
      name: 'EventAuthState',
      secret: sessionSecret,
      saveUninitialized: false,
      resave: false,
      cookie: {
         httpOnly: true,
         sameSite: 'lax',
         secure: isProduction
      }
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
