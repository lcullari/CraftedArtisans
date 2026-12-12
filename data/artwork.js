import {artwork, users} from '../config/mongoCollections.js';

import {
    validateListingTitle,
    validateDescription,
    validateCategory,
    validateStyle
} from '../helpers.js';

import {ObjectId} from 'mongodb';

//Create new artwork
export const createArtwork = async (
    artistId,
    title,
    description,
    category,
    style,
    imageData, 
    contentType
) => {
    //Validate artistId
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Validate artwork info
    title = validateListingTitle(title);
    description = validateDescription(description);
    category = validateCategory(category);
    style = validateStyle(style);

    //Validate image data
    if(!Buffer.isBuffer(imageData) || imageData.length === 0){
        throw 'Image data must be valid image file';
    }

    if(imageData.length > 5 * 1024 * 1024){
        throw 'Image cannot be larger than 5 MB';
    }

    if(typeof contentType !== 'string' || !['image/jpeg', 'image/png', 'image/webp'].includes(contentType)){
        throw 'Invalid image type';
    }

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

    //Get artwork collection
    const artworkCollection = await artwork();

    //Create new artwork
    const newArtwork = {
        artistId: new ObjectId(artistId),
        title: title,
        description: description,
        category: category,
        style: style,
        imageData: imageData,
        contentType: contentType,
        createdAt: new Date()
    };

    //Insert artwork into DB
    const insertInfo = await artworkCollection.insertOne(newArtwork);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create artwork';
    }

    //Add artworkId to artist
    const updateInfo = await userCollection.updateOne(
        {
            _id: new ObjectId(artistId)
        },
        {
            $addToSet: {artworks: insertInfo.insertedId}
        }
    );

    if(!updateInfo.acknowledged || updateInfo.matchedCount !== 1){
        throw 'Could not add artwork to artist';
    }

    return {
        ...newArtwork,
        _id: insertInfo.insertedId
    };
};

export const getArtworkById = async (artworkId) => {
    //Validate artworkId
    if(!ObjectId.isValid(artworkId)){
        throw 'Invalid artworkId';
    }

    //Get artwork collection
    const artworkCollection = await artwork();

    //Find artwork
    const existingArtwork = await artworkCollection.findOne({
        _id: new ObjectId(artworkId)
    });

    if(!existingArtwork){
        throw 'Artwork not found';
    }

    return existingArtwork;
};

//Get all artwork
export const getAllArtwork = async () => {
    const artworkCollection = await artwork();

    //Find all artwork
    const allArtwork = await artworkCollection.find({}).sort({
        createdAt: -1
    }).toArray();

    return allArtwork;
};

//Get random artwork for home page
export const getRandomArtwork = async (limit = 8) => {
    if(!Number.isInteger(limit) || limit <= 0){
        throw 'Limit must be positive integer';
    }

    const artworkCollection = await artwork();

    const randomArtwork = await artworkCollection.aggregate([
        //Group artwork by artist
        {
            $group: {
                _id: '$artistId',
                artworks: {$push: '$$ROOT'}
            }
        },
        //Select one random artwork for each artist
        {
            $project: {
                artwork: {
                    $arrayElemAt: [
                        '$artworks',
                        {
                            $floor: {
                                $multiply: [
                                    {$rand: {}},
                                    {$size: '$artworks'}
                                ]
                            }
                        }
                    ]
                }
            }
        },
        //Return selected artwork documents
        {
            $replaceRoot: {
                newRoot: '$artwork'
            }
        },

        //Randomly select requested number of artist
        {
            $sample: {
                size: limit
            }
        },
        //Find artist info
        {
            $lookup: {
                from: 'users',
                localField: 'artistId',
                foreignField: '_id',
                as: 'artist'
            }
        },

        //Get artist name
        {
            $unwind: '$artist'
        },
        {
            $addFields: {
                artistName: '$artist.displayName'
            }
        },
        //Remove unnecessary artist info
        {
            $project: {
                artist: 0
            }
        }
    ]).toArray();

    return randomArtwork;
};

