let signinForm = document.getElementById('signin-form');
let error = document.getElementById('error');

if (signinForm) {
    signinForm.addEventListener('submit', (event) => {
        try {
            error.hidden = true;
            error.textContent = '';

            let email = document.getElementById('email').value;
            let password = document.getElementById('password').value;

            if(typeof email !== 'string'){
                throw 'Email must be string';
            }

            email = email.trim().toLowerCase();

            if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
                throw 'Invalid email';
            }
            
            if(typeof password !== 'string' || password.length === 0){
                throw 'Password must be nonempty string';
            }
        } catch (e) {

            event.preventDefault();

            error.textContent = e;
            error.hidden = false;
        }
    });
}