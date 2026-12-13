(function ($) {
    let editButton = $('#editListingButton');
    let editForm = $('#editListingForm');
    let cancelButton = $('#cancelEditButton');
    let error = $('#error');

    editButton.click(function () {
        editForm.prop('hidden', false);
        editButton.prop('hidden', true);
    });

    cancelButton.click(function () {
        editForm.prop('hidden', true);
        editButton.prop('hidden', false);
        editForm.trigger('reset');
        error.prop('hidden', true);
        error.text('');
    });


    let editListingForm = $('#editListingForm');

    editListingForm.submit(function (event) {
        event.preventDefault();
        try {
            error.prop('hidden', true);
            error.text('');

            let title = $('#title').val();
            let description = $('#description').val();
            let category = $('#category').val();
            let style = $('#style').val();
            let priceCents = $('#priceCents').val();
            let estimatedDays = $('#estimatedDays').val();
            let exampleImageUrls = $('#exampleImageUrls').val();

            if(typeof title !== 'string'){
                throw 'title must be string';
            }

            title = title.trim();

            if(title.length < 3 || title.length > 100){
                throw 'Listing title must be between 3 and 100 characters';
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

            let url = editForm.attr('action');

            $.ajax({
                method: 'POST',
                url: url,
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
                    window.location.href = response.redirect;
                },
                error: function (err) {
                    if (err.responseJSON && err.responseJSON.error) {
                        error.text(err.responseJSON.error);
                    } else {
                        error.text('Listing update failed. Please try again.');
                    }
                    error.prop('hidden', false);
                }
            });

        } catch (e) {
            event.preventDefault();
            error.text(e);
            error.prop('hidden', false);
        }
    });

})(window.jQuery);
