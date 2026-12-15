import {users} from '../config/mongoCollections.js';
import {hash, compare} from 'bcrypt';
import { ObjectId } from 'mongodb';

import {
  validateAvailability,
  validateBio,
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

  //Get user collection
  const userCollection = await users();

  const existingUserName = await userCollection.findOne(
    {displayName: displayName},
    {collation: {locale: 'en', strength: 2}}
  );

  if(existingUserName){
    throw 'There is already a user with that username';
  }

  if(typeof role !== 'string' || !['artist', 'customer'].includes(role)){
    throw 'Role must be artist or customer';
  }

  //Check email already exists
  const existingUser = await userCollection.findOne({
    email: email
  });

  if(existingUser){
    throw 'There is already a user with that email';
  }

  //Hash password using 16 rounds
  const hashedPassword = await hash(password, 16);

  const newUser = {
    displayName: displayName,
    email: email,
    hashedPassword: hashedPassword,
    role: role,
    artistProfile: role === 'artist' ? {
      bio: '',
      isAvailable: false,
      paymentMethods: []
    } : null,
    commissions: [],
    artworks: [],
    createdAt: new Date()
  };

  //Insert new user into DB
  const insertInfo = await userCollection.insertOne(newUser);

  if(!insertInfo.acknowledged || !insertInfo.insertedId){
    throw 'Could not create user';
  }

  return {userCreated: true};
};

export const authenticateUser = async (email, password) => {
  //Validate email
  email = validateEmail(email);

  //Validate password without applying complex rules
  if(typeof password !== 'string' || password.length === 0){
    throw 'Password must be nonempty string';
  }

  //Get users collection
  const userCollection = await users();

  //Find user by email
  const existingUser = await userCollection.findOne({
    email: email
  });

  if(!existingUser){
    throw 'Either the email or password is invalid';
  }

  //Compare supplied password with hash
  const passwordMatch = await compare(
    password, 
    existingUser.hashedPassword
  );

  if(!passwordMatch){
    throw 'Either the email or password is invalid';
  }

  //Return user info w/o hashed password
  return{
    _id: existingUser._id,
    displayName: existingUser.displayName,
    email: existingUser.email,
    role: existingUser.role,
    artistProfile: existingUser.artistProfile,
    createdAt: existingUser.createdAt
  };
};

//Retrieves artist's public profile
export const getArtistById = async (artistId) => {
  if(!ObjectId.isValid(artistId)){
    throw 'Invalid artistId';
  }

  const userCollection = await users();

  const artist = await userCollection.findOne(
    {
      _id: new ObjectId(artistId),
      role: 'artist'
    },
    {
      projection: {
        displayName: 1,
        artistProfile: 1,
        createdAt: 1
      }
    }
  );

  if(!artist){
    throw 'Artist not found';
  }

  return artist;
};

export const updateArtistProfile = async (artistId, bio, isAvailable, paymentMethods) => {
  if(!ObjectId.isValid(artistId)){
    throw 'Invalid artistId';
  }

  bio = validateBio(bio);
  isAvailable = validateAvailability(isAvailable);

  if(!Array.isArray(paymentMethods)){
    throw 'Payment methods must be array';
  }

  paymentMethods = paymentMethods.map((method) => {
    if(typeof method !== 'string' || method.trim().length === 0){
      throw 'Invalid payment method';
    }

    return method.trim();
  });

  paymentMethods = [...new Set(paymentMethods)];

  const userCollection = await users();

  const artist = await userCollection.findOne({
    _id: new ObjectId(artistId),
    role: 'artist'
  });

  if(!artist){
    throw 'Artist not found';
  }

  const updatedArtist = await userCollection.updateOne(
    {_id: new ObjectId(artistId), role: 'artist'},
    {
      $set: {
        'artistProfile.bio': bio,
        'artistProfile.isAvailable': isAvailable,
        'artistProfile.paymentMethods': paymentMethods
      }
    }
  );

  if(updatedArtist.matchedCount === 0){
    throw 'Could not update artist profile';
  }

  return await userCollection.findOne(
    {_id: new ObjectId(artistId)},
    {
      projection: {
        hashedPassword: 0
      }
    }
  );
};