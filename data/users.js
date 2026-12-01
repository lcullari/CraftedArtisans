//TODO: Add for CraftedArtisan
// Import your MongoDB collections and bcrypt/bcryptjs here.
// Implement the TWO data functions required by the specification.
import {users} from '../config/mongoCollections.js';
import {hash, compare} from 'bcrypt';

import {
  getCurrentDate,
  getCurrentDateTime,
  validateName,
  validateUsername,
  validatePassword,
  validateFavoriteEventType,
  validateDisplayPreferences,
  validateAccountRole
} from '../helpers.js';


export const createUser = async (
  firstName,
  lastName,
  username,
  password,
  favoriteEventType,
  displayPreferences,
  accountRole
) => {
  //Validate and format registration inputs
  firstName = validateName(firstName);
  lastName = validateName(lastName);
  username = validateUsername(username);
  password = validatePassword(password);
  favoriteEventType = validateFavoriteEventType(favoriteEventType);
  displayPreferences = validateDisplayPreferences(displayPreferences);
  accountRole = validateAccountRole(accountRole);

  //Get user collection
  const userCollection = await users();

  //Check username already exists
  const existingUser = await userCollection.findOne({
    username: {$regex: `^${username}$`, $options: 'i'}
  });

  if(existingUser){
    throw 'There is already a user with that username';
  }

  //Hash password using 16 rounds
  const hashedPassword = await hash(password, 16);

  const newUser = {
    firstName: firstName,
    lastName: lastName,
    username: username,
    hashedPassword: hashedPassword,
    favoriteEventType: favoriteEventType,
    displayPreferences: displayPreferences,
    accountRole: accountRole,
    registeredDate: getCurrentDate(),
    lastLogin: null
  };

  //Insert new user into DB
  await userCollection.insertOne(newUser);

  return {userCreated: true};
};

export const authenticateUser = async (username, password) => {
  //Validate username
  username = validateUsername(username);

  //Validate password without applying complex rules
  if(typeof password !== 'string' || password.length === 0){
    throw 'Password must be nonempty string';
  }

  //Get users collection
  const userCollection = await users();

  //Find user by username
  const existingUser = await userCollection.findOne({
    username: username
  });

  if(!existingUser){
    throw 'Either the username or password is invalid';
  }

  //Comapre supplied password with hash
  const passwordMatch = await compare(
    password, 
    existingUser.hashedPassword
  );

  if(!passwordMatch){
    throw 'Either the username or password is invalid';
  }

  //Make last login date and time
  const lastLogin = getCurrentDateTime();

  //Update user's last login
  await userCollection.updateOne(
    {username: username},
    {$set: {lastLogin: lastLogin}}
  );

  //Return user info w/o hashed password
  return{
    firstName: existingUser.firstName,
    lastName: existingUser.lastName,
    username: existingUser.username,
    favoriteEventType: existingUser.favoriteEventType,
    displayPreferences: existingUser.displayPreferences,
    accountRole: existingUser.accountRole,
    registeredDate: existingUser.registeredDate,
    lastLogin: lastLogin
  };
};
