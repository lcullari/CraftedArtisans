// You can add and export any helper functions you want here.
// If you aren't using any, then you can just leave this file as is.
// This would be a good place for reusable validation or date/time formatting helpers.

//User info validation
export const validateDisplayName = (displayName) => {
    if(typeof displayName !== 'string'){
        throw 'Display name must be string';
    }

    displayName = displayName.trim();

    if(displayName.length < 2 || displayName.length > 50){
        throw 'Display name must be between 2 and 50 characters';
    }

    return displayName;
};

export const validateEmail = (email) => {
    if(typeof email !== 'string'){
        throw 'Email must be string';
    }

    email = email.trim().toLowerCase();

    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        throw 'Invalid email';
    }

    return email;
}

export const validatePassword = (password) => {
    if(typeof password !== 'string'){
        throw 'Password must be string';
    }

    if(password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/;'`~]/.test(password) || /\s/.test(password)){
        throw 'Password must be at least 8 characters long and contain an uppercase letter, lowercase letter, number, and special character with no spaces';
    }

    return password;
};

//Artist Profile
export const validateBio = (bio) => {
    if(typeof bio !== 'string'){
        throw 'Bio must be string';
    }

    bio = bio.trim();

    if(bio.length > 500){
        throw 'Bio cannot exceed 500 characters';
    }

    return bio;
};

export const validateAvailability = (isAvailable) => {
    if(typeof isAvailable !== 'boolean'){
        throw 'Availability must be boolean';
    }

    return isAvailable;
};

//Commission listing validation
export const validateListingTitle = (title) => {
    if(typeof title !== 'string'){
        throw 'title must be string';
    }

    title = title.trim();

    if(title.length < 3 || title.length > 100){
        throw 'Listing title must be between 3 and 100 characters';
    }

    return title;
};

export const validateDescription = (description) => {
    if(typeof description !== 'string'){
        throw 'Description must be string';
    }

    description = description.trim();

    if(description.length < 10 || description.length > 2000){
        throw 'Description must be between 10 and 2000 characters';
    }

    return description;
};

export const validateCategory = (category) => {
    if(typeof category !== 'string'){
        throw 'category must be string';
    }

    category = category.trim();

    if(category.length === 0 || category.length > 50){
        throw 'category must be between 1 and 50 characters';
    }

    return category;
};

export const validateStyle = (style) => {
    if(typeof style !== 'string'){
        throw 'Style must be string';
    }

    style = style.trim();

    if(style.length === 0 || style.length > 50){
        throw 'Style must be between 1 and 50 characters';
    }

    return style;
};

//In cents for easy conversion
export const validatePrice = (priceCents) => {
    if(typeof priceCents !== 'number' || !Number.isInteger(priceCents) || priceCents <= 0){
        throw 'Price must be a positive integer in cents';
    }

    return priceCents;
};

export const validateEstimatedDays = (estimatedDays) => {
    if(typeof estimatedDays !== 'number' || !Number.isInteger(estimatedDays) || estimatedDays <= 0){
        throw 'estimatedDays must be positive integer';
    }

    return estimatedDays;
};

export const validateImageUrls = (imageUrls) => {
    if(!Array.isArray(imageUrls)){
        throw 'imageUrls must be an array';
    }

    for(const url of imageUrls){
        if(typeof url !== 'string'){
            throw 'Each imageUrl must be string';
        }

        try{
            const parsedUrl = new URL(url);

            if(parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:'){
                throw 'Invalid URL protocol';
            }
        }catch(error){
            throw 'Each image must have valid HTTP or HTTPS URL';
        }
    }

    return imageUrls;
};

//Commission validation
export const validateCommissionStatus = (status) => {
    const validStatuses = [
        'requested',
        'accepted',
        'rejected',
        'in_progress',
        'awaiting_approval',
        'completed'
    ];

    if(typeof status !== 'string' || !validStatuses.includes(status)){
        throw 'Invalid commission status';
    }

    return status;
};

export const validatePaymentMethod = (paymentMethod) => {
    if(typeof paymentMethod !== 'string'){
        throw 'Payment method must be string';
    }

    paymentMethod = paymentMethod.trim();

    if(paymentMethod.length === 0 || paymentMethod.length > 50){
        throw 'paymentMethod must be between 1 and 50 characters';
    }

    return paymentMethod;
};

//Message and commision update validation
export const validateMessage = (message) => {
    if(typeof message !== 'string'){
        throw 'Message must be string';
    }

    message = message.trim();

    if(message.length === 0 || message.length > 2000){
        throw 'Message must be between 1 and 2000 characters';
    }

    return message;
};

export const validateUpdateType = (updateType) => {
    const validTypes = ['progress', 'final'];

    if(typeof updateType !== 'string' || !validTypes.includes(updateType)){
        throw 'Invalid updateType';
    }

    return updateType;
};

export const validateCustomerResponse = (customerResponse) => {
    const validResponses = [
        'approved',
        'revision_requested'
    ];

    if(typeof customerResponse !== 'string' || !validResponses.includes(customerResponse)){
        throw 'Invalid customerResponse';
    }

    return customerResponse;
};

//Review validation
export const validateRating = (rating) => {
    if(typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5){
        throw 'Rating must be integer between 1 and 5';
    }

    return rating;
}

export const validateReviewComment = (comment) => {
    if(typeof comment !== 'string'){
        throw 'Review comment must be string';
    }

    comment = comment.trim();

    if(comment.length < 10 || comment.length > 1000){
        throw 'Review comment must be between 10 and 1000 characters';
    }

    return comment;
};

//Report validation
export const validateReportCategory = (category) => {
    const validCategories = [
        'profile',
        'listing',
        'message',
        'payment'
    ];

    if(typeof category !== 'string' || !validCategories.includes(category)){
        throw 'Invalid report category';
    }

    return category;
};

export const validateReportDescription = (description) => {
    if(typeof description !== 'string'){
        throw 'Report description must be string';
    }

    description = description.trim();

    if(description.length < 10 || description.length > 1000){
        throw 'Report description must be between 10 and 1000 characters';
    }

    return description;
};

export const sendError = (req, res, status, error) => {
    const contentType = req.headers['content-type'] || '';
    const accept = req.headers.accept || '';

    if (contentType.includes('application/json') ||
        req.headers['x-requested-with'] === 'XMLHttpRequest' ||
        accept.includes('application/json') || !accept.includes('text/html')) {
        return res.status(status).json({error: error});
    }

    return res.status(status).render('error', {title: 'Error', error: error});
};
