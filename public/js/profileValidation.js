
(function ($) {
    let profileForm = $('#profile-form');
    let error = $('#error');

    profileForm.submit(function (event) {
        event.preventDefault();

        try {
            error.prop('hidden', true);
            error.text('');

            let bio = $('#bio').val();
            let isAvailable = $('#isAvailable').val();
            let paymentMethods = $('#paymentMethods').val();

             if(typeof bio !== 'string'){
                throw 'Bio must be string';
            }

            bio = bio.trim();

            if(bio.length > 500){
                throw 'Bio cannot exceed 500 characters';
            }

            if(isAvailable === 'true'){
                isAvailable = true;
            } else if(isAvailable === 'false'){
                isAvailable = false;
            }
            else
            {
                throw 'isAvailable must be a boolean';
            }

            isAvailable = validateAvailability(isAvailable);

            paymentMethods = paymentMethods.split(',').map(method => method.trim());

            paymentMethods = paymentMethods.filter(method => method !== '');

            for (let method of paymentMethods) {
                if(typeof method !== 'string'){
                    throw 'Payment method must be string';
                }

                method = method.trim();

                if(method.length > 50){
                    throw 'Payment method must be between 1 and 50 characters';
                }
            }


            $.ajax({
                method: 'POST',
                url: '/profile',
                contentType: 'application/json',
                data: JSON.stringify({
                    bio: bio,
                    isAvailable: isAvailable,
                    paymentMethods: paymentMethods
                }),
                success: function (response) {
                    window.location.href = response.redirect;
                },
                error: function (err) {
                    if (err.responseJSON && err.responseJSON.error) {
                        error.text(err.responseJSON.error);
                    } else {
                        error.text('Profile update failed. Please try again.');
                    }

                    error.prop('hidden', false);
                }
            });

        } catch (e) {
            error.text(e);
            error.prop('hidden', false);
        }
    });

})(window.jQuery);
