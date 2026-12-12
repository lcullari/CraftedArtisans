import {updates, commissions} from '../config/mongoCollections.js';

import {
    validateDescription,
    validateUpdateType,
    validateCustomerResponse
} from '../helpers.js';

import { ObjectId } from 'mongodb';

//Create new commission update
export const createUpdate = async (
    commissionId,
    artistId,
    description,
    artworkUrl,
    updateType
) => {
    //Validate Ids
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Validate update info
    description = validateDescription(description);
    updateType = validateUpdateType(updateType);

    if(typeof artworkUrl !== 'string' || artworkUrl.trim().length === 0){
        throw 'artworkUrl must be nonempty string';
    }

    artworkUrl = artworkUrl.trim();

    //Get commissions collection
    const commissionCollection = await commissions();

    //Find commission
    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    //Check artist owns commission
    if(existingCommission.artistId.toString() !== artistId.toString()){
        throw 'Artist does not belong to commission';
    }

    //Check commission status
    if(existingCommission.status !== 'in_progress'){
        throw 'Commission must be in progress to add an update';
    }

    //Create update
    const newUpdate = {
        commissionId: new ObjectId(commissionId),
        artistId: new ObjectId(artistId),
        description: description,
        artworkUrl: artworkUrl,
        updateType: updateType,
        customerResponse: updateType === 'final' ? 'pending' : null,
        customerFeedback: null,
        createdAt: new Date()
    };

    //Get updates collection
    const updateCollection = await updates();

    const insertInfo = await updateCollection.insertOne(newUpdate);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create update';
    }

    //If final update, move commission to awaiting approval
    if(updateType === 'final'){
        const statusInfo = await commissionCollection.updateOne(
            {
                _id: new ObjectId(commissionId),
                status: 'in_progress'
            },
            {
                $set: {
                    status: 'awaiting_approval'
                }
            }
        );

        if(!statusInfo.acknowledged || statusInfo.modifiedCount !== 1){
            throw 'Could not update commission status';
        }
    }

    return {
        ...newUpdate,
        _id: insertInfo.insertedId
    };
};

//Get all updates for commission
export const getUpdatesByCommission = async (
    commissionId,
    userId
) => {
    //Validate Ids
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const commissionCollection = await commissions();

    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    const isArtist = existingCommission.artistId.toString() === userId.toString();
    const isCustomer = existingCommission.userId.toString() === userId.toString();

    if(!isArtist && !isCustomer){
        throw 'User does not belong to commission';
    }

    //Get updates
    const updateCollection = await updates();

    const commissionUpdates = await updateCollection.find({
        commissionId: new ObjectId(commissionId)
    }).sort({
        createdAt: 1
    }).toArray();

    return commissionUpdates;
};

//Customer responds to final update
export const respondToUpdate = async (
    updateId,
    userId,
    customerResponse,
    customerFeedback
) => {
    if(!ObjectId.isValid(updateId)){
        throw 'Invalid updateId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    customerResponse = validateCustomerResponse(customerResponse);

    //Validate feedback
    if(customerResponse === 'revision_requested'){
        customerFeedback = validateDescription(customerFeedback);
    }
    else{
        customerFeedback = null;
    }

    const updateCollection = await updates();

    const existingUpdate = await updateCollection.findOne({
        _id: new ObjectId(updateId)
    });

    if(!existingUpdate){
        throw 'Update not found';
    }

    //Check if final
    if(existingUpdate.updateType !== 'final'){
        throw 'Customer can only respond to final updates';
    }

    //Check whether user is customer
    const commissionCollection = await commissions();

    const existingCommission = await commissionCollection.findOne({
        _id: existingUpdate.commissionId
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    if(existingCommission.userId.toString() !== userId.toString()){
        throw 'Only customer can respond to this update';
    }

    //Check final update pending
    if(existingUpdate.customerResponse !== 'pending'){
        throw 'Customer has already responded to this update';
    }

    if(existingCommission.status !== 'awaiting_approval'){
        throw 'Commission is not awaiting approval';
    }

    //Update customer response
    const updateInfo = await updateCollection.updateOne(
        {
            _id: new ObjectId(updateId),
            customerResponse: 'pending'
        },
        {
            $set: {
                customerResponse: customerResponse,
                customerFeedback: customerFeedback
            }
        }
    );

    if(!updateInfo.acknowledged || updateInfo.modifiedCount !== 1){
        throw 'Could not update customer response';
    }

    //Update commission status if revision requested
    if(customerResponse === 'revision_requested'){
        const statusInfo = await commissionCollection.updateOne(
            {
                _id: existingCommission._id,
                status: 'awaiting_approval'
            },
            {
                $set: {
                    status: 'in_progress'
                }
            }
        );

        if(!statusInfo.acknowledged || statusInfo.modifiedCount !== 1){
            throw 'Could not update commission status';
        }
    }
    else{
        //Complete commission after customer approval
        const statusInfo = await commissionCollection.updateOne(
            {
                _id: existingCommission._id,
                status: 'awaiting_approval'
            },
            {
                $set: {
                    status: 'completed',
                    completedAt: new Date()
                }
            }
        );

        if(!statusInfo.acknowledged || statusInfo.modifiedCount !== 1){
            throw 'Could not complete commission';
        }
    }

    //Return updated update
    return await updateCollection.findOne({
        _id: new ObjectId(updateId)
    });
};