//Get all artwork belonging to artist
export const getArtworkByArtist = async (artistId) => {
    //Validate artistId
    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    const artworkCollection = await artwork();

    //Find artist artwork
    const artistArtwork = await artworkCollection.find({
        artistId: new ObjectId(artistId)
    }).sort({
        createdAt: -1
    }).toArray();

    return artistArtwork;
};

//Update existing artwork
export const updateArtwork = async (
    artworkId,
    artistId,
    title,
    description,
    category,
    style,
    imageData,
    contentType
) => {
    //Validate Ids
    if(!ObjectId.isValid(artworkId)){
        throw 'Invalid artworkId';
    }

    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    //Validate updated artwork info
    title = validateListingTitle(title);
    description = validateDescription(description);
    category = validateCategory(category);
    style = validateStyle(style);

    //Get artwork collection
    const artworkCollection = await artwork();

    //Check artwork exists and belongs to artist
    const existingArtwork = await artworkCollection.findOne({
        _id: new ObjectId(artworkId),
        artistId: new ObjectId(artistId)
    });

    if(!existingArtwork){
        throw 'Artwork not found or does not belong to this artist';
    }

    //Create updated artwork info
    const updatedArtwork = {
        title: title,
        description: description,
        category: category,
        style: style
    };

    if((imageData === undefined && contentType !== undefined) || (imageData !== undefined && contentType === undefined)){
        throw 'Image data and content type must be given';
    }

    //Update image if new image data provided
    if(imageData !== undefined && contentType !== undefined){
        //Validate image data
        if(!Buffer.isBuffer(imageData) || imageData.length === 0){
            throw 'imageData must be valid image file';
        }

        if(imageData.length > 5 * 1024 * 1024){
            throw 'Image cannot be larger than 5 MB';
        }

        if(typeof contentType !== 'string' || !['image/jpeg', 'image/png', 'image/webp'].includes(contentType)){
            throw 'Invalid image type';
        }

        updatedArtwork.imageData = imageData;
        updatedArtwork.contentType = contentType;
    }

    //Update artwork info
    const updatedInfo = await artworkCollection.updateOne(
        {
            _id: new ObjectId(artworkId),
            artistId: new ObjectId(artistId)
        },
        {
            $set: updatedArtwork
        }
    );

    if(!updatedInfo.acknowledged || updatedInfo.matchedCount !== 1){
        throw 'Could not update artwork';
    }

    //Return updated artwork
    return await artworkCollection.findOne({
        _id: new ObjectId(artworkId)
    });
};

//Delete artwork
export const deleteArtwork = async (artworkId, artistId) => {
    //Validate Ids
    if(!ObjectId.isValid(artworkId)){
        throw 'Invalid artworkId';
    }

    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    const artworkCollection = await artwork();

    //Check artwork exists and belongs to artist
    const existingArtwork = await artworkCollection.findOne({
        _id: new ObjectId(artworkId),
        artistId: new ObjectId(artistId)
    });

    if(!existingArtwork){
        throw 'Artwork not found or does not belong to this artist';
    }

    //Delete artwork
    const deleteInfo = await artworkCollection.deleteOne({
        _id: new ObjectId(artworkId),
        artistId: new ObjectId(artistId)
    });

    if(deleteInfo.deletedCount === 0){
        throw 'Could not delete artwork';
    }

    //Remove artworkId from artist
    const userCollection = await users();

    const updateInfo = await userCollection.updateOne(
        {_id: new ObjectId(artistId)},
        {$pull: {artworks: new ObjectId(artworkId)}}
    );

    if(!updateInfo.acknowledged || updateInfo.matchedCount !== 1){
        throw 'Could not remove artwork from artist';
    }

    return {artworkDeleted: true};
};