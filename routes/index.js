// Here you will import route files and export the constructor method as shown in lecture code and worked in previous labs.

import authRoutes from './auth_routes.js';
import homeRoutes from './home.js';
import searchRoutes from './search.js';

const constructorMethod = (app) => {
  app.use('/', authRoutes);
  app.use('/', homeRoutes);
  app.use('/', searchRoutes);

  app.use((req, res) => {
    return res.status(404).render('error', {
      title: 'Error',
      error: 'Page not found'
    });
  });
};

export default constructorMethod;
