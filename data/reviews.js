import {reviews, commissions} from '../config/mongoCollections.js';

import {
    validateRating,
    validateReviewComment
} from '../helpers.js';

import { ObjectId } from 'mongodb';

//Create review for completed commission
export const createReview = async (
    commissionId,
    userId,
    rating,
    comment
) => {
    //Validate Ids
    if(!ObjectId.isValid(commissionId)){
        throw 'Invalid commissionId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    //Validate review info
    rating = validateRating(rating);

    if(comment !== undefined && comment !== null && comment !== ''){
        comment = validateReviewComment(comment);
    }else{
        comment = null;
    }

    //Get commission collection
    const commissionCollection = await commissions();

    //Find commission
    const existingCommission = await commissionCollection.findOne({
        _id: new ObjectId(commissionId)
    });

    if(!existingCommission){
        throw 'Commission not found';
    }

    //Check customer owns commission
    if(existingCommission.userId.toString() !== userId.toString()){
        throw 'Only customer can review commission';
    }

    //Check commission is complete
    if(existingCommission.status !== 'completed'){
        throw 'Only completed commissions can be reviewed';
    }

    const reviewCollection = await reviews();

    //Check whether commission already reviews
    const existingReview = await reviewCollection.findOne({
        commissionId: new ObjectId(commissionId)
    });

    if(existingReview){
        throw 'This commission already has review';
    }

    //Create review
    const newReview = {
        commissionId: new ObjectId(commissionId),
        artistId: existingCommission.artistId,
        userId: new ObjectId(userId),
        rating: rating,
        comment: comment,
        createdAt: new Date()
    };

    //Insert review into DB
    const insertInfo = await reviewCollection.insertOne(newReview);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create review';
    }

    return {
        ...newReview,
        _id: insertInfo.insertedId
    };
};

//Get all reviews for an artist
export const getReviewsByArtist = async (artistId) => {
    //Validate artistId
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Get reviews collection
    const reviewCollection = await reviews();

    //Find artist reviews
    const artistReviews = await reviewCollection.find({
        artistId: new ObjectId(artistId)
    }).sort({
        createdAt: -1
    }).toArray();

    return artistReviews;
};

//Get all reviews submitted by customer
export const getReviewsByUser = async (userId) => {
    //Validate userId
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    //Get reviews collection
    const reviewCollection = await reviews();

    //Find customer reviews
    const userReviews = await reviewCollection.find({
        userId: new ObjectId(userId)
    }).sort({
        createdAt: -1
    }).toArray();

    return userReviews;
};

//Get review by Id
export const getReviewById = async (reviewId) => {
    //Validate reviewId
    if(!ObjectId.isValid(reviewId)){
        throw 'Invalid reviewId';
    }

    const reviewCollection = await reviews();

    //Find review
    const existingReview = await reviewCollection.findOne({
        _id: new ObjectId(reviewId)
    });

    if(!existingReview){
        throw 'Review not found';
    }

    return existingReview;
};