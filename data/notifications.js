import { notifications, users } from "../config/mongoCollections.js";

import { ObjectId } from "mongodb";

//Create notifications
export const createNotification = async (
    userId,
    notification,
    category
) => {
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    if(typeof notification !== 'string' || notification.trim().length === 0){
        throw 'Notification must be nonempty string';
    }

    notification = notification.trim();

    if(typeof category !== 'string' || category.trim().length === 0){
        throw 'Category must be nonempty string';
    }

    category = category.trim();

    const userCollection = await users();

    //Check user exists
    const existingUser = await userCollection.findOne({
        _id: new ObjectId(userId)
    });

    if(!existingUser){
        throw 'User not found';
    }

    //Create notification
    const newNotification = {
        userId: new ObjectId(userId),
        notification: notification,
        category: category,
        receivedAt: new Date(),
        read: false
    };

    //Get notification collection
    const notificationCollection = await notifications();

    //Insert notification into DB
    const insertInfo = await notificationCollection.insertOne(newNotification);

    if(!insertInfo.acknowledged || !insertInfo.insertedId){
        throw 'Could not create notification';
    }

    return {
        ...newNotification,
        _id: insertInfo.insertedId
    };
};

export const getNotificationById = async (notificationId) => {
    if (!ObjectId.isValid(notificationId)) {
        throw 'Invalid notificationId';
    }

    const notificationCollection = await notifications();
    const existingNotification = await notificationCollection.findOne({
        _id: new ObjectId(notificationId)
    });

    if (!existingNotification) {
        throw 'Notification not found';
    }

    return existingNotification;
};

//Get all notifications for user
export const getNotificationsByUser = async (userId) => {
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const notificationCollection = await notifications();

    //Find users notifications from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const userNotifications = await notificationCollection.find({
        userId: new ObjectId(userId),
        receivedAt: {$gte: thirtyDaysAgo}
    }).sort({
        receivedAt: -1
    }).toArray();

    return userNotifications;
};

//Mark notification as read
export const markNotificationAsRead = async (notificationId, userId) => {
    if(!ObjectId.isValid(notificationId)){
        throw 'Invalid notificationId';
    }

    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const notificationCollection = await notifications();

    //Update notification
    const updateInfo = await notificationCollection.updateOne(
        {
            _id: new ObjectId(notificationId),
            userId: new ObjectId(userId)
        },
        {
            $set: {
                read: true
            }
        }
    );

    if(!updateInfo.acknowledged || updateInfo.matchedCount !== 1){
        throw 'Notification not found';
    }

    return {notificationsMarkedAsRead: true};
};

//Mark all notifications as read for user
export const markAllNotificationsAsRead = async (userId) => {
    if(!ObjectId.isValid(userId)){
        throw 'Invalid userId';
    }

    const notificationCollection = await notifications();

    const updateInfo = await notificationCollection.updateMany(
        {
            userId: new ObjectId(userId),
            read: false
        },
        {
            $set: {
                read: true
            }
        }
    );

    if(!updateInfo.acknowledged){
        throw 'Could not mark notifications as read';
    }

    return {
        notificationsMarkedAsRead: updateInfo.modifiedCount
    };
};

//Delete notifications older than 30 days
export const deleteOldNotifications = async () => {
    const notificationCollection = await notifications();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const deleteInfo = await notificationCollection.deleteMany({
        receivedAt: {$lt: thirtyDaysAgo}
    });

    if(!deleteInfo.acknowledged){
        throw 'Could not delete old notifications';
    }

    return {
        notificationsDeleted: deleteInfo.deletedCount
    };
};