import {artwork, users} from '../config/mongoCollections.js';
import {hash, compare} from 'bcrypt';

import {
  validateDisplayName,
  validateEmail,
  validatePassword
} from '../helpers.js';


export const createUser = async (
  displayName,
  email,
  password,
  role
) => {
  //Validate and format registration inputs
  displayName = validateDisplayName(displayName);
  email = validateEmail(email);
  password = validatePassword(password);

  if(typeof role !== 'string' || !['artist', 'customer'].includes(role)){
    throw 'Role must be artist or customer';
  }

  //Get user collection
  const userCollection = await users();

  //Check username already exists
  const existingUser = await userCollection.findOne({
    email: email
  });

  if(existingUser){
    throw 'There is already a user with that username';
  }

  //Hash password using 16 rounds
  const hashedPassword = await hash(password, 16);

  const newUser = {
    displayName: displayName,
    email: email,
    hashedPassword: hashedPassword,
    role: role,
    artistProfile: role === 'artist' ? {
      bui: '',
      isAvailable: false
    } : null,
    commissionsIds: [],
    artworkIds: [],
    createdAt: new Date()
  };

  //Insert new user into DB
  const insertInfo = await userCollection.insertOne(newUser);

  if(!insertInfo.acknowledged || !insertInfo.insertId){
    throw 'Could not create user';
  }

  return {userCreated: true};
};

export const authenticateUser = async (email, password) => {
  //Validate username
  email = validateEmail(email);

  //Validate password without applying complex rules
  if(typeof password !== 'string' || password.length === 0){
    throw 'Password must be nonempty string';
  }

  //Get users collection
  const userCollection = await users();

  //Find user by username
  const existingUser = await userCollection.findOne({
    email: email
  });

  if(!existingUser){
    throw 'Either the email or password is invalid';
  }

  //Comapre supplied password with hash
  const passwordMatch = await compare(
    password, 
    existingUser.hashedPassword
  );

  if(!passwordMatch){
    throw 'Either the username or password is invalid';
  }

  //Return user info w/o hashed password
  return{
    _id: existingUser._id,
    displayName: existingUser.displayName,
    email: existingUser.email,
    role: existingUser.role,
    artistProfile: existingUser.artistProfile,
    createdAt: existingUser.createAt
  };
};
