import {messages, commissions} from '../config/mongoCollections.js';

import {
    validateMessage
} from '../helpers.js';

import { ObjectId } from 'mongodb';

//Create new message
export const createMessage = async (
    commissionId,
    senderId,
    message
) => {
    //Validate Ids
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    if(!ObjectId.isValid(senderId)){
        throw 'Invalid senderId';
    }

    //Validate message
    message = validateMessage(message);

    const commissionCollection = await commissions();

    //Find commission
    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    //Check whether sender belongs to commission
    const isArtist = existingCommission.artistId.toString() === senderId.toString();
    const isCustomer = existingCommission.userId.toString() === senderId.toString();

    if(!isArtist && !isCustomer){
        throw 'User does not belong to commission';
    }

    //Find other person in commission
    const receiverId = isArtist ? existingCommission.userId : existingCommission.artistId;

    //Create message
    const newMessage = {
        commissionId: new ObjectId(commissionId),
        senderId: new ObjectId(senderId),
        receiverId: receiverId,
        message: message,
        sentAt: new Date(),
        isRead: false
    };

    //Get message collection
    const messageCollection = await messages();

    //Insert message into DB
    const insertInfo = await messageCollection.insertOne(newMessage);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create message';
    }

    return {
        ...newMessage,
        _id: insertInfo.insertedId
    };
};

//Get all messages for commission
export const getMessagesByCommission = async (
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

    //Find commission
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

    const messageCollection = await messages();

    //Find commission messages
    const commissionMessages = await messageCollection.find({
        commissionId: new ObjectId(commissionId)
    }).sort({
        sentAt: 1
    }).toArray();

    return commissionMessages;
};

//Mark received messages as read
export const markMessagesAsRead = async (
    commissionId,
    userId
) => {
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const commissionCollection = await commissions();

    //Find commission
    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    //Check whether user belongs to commission
    const isArtist = existingCommission.artistId.toString() === userId.toString();
    const isCustomer = existingCommission.userId.toString() === userId.toString();

    if(!isArtist && !isCustomer){
        throw 'User does not belong to commission';
    }

    const messageCollection = await messages();

    //Mark unread message sent to user as read
    const updateInfo = await messageCollection.updateMany(
        {
            commissionId: new ObjectId(commissionId),
            receiverId: new ObjectId(userId),
            isRead: false
        },
        {
            $set: {
                isRead: true
            }
        }
    );

    if(!updateInfo.acknowledged){
        throw 'Could not mark messages as read';
    }

    return {
        messagesMarkedAsRead: updateInfo.modifiedCount
    };
};