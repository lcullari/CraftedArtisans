
(function ($) {
    let registrationForm = $('#registration-form');
    let error = $('#error');

    registrationForm.submit(function (event) {
        event.preventDefault();
        
        try {
            error.prop('hidden', true);
            error.text('');

            let displayName = $('#displayName').val();
            let email = $('#email').val();
            let password = $('#password').val();
            let confirmPassword = $('#confirmPassword').val();
            let role = $('#role').val();

            if(typeof displayName !== 'string'){
                throw 'Display name must be string';
            }

            displayName = displayName.trim();

            if(displayName.length < 2 || displayName.length > 50){
                throw 'Display name must be between 2 and 50 characters';
            }

            if(typeof email !== 'string'){
                throw 'Email must be string';
            }

            email = email.trim().toLowerCase();

            if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
                throw 'Invalid email';
            }

            if(typeof password !== 'string'){
                throw 'Password must be string';
            }

            if(password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password) || !/[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\\/;'`~]/.test(password) || /\s/.test(password)){
                throw 'Password must be at least 8 characters long and contain an uppercase letter, lowercase letter, number, and special character with no spaces';
            }

            if(password !== confirmPassword){
                throw 'Passwords do not match';
            }

            if(typeof role !== 'string' || !['artist', 'customer'].includes(role)){
                throw 'Role must be artist or customer';
            }

            $.ajax({
                method: 'POST',
                url: '/register',
                contentType: 'application/json',
                data: JSON.stringify({
                    displayName: displayName,
                    email: email,
                    password: password,
                    confirmPassword: confirmPassword,
                    role: role
                }),
                success: function (response) {
                    window.location.href = response.redirect;
                },
                error: function (err) {
                    if (err.responseJSON && err.responseJSON.error) {
                        error.text(err.responseJSON.error);
                    } else {
                        error.text('Registration failed. Please try again.');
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
