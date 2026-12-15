import {MongoClient} from 'mongodb';
import {mongoConfig} from './settings.js';

let _connection = undefined;
let _db = undefined;

const dbConnection = async () => {
  if (!_connection) {
    _connection = await MongoClient.connect(mongoConfig.serverUrl);
    _db = _connection.db(mongoConfig.database);

    await _db.collection('users').createIndex(
      {email: 1},
      {unique: true}
    );

    await _db.collection('users').createIndex(
      {displayName: 1},
      {
        unique: true,
        collation: {locale: 'en', strength: 2}
      }
    );
  }

  return _db;
};
const closeConnection = async () => {
  await _connection.close();
};

export {dbConnection, closeConnection};
