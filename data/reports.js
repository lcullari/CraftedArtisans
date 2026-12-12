import { reports, users } from "../config/mongoCollections.js";

import {
    validateReportCategory,
    validateReportDescription
} from '../helpers.js';

import { ObjectId } from "mongodb";

//Create new report
export const createReport = async (
    userId,
    artistId,
    category,
    description
) => {
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    if(!ObjectId.isValid(artistId)){
        throw 'Invalid artistId';
    }

    category = validateReportCategory(category);
    description = validateReportDescription(description);

    const userCollection = await users();

    //Check reporting user exists
    const user = await userCollection.findOne({
        _id: new ObjectId(userId)
    });

    if(!user){
        throw 'User not found';
    }

    //Check reported artist exists
    const artist = await userCollection.findOne({
        _id: new ObjectId(artistId),
        role: 'artist'
    });

    if(!artist){
        throw 'Artist not found';
    }

    //Create report
    const newReport = {
        userId: new ObjectId(userId),
        artistId: new ObjectId(artistId),
        category: category,
        description: description,
        status: 'open',
        createdAt: new Date(),
        resolvedAt: null
    };

    //Get reports collection
    const reportCollection = await reports();

    //Insert report into DB
    const insertInfo = await reportCollection.insertOne(newReport);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create report';
    }

    return {
        ...newReport,
        _id: insertInfo.insertedId
    };
};

//Get all reports
export const getAllReports = async () => {
    const reportCollection = await reports();

    const allReports = await reportCollection.find({}).sort({
        createdAt: -1
    }).toArray();

    return allReports;
};

//Get all reports submitted by user
export const getReportsByUser = async (userId) => {
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const reportCollection = await reports();

    const userReports = await reportCollection.find({
        userId: new ObjectId(userId)
    }).sort({
        createdAt: -1
    }).toArray();

    return userReports;
};

//Get report by Id
export const getReportById = async (reportId) => {
    if(!ObjectId.isValid(reportId)){
        throw 'Invalid reportId';
    }

    const reportCollection = await reports();

    const existingReport = await reportCollection.findOne({
        _id: new ObjectId(reportId)
    });

    if(!existingReport){
        throw 'Report not found';
    }

    return existingReport;
};

//Update report status
export const updateReportStatus = async (reportId, status) => {
    if(!ObjectId.isValid(reportId)){
        throw 'Invalid reportId';
    }

    //Validate status
    if(typeof status !== 'string' || !['open', 'resolved'].includes(status)){
        throw 'Status must be open or resolved';
    }

    const reportCollection = await reports();

    //Check report exists
    const existingReport = await reportCollection.findOne({
        _id: new ObjectId(reportId)
    });

    if(!existingReport){
        throw 'Report not found';
    }

    //Update report status
    const updateInfo = await reportCollection.updateOne(
        {
            _id: new ObjectId(reportId)
        },
        {
            $set: {
                status: status,
                resolvedAt: status === 'resolved' ? new Date() : null
            }
        }
    );

    if(!updateInfo.acknowledged || updateInfo.matchedCount !== 1){
        throw 'Could not update report';
    }

    return await reportCollection.findOne({
        _id: new ObjectId(reportId)
    });
};