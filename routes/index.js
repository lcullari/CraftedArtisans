// Here you will import route files and export the constructor method as shown in lecture code and worked in previous labs.

import authRoutes from './auth_routes.js';
import homeRoutes from './home.js';
import searchRoutes from './search.js';
import artworkRoutes from './artwork.js';
import listingRoutes from './listings.js';
import artistRoutes from './artists.js';
import profileRoutes from './profile.js';
import dashboardRoutes from './dashboards.js';
import commissionRoutes from './commissions.js';
import messageRoutes from './messages.js';
import reviewRoutes from './reviews.js';

const constructorMethod = (app) => {
  app.use('/', authRoutes);
  app.use('/', homeRoutes);
  app.use('/', searchRoutes);
  app.use('/artwork', artworkRoutes);
  app.use('/commissionlisting', listingRoutes);
  app.use('/artist', artistRoutes);
  app.use('/', profileRoutes);
  app.use('/', dashboardRoutes);
  app.use('/', commissionRoutes);
  app.use('/', messageRoutes);
  app.use('/', reviewRoutes);

  app.use((req, res) => {
    return res.status(404).render('error', {
      title: 'Error',
      error: 'Page not found'
    });
  });
};

export default constructorMethod;
