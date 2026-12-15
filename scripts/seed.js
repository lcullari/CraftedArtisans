import {hash} from 'bcrypt';
import { ObjectId } from 'mongodb';
import { dbConnection, closeConnection } from '../config/mongoConnection.js';

import {
    users,
    listings,
    artwork,
    commissions,
    messages,
    updates,
    reviews,
    reports,
    notifications
} from '../config/mongoCollections.js'

const samplePassword = 'Crafted123!';

const main = async () => {
    let db;

    try{
        db = await dbConnection();

        //Get all collections
        const userCollection = await users();
        const listingsCollection = await listings();
        const artworkCollection = await artwork();
        const commissionsCollection = await commissions();
        const messagesCollection = await messages();
        const updatesCollection = await updates();
        const reviewsCollection = await reviews();
        const reportsCollection = await reports();
        const notificationsCollection = await notifications();

        //Clear existing sample data
        await userCollection.deleteMany({});
        await listingsCollection.deleteMany({});
        await artworkCollection.deleteMany({});
        await commissionsCollection.deleteMany({});
        await messagesCollection.deleteMany({});
        await updatesCollection.deleteMany({});
        await reviewsCollection.deleteMany({});
        await reportsCollection.deleteMany({});
        await notificationsCollection.deleteMany({});

        console.log('Existing app data cleared');

        //Hash sample password
        const hashedPassword = await hash(samplePassword, 16);

        //Helper for sample data
        const now = new Date();
        const daysAgo = (days) => {
            return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
        };
        
        //Create sample userIds
        const artistMayaId = new ObjectId();
        const artistLeoId = new ObjectId();
        const customerAvaId = new ObjectId();
        const customerNoahId = new ObjectId();

        //Create sample users
        const artistMaya = {
            _id: artistMayaId,
            displayName: 'Maya Smith',
            email: 'maya@gmail.com',
            hashedPassword: hashedPassword,
            role: 'artist',
            artistProfile: {
                bio: 'Digital artist creating colorful character art and portraits',
                isAvailable: true,
                paymentMethods: ['PayPal', 'Venmo']
            },
            commissions: [],
            artworks: [],
            createdAt: daysAgo(90)
        };

        const artistLeo = {
            _id: artistLeoId,
            displayName: 'Leo Magnolia',
            email: 'leo@gmail.com',
            hashedPassword: hashedPassword,
            role: 'artist',
            artistProfile: {
                bio: 'Traditional and digital fantasy artist mainly specialize in landscapes and creatures',
                isAvailable: true,
                paymentMethods: ['PayPal']
            },
            commissions: [],
            artworks: [],
            createdAt: daysAgo(75)
        };

        const customerAva = {
            _id: customerAvaId,
            displayName: 'Ava Arlington',
            email: 'ava@gmail.com',
            hashedPassword: hashedPassword,
            role: 'customer',
            artistProfile: null,
            commissions: [],
            artworks: [],
            createdAt: daysAgo(45)
        };

        const customerNoah = {
            _id: customerNoahId,
            displayName: 'Noah Topp',
            email: 'noah@gmail.com',
            hashedPassword: hashedPassword,
            role: 'customer',
            artistProfile: null,
            commissions: [],
            artworks: [],
            createdAt: daysAgo(30)
        };

        //Create sample listingsIds
        const listingMayaId = new ObjectId();
        const listingLeoId = new ObjectId();
        const listingPortraitId = new ObjectId();

        //Create sample artworkIds
        const artworkMayaId = new ObjectId();
        const artworkLeoId = new ObjectId();

        //Create sample commissionIds
        const commissionRequestedId = new ObjectId();
        const commissionAcceptedId = new ObjectId();
        const commissionProgressId = new ObjectId();
        const commissionAwaitingId = new ObjectId();
        const commissionCompletedId = new ObjectId();
        const commissionRejectedId = new ObjectId();

        //Add artworkIds to artists
        artistMaya.artworks.push(artworkMayaId);
        artistLeo.artworks.push(artworkLeoId);

        //Sample commissions
        const commissionData = [
            {
                _id: commissionRequestedId,
                artistId: artistMayaId,
                userId: customerAvaId,
                title: 'Happy Dog Illustration',
                description: 'Please create cheerful artwork of a happy dog',
                category: 'Illustration',
                style: 'Digital',
                priceCents: 8500,
                paymentMethod: 'PayPal',
                createdAt: daysAgo(1),
                completedAt: null,
                status: 'requested'
            },
            {
                _id: commissionAcceptedId,
                artistId: artistMayaId,
                userId: customerNoahId,
                title: 'Custom Avatar',
                description: 'Colorful avatar portrait with simple background and warm colors',
                category: 'Portrait',
                style: 'Digital',
                priceCents: 6000,
                paymentMethod: 'Venmo',
                createdAt: daysAgo(7),
                completedAt: null,
                status: 'accepted'
            },
            {
                _id: commissionProgressId,
                artistId: artistLeoId,
                userId: customerAvaId,
                title: 'Fantasy Environment',
                description: 'Fantasy environment with mountains, trees, and small castle',
                category: 'Landscape',
                style: 'Fantasy',
                priceCents: 12000,
                paymentMethod: 'PayPal',
                createdAt: daysAgo(9),
                completedAt: null,
                status: 'in_progress'
            },
            {
                _id: commissionAwaitingId,
                artistId: artistLeoId,
                userId: customerNoahId,
                title: 'Fantasy Dragon',
                description: 'Fantasy dragon with clean background',
                category: 'Illustration',
                style: 'Fantasy',
                priceCents: 15000,
                paymentMethod: 'PayPal',
                createdAt: daysAgo(14),
                completedAt: null,
                status: 'awaiting_approval'
            },
            {
                _id: commissionCompletedId,
                artistId: artistMayaId,
                userId: customerAvaId,
                title: 'Completed Pet Portrait',
                description: 'Portrait of golden retriever with bright and simple background',
                category: 'Portrait',
                style: 'Digital',
                priceCents: 6000,
                paymentMethod: 'Venmo',
                createdAt: daysAgo(25),
                completedAt: daysAgo(15),
                status: 'completed'
            },
            {
                _id: commissionRejectedId,
                artistId: artistLeoId,
                userId: customerNoahId,
                title: 'Unavailable Commission Request',
                description: 'Sample of rejected request for testing',
                category: 'Landscape',
                style: 'Fantasy',
                priceCents: 9000,
                paymentMethod: 'PayPal',
                createdAt: daysAgo(20),
                completedAt: null,
                status: 'rejected'
            },
        ];

        //Add commissionIds to artist and customer account
        for(const commission of commissionData){
            const artist = commission.artistId.equals(artistMayaId) ? artistMaya : artistLeo;

            const customer = commission.userId.equals(customerAvaId) ? customerAva : customerNoah;

            artist.commissions.push(commission._id);
            customer.commissions.push(commission._id);
        }

        //Insert Users
        const userData = [
            artistMaya,
            artistLeo,
            customerAva,
            customerNoah
        ];


        const userInsert = await userCollection.insertMany(userData);

        if(!userInsert.acknowledged || userInsert.insertedCount !== userData.length){
            throw 'Could not seed users';
        }

        //Sample listings
        const listingData = [
            {
                _id: listingMayaId,
                artistId: artistMayaId,
                title: 'Customer Character Illustration',
                description: 'Full-color digital illustration of original characters',
                category: 'Illustration',
                style: 'Digital',
                priceCents: 8500,
                estimatedDays: 7,
                exampleImageUrls: [
                    'https://img.magnific.com/free-vector/people-pointing-finger-flat-vector-illustration_107791-15253.jpg?semt=ais_hybrid&w=740&q=80'
                ],
                isActive: true,
                createdAt: daysAgo(12),
                updatedAt: daysAgo(2)
            },
            {
                _id: listingLeoId,
                artistId: artistLeoId,
                title: 'Fantasy Landscape',
                description: 'Detailed fantasy landscape',
                category: 'Landscape',
                style: 'Fantasy',
                priceCents: 12000,
                estimatedDays: 10,
                exampleImageUrls: [
                    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRV1us6eLV8-2UY2SSpJFr_n_saLOJPtbozr0i8vVHZl48lsn65decHAKWu&s=10'
                ],
                isActive: true,
                createdAt: daysAgo(10),
                updatedAt: daysAgo(3)
            },
            {
                _id: listingPortraitId,
                artistId: artistMayaId,
                title: 'Pet Portrait',
                description: 'Digital portrait of pet based on customer-provided photos',
                category: 'Portrait',
                style: 'Digital',
                priceCents: 6000,
                estimatedDays: 5,
                exampleImageUrls: [],
                isActive: true,
                createdAt: daysAgo(5),
                updatedAt: daysAgo(5)
            },
        ];

        const listingInsert = await listingsCollection.insertMany(listingData);

        if(!listingInsert.acknowledged || listingInsert.insertedCount !== listingData.length){
            throw 'Could not seed listings';
        }

        //Sample artwork image data
        const imageData = Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p7sAAAAASUVORK5CYII=',
            'base64'
        );

        const artworkData = [
            {
                _id: artworkMayaId,
                artistId: artistMayaId,
                title: 'Sample Character Study',
                description: 'Sample image record for testing artwork gallery',
                category: 'Illustration',
                style: 'Digital',
                imageData: imageData,
                contentType: 'image/png',
                createdAt: daysAgo(8) 
            },
            {
                _id: artworkLeoId,
                artistId: artistLeoId,
                title: 'Sample Mountain Scene',
                description: 'Sample image record for testing artwork gallery',
                category: 'Landscape',
                style: 'Fantasy',
                imageData: imageData,
                contentType: 'image/png',
                createdAt: daysAgo(6) 
            }
        ];

        const artworkInsert = await artworkCollection.insertMany(artworkData);

        if(!artworkInsert.acknowledged || artworkInsert.insertedCount !== artworkData.length){
            throw 'Could not seed artwork'
        }

        //Insert commissions
        const commissionInsert = await commissionsCollection.insertMany(commissionData);

        if(!commissionInsert.acknowledged || commissionInsert.insertedCount !== commissionData.length){
            throw 'Could not seed commissions';
        }

        //Sample messages
        const messageData = [
            {
                commissionId: commissionProgressId,
                senderId: customerAvaId,
                receiverId: artistLeoId,
                message: 'I would like the castle visible in the distance',
                sentAt: daysAgo(8),
                isRead: true
            },
            {
                commissionId: commissionProgressId,
                senderId: artistLeoId,
                receiverId: customerAvaId,
                message: 'I have started and will include the castle in the background',
                sentAt: daysAgo(7),
                isRead: false
            },
            {
                commissionId: commissionAwaitingId,
                senderId: artistLeoId,
                receiverId: customerNoahId,
                message: 'Final version is ready for you to review',
                sentAt: daysAgo(2),
                isRead: false
            }
        ];

        const messageInsert = await messagesCollection.insertMany(messageData);

        if(!messageInsert.acknowledged || messageInsert.insertedCount !== messageData.length){
            throw 'Could not seed message';
        }

        //Sample commission updates
        const updateData = [
            {
                commissionId: commissionProgressId,
                artistId: artistLeoId,
                description: 'Initial layout and color palette are complete',
                artworkUrl: 'https://i.pinimg.com/736x/fd/c0/25/fdc025faa1591ff45f11083e9001753a.jpg',
                updateType: 'progress',
                customerResponse: null,
                customerFeedback: null,
                createdAt: daysAgo(6)
            },
            {
                commissionId: commissionAwaitingId,
                artistId: artistLeoId,
                description: 'Final illustration is ready, please review and approve or request a revision',
                artworkUrl: 'https://media.istockphoto.com/id/164595064/vector/old-castle.jpg?s=612x612&w=0&k=20&c=_bSq1KM65XZL2y7R2fzSeV_vMG3c_Qpwd-u5LASXVa4=',
                updateType: 'final',
                customerResponse: 'pending',
                customerFeedback: null,
                createdAt: daysAgo(2)
            },
            {
                commissionId: commissionCompletedId,
                artistId: artistMayaId,
                description: 'Final pet portrait was approved by customer',
                artworkUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvYCVlcqpFy08EojiKJ6i_ILPxdxW07FG8MUQqAo-ySQZlp-VF50qgfjJh&s=10',
                updateType: 'final',
                customerResponse: 'approved',
                customerFeedback: null,
                createdAt: daysAgo(15)
            },
        ];

        const updateInsert = await updatesCollection.insertMany(updateData);

        if(!updateInsert.acknowledged || updateInsert.insertedCount !== updateData.length){
            throw 'Could not seed updates';
        }

        //Sample review for completed commission
        const reviewData = [
            {
                commissionId: commissionCompletedId,
                artistId: artistMayaId,
                userId: customerAvaId,
                rating: 5,
                comment: 'Great communication and lovely artwork',
                createdAt: daysAgo(14)
            }
        ];

        const reviewInsert = await reviewsCollection.insertMany(reviewData);

        if(!reviewInsert.acknowledged || reviewInsert.insertedCount !== reviewData.length){
            throw 'Could not seed reviews';
        }

        //Sample report
        const reportData = [
            {
                userId: customerNoahId,
                artistId: artistLeoId,
                category: 'listing',
                description: 'Sample report for testing',
                status: 'open',
                createdAt: daysAgo(3),
                resolvedAt: null
            }
        ];

        const reportInsert = await reportsCollection.insertMany(reportData);

        if(!reportInsert.acknowledged || reportInsert.insertedCount !== reportData.length){
            throw 'Could not seed reports';
        }

        //Sample notifications
        const notificationData = [
            {
                userId: artistMayaId,
                notification: 'You have new commission request from Ava Arlington',
                category: 'commission',
                receivedAt: daysAgo(1),
                read: false 
            },
            {
                userId: customerNoahId,
                notification: 'A final commission is ready for your review',
                category: 'update',
                receivedAt: daysAgo(2),
                read: false 
            },
            {
                userId: customerAvaId,
                notification: 'Your commission has been completed',
                category: 'commission',
                receivedAt: daysAgo(15),
                read: true 
            }
        ];

        const notificationInsert = await notificationsCollection.insertMany(notificationData);

        if(!notificationInsert.acknowledged || notificationInsert.insertedCount !== notificationData.length){
            throw 'Could not seed notifications';
        }

        console.log('Done seeding CraftedArtisans database');
        console.log('');
        console.log('Sample accounts (all use same password');
        console.log(`Password: ${samplePassword}`);
        console.log('Artist: maya@gmail.com');
        console.log('Artist: leo@gmail.com');
        console.log('Customer: ava@gmail.com');
        console.log('Customer: noah@gmail.com');
    } catch (error){
        console.log('Seed error:', error);
        process.exitCode = 1;
    } finally{
        if(db){
            await closeConnection();
        }
    }
};

main();