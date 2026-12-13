import {listings, users} from '../config/mongoCollections.js';

import {
    validateListingTitle,
    validateDescription,
    validateCategory,
    validateStyle,
    validatePrice,
    validateEstimatedDays,
    validateImageUrls
} from '../helpers.js';
import { ObjectId } from 'mongodb';

//Create new commission listing
export const createListing = async (
    artistId,
    title,
    description,
    category,
    style,
    priceCents,
    estimatedDays,
    exampleImageUrls
) => {
    //Validate artistId
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Validate listing info
    title = validateListingTitle(title);
    description = validateDescription(description);
    category = validateCategory(category);
    style = validateStyle(style);
    priceCents = validatePrice(priceCents);
    estimatedDays = validateEstimatedDays(estimatedDays);
    exampleImageUrls = validateImageUrls(exampleImageUrls);

    //Get users collection
    const userCollection = await users();

    //Check artist exists and has artist role
    const artist = await userCollection.findOne({
        _id: new ObjectId(artistId),
        role: 'artist'
    });

    if(!artist){
        throw 'Artist not found';
    }

    //Get listing collection
    const listingCollection = await listings();

    //Create new listing
    const newListing = {
        artistId: new ObjectId(artistId),
        title: title,
        description: description,
        category: category,
        style: style,
        priceCents: priceCents,
        estimatedDays: estimatedDays,
        exampleImageUrls: exampleImageUrls,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
    };

    //Insert listing into DB
    const insertInfo = await listingCollection.insertOne(newListing);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create listing';
    }

    return {
        ...newListing,
        _id: insertInfo.insertedId
    };
};

//Get listing by ID
export const getListingById = async (listingId) => {
    //Validate listingId
    if(!ObjectId.isValid(listingId)){
        throw 'Invalid listingId';
    }

    //Get listing collection
    const listingCollection = await listings();

    //Find listing
    const listing = await listingCollection.findOne({
        _id: new ObjectId(listingId)
    });

    if(!listing){
        throw 'Listing not found';
    }

    return listing;
};

export const getAllListings = async () => {
    //Get listing collection
    const listingCollection = await listings();

    //Find all active listings
    const allListings = await listingCollection.aggregate([
        {
            $match: {
                isActive: true
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $lookup: {
                from: 'users',
                localField: 'artistId',
                foreignField: '_id',
                as: 'artist'
            }
        },
        {
            $unwind: '$artist'
        },
        {
            $addFields: {
                artistName: '$artist.displayName',
                artistProfile: {
                    isAvailable: '$artist.artistProfile.isAvailable'
                }
            }
        },
        {
            $project: {
                artist: 0
            }
        }
    ]).toArray();

    return allListings;
};

//Get all listings belonging to an artist
export const getListingsByArtist = async (artistId) => {
    //Validate artistId
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Get listing collection
    const listingCollection = await listings();

    //Find artist listings
    const artistListings = await listingCollection.find({
        artistId: new ObjectId(artistId)
    }).sort({createdAt: -1}).toArray();

    return artistListings;
};

//Update existing listing
export const updateListing = async (
    listingId,
    artistId,
    title,
    description,
    category,
    style,
    priceCents,
    estimatedDays,
    exampleImageUrls,
    isActive
) => {
    //Validate Ids
    if(!ObjectId.isValid(listingId)){
        throw 'Invalid listingId';
    }

    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Validate updated listing info
    title = validateListingTitle(title);
    description = validateDescription(description);
    category = validateCategory(category);
    style = validateStyle(style);
    priceCents = validatePrice(priceCents);
    estimatedDays = validateEstimatedDays(estimatedDays);
    exampleImageUrls = validateImageUrls(exampleImageUrls);

    if(typeof isActive !== 'boolean'){
     throw 'isActive must be boolean';
    }

    //Get listing collection
    const listingCollection = await listings();

    //Check listing exists and belongs to artist
    const existingListing = await listingCollection.findOne({
        _id: new ObjectId(listingId),
        artistId: new ObjectId(artistId)
    });

    if(!existingListing){
        throw 'Listing not found or does not belong to artist';
    }

    //Update listing info
    const updatedInfo = await listingCollection.updateOne(
        {
            _id: new ObjectId(listingId),
            artistId: new ObjectId(artistId)
        },
        {
            $set: {
                title: title,
                description: description,
                category: category,
                style: style,
                priceCents: priceCents,
                estimatedDays: estimatedDays,
                exampleImageUrls: exampleImageUrls,
                isActive: isActive,
                updatedAt: new Date()
            }
        }
    );

    if(!updatedInfo.acknowledged || updatedInfo.matchedCount !== 1){
        throw 'Could not update listing';
    }

    //Return updated listing
    return await listingCollection.findOne({
        _id: new ObjectId(listingId)
    });
};

//Delete Listing, SOFT DELETE, listing never fully deleted in case of later reference
export const deleteListing = async (listingId, artistId) => {
    //Validate Ids
    if(!ObjectId.isValid(listingId)){
        throw 'Invalid listingId';
    }

    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Get listings collection
    const listingCollection = await listings();

    //Check listing exists and belongs to artist
    const existingListing = await listingCollection.findOne({
        _id: new ObjectId(listingId),
        artistId: new ObjectId(artistId)
    });

    if(!existingListing){
        throw 'Listing not found or does not belong to artist';
    }

    //Delete listing
    const deleteInfo = await listingCollection.updateOne(
        {
            _id: new ObjectId(listingId),
            artistId: new ObjectId(artistId)
        },
        {
            $set: {
                isActive: false,
                updatedAt: new Date()
            }
        }
    );

    if(!deleteInfo.acknowledged || deleteInfo.matchedCount !== 1){
        throw 'Could not delete listing';
    }

    return {listingDeleted: true};
};