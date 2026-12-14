
(function ($) {
    let artworkForm = $('#addArtworkForm');
    let artworkError = $('#artworkError');

    artworkForm.submit(function (event) {
        try {
            artworkError.prop('hidden', true);
            artworkError.text('');
            let title = $('#artworkTitle').val();
            let description = $('#artworkDescription').val();
            let category = $('#artworkCategory').val();
            let style = $('#artworkStyle').val();

            if(typeof title !== 'string'){
                throw 'Artwork title must be string';
            }
            title = title.trim();

            if(title.length < 3 || title.length > 100){
                throw 'Listing title must be between 3 and 100 characters';
            }
            if(typeof description !== 'string'){
                throw 'Description must be string';
            }

            description = description.trim();

            if(description.length < 10 || description.length > 2000){
                throw 'Description must be between 10 and 2000 characters';
            }

             if(typeof category !== 'string'){
                throw 'category must be string';
            }

            category = category.trim();

            if(category.length === 0 || category.length > 50){
                throw 'category must be between 1 and 50 characters';
            }

            if(typeof style !== 'string'){
                throw 'Style must be string';
            }

            style = style.trim();

            if(style.length === 0 || style.length > 50){
                throw 'Style must be between 1 and 50 characters';
            }


        }catch (e) {
            event.preventDefault();
            artworkError.text(e);
            artworkError.prop('hidden', false);
        }
    });


    let listingForm = $('#addListingForm');
    let listingError = $('#listingError');
    let listingSuccess = $('#listingSuccess');

    listingForm.submit(function (event) {
        event.preventDefault();

        try {
            listingError.prop('hidden', true);
            listingError.text('');
            listingSuccess.prop('hidden', true);
            listingSuccess.text('');

            let title = $('#listingTitle').val();
            let description = $('#listingDescription').val();
            let category = $('#listingCategory').val();
            let style = $('#listingStyle').val();
            let priceCents = $('#priceCents').val();
            let estimatedDays = $('#estimatedDays').val();
            let exampleImageUrls = $('#exampleImageUrls').val();

            if(typeof title !== 'string'){
                throw 'title must be string';
            }

            title = title.trim();

            if(title.length < 3 || title.length > 100){
                throw 'title must be between 3 and 100 characters';
            }

            if (typeof description !== 'string') {
                throw 'Description must be string';
            }

            description = description.trim();

            if(description.length < 10 || description.length > 2000){
                throw 'Description must be between 10 and 2000 characters';
            }

            if (typeof category !== 'string') {
                throw 'Category must be string';
            }

            category = category.trim();

            if(category.length === 0 || category.length > 50){
                throw 'category must be between 1 and 50 characters';
            }

            if (typeof style !== 'string') {
                throw 'Style must be string';
            }   

            style = style.trim();

            if(style.length === 0 || style.length > 50){
                throw 'Style must be between 1 and 50 characters';
            }   

            if (typeof priceCents !== 'string' || priceCents.trim() === '') {
                throw 'Price must be provided';
            }

            priceCents = Number(priceCents);

            if(typeof priceCents !== 'number' || !Number.isInteger(priceCents) || priceCents <= 0){
                throw 'Price must be a positive integer in cents';
            }

            if (typeof estimatedDays !== 'string' || estimatedDays.trim() === '') {
                throw 'Estimated days must be provided';
            }

            estimatedDays = Number(estimatedDays);

            if(typeof estimatedDays !== 'number' || !Number.isInteger(estimatedDays) || estimatedDays <= 0){
                throw 'estimatedDays must be positive integer';
            }

            if (typeof exampleImageUrls !== 'string') {
                throw 'Example image URLs must be string';
            }

            exampleImageUrls = exampleImageUrls.split(',').map(url => url.trim()).filter(url => url !== '');

            for(const url of exampleImageUrls){
                if(typeof url !== 'string'){
                    throw 'Each example image URL must be string';
                }

                try{
                    const parsedUrl = new URL(url);

                    if(parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:'){
                        throw 'Invalid URL protocol';
                    }
                }catch(error){
                    throw 'Each example image must have valid HTTP or HTTPS URL';
                }
            }

            $.ajax({
                method: 'POST',
                url: '/dashboard/artist/listing',
                contentType: 'application/json',
                data: JSON.stringify({
                    title: title,
                    description: description,
                    category: category, 
                    style: style,
                    priceCents: priceCents,
                    estimatedDays: estimatedDays,
                    exampleImageUrls: exampleImageUrls
                }),

                success: function (response) {
                    listingSuccess.text(response.message);
                    listingSuccess.prop('hidden', false);
                    listingForm[0].reset();
                    window.location.href = '/dashboard/artist';
                },

                error: function (err) {
                    if (err.responseJSON && err.responseJSON.error) {
                        listingError.text(err.responseJSON.error);
                    } else {
                        listingError.text('Could not create listing. Please try again.');
                    }

                    listingError.prop('hidden', false);
                }
            });
        } catch (e) {
            event.preventDefault();
            listingError.text(e);
            listingError.prop('hidden', false);
        }
    });
})(window.jQuery);
