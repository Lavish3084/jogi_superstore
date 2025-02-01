class AuthService {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users')) || {};
    }

    saveUsers() {
        localStorage.setItem('users', JSON.stringify(this.users));
    }

    signup(username, phone, password) {
        if (this.users[username]) {
            throw new Error('Username already exists!');
        }

        this.users[username] = {
            password,
            phone
        };
        this.saveUsers();
        return true;
    }

    login(usernameOrPhone, password) {
        // Check if login is with phone number
        let username = usernameOrPhone;
        for (const [user, data] of Object.entries(this.users)) {
            if (data.phone === usernameOrPhone) {
                username = user;
                break;
            }
        }

        if (this.users[username] && this.users[username].password === password) {
            return username;
        }
        throw new Error('Invalid credentials!');
    }
}

export default new AuthService();