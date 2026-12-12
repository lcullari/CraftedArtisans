import {commissions, users} from '../config/mongoCollections.js';

import {
    validateListingTitle,
    validateDescription,
    validateCategory,
    validateStyle,
    validatePrice,
    validatePaymentMethod,
    validateCommissionStatus
} from '../helpers.js';

import { ObjectId } from 'mongodb';

//Create new commission request
export const createCommission = async (
    artistId,
    userId,
    title,
    description,
    category,
    style,
    priceCents,
    paymentMethod
) => {
    //Validate Ids
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    //Validate commission info
    title = validateListingTitle(title);
    description = validateDescription(description);
    category = validateCategory(category);
    style = validateStyle(style);
    priceCents = validatePrice(priceCents);
    paymentMethod = validatePaymentMethod(paymentMethod);

    //Get user collection
    const userCollection = await users();

    //Check artist exists and accepting commissions
    const artist = await userCollection.findOne({
        _id: new ObjectId(artistId),
        role: 'artist'
    });

    if(!artist){
        throw 'Artist not found';
    }

    if(!artist.artistProfile || artist.artistProfile.isAvailable !== true){
        throw 'Artist not accepting commissions';
    }

    //Check customer exists
    const customer = await userCollection.findOne({
        _id: new ObjectId(userId),
        role: 'customer'
    });

    if(!customer){
        throw 'Customer not found';
    }

    //Check artist accepts selected payment method
    if(!Array.isArray(artist.artistProfile.paymentMethods) || !artist.artistProfile.paymentMethods.includes(paymentMethod)){
        throw 'Artist does not accept this payment method';
    }

    //Get commission collection
    const commissionCollection = await commissions();

    //Create new commission
    const newCommission = {
        artistId: new ObjectId(artistId),
        userId: new ObjectId(userId),
        title: title,
        description: description,
        category: category,
        style: style,
        priceCents: priceCents,
        paymentMethod: paymentMethod,
        createdAt: new Date(),
        completedAt: null,
        status: 'requested'
    };

    //Insert commission into DB
    const insertInfo = await commissionCollection.insertOne(newCommission);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create commission';
    }

    //Add commissionId to artist and customer
    const updateInfo = await userCollection.updateMany(
        {
            _id: {$in: [new ObjectId(artistId), new ObjectId(userId)]}
        },
        {
            $addToSet: {
                commissions: insertInfo.insertedId
            }
        }
    );

    if(!updateInfo.acknowledged || updateInfo.matchedCount !== 2){
        throw 'Could not add commission to users';
    }

    return {
        ...newCommission,
        _id: insertInfo.insertedId
    };
};

//Get commission by Id
export const getCommissionById = async (commissionId) => {
    //Validate commissionId
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    //Get commissions collection
    const commissionCollection = await commissions();

    //Find commission
    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    return existingCommission;
};

//Get all commissions belonging to customer
export const getCommissionsByUser = async (userId) => {
    //Validate userId
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const commissionCollection = await commissions();

    //Find customer commissions
    const userCommissions = await commissionCollection.find({
        userId: new ObjectId(userId)
    }).sort({
        createdAt: -1
    }).toArray();

    return userCommissions;
};

//Get all commissions belonging to artist
export const getCommissionsByArtist = async (artistId) => {
    //Validate artistId
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    const commissionCollection = await commissions();

    //Find artist commissions
    const artistCommissions = await commissionCollection.find({
        artistId: new ObjectId(artistId)
    }).sort({
        createdAt: -1
    }).toArray();

    return artistCommissions;
};

//Update commission status
export const updateCommissionStatus = async (
    commissionId,
    userId,
    status
) => {
    //Validate Ids
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    //Validate status
    status = validateCommissionStatus(status);

    //Get commissions collection
    const commissionCollection = await commissions();

    //Find commission
    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId) 
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    //Get user collection
    const userCollection = await users();

    //Find user making update
    const existingUser = await userCollection.findOne({
        _id: new ObjectId(userId)
    });

    if(!existingUser){
        throw 'User not found';
    }

    //Check whether user is artist or customer
    const isArtist = existingCommission.artistId.toString() === userId.toString();
    const isCustomer = existingCommission.userId.toString() === userId.toString();

    if(!isArtist && !isCustomer){
        throw 'User does not belong to commission';
    }

    //Check allowed status change
    let allowedStatuses = [];

    if(isArtist && existingCommission.status === 'requested'){
        allowedStatuses = ['accepted', 'rejected'];
    }
    else if(isArtist && existingCommission.status === 'accepted'){
        allowedStatuses = ['in_progress'];
    }
    else if(isArtist && existingCommission.status === 'in_progress'){
        allowedStatuses = ['awaiting_approval'];
    }
    else if(isCustomer && existingCommission.status === 'awaiting_approval'){
        allowedStatuses = ['completed', 'in_progress'];
    }

    if(!allowedStatuses.includes(status)){
        throw 'Invalid commission status change';
    }

    //Update commission status
    const updatedInfo = await commissionCollection.updateOne(
        {
            _id: new ObjectId(commissionId)
        },
        {
            $set: {
                status: status,
                completedAt: status === 'completed' ? new Date(): null
            }
        }
    );

    if(!updatedInfo.acknowledged || updatedInfo.matchedCount !== 1){
        throw 'Could not update commission';
    }

    //Return updated commission
    return await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });
};