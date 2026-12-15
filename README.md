# CraftedArtisans

## Project Description

CraftedArtisans is a web application that connects artists with customers interested in commissioning custom artwork. Artists can showcase their work create commission listings, manage incoming requests, communicate with customers, and provide progress updates. Customers can browse artists and commission listings, request custom artwork, communicate with artists, and review completed commissions.

The application supports two account types:
- **Artists:** Create and manage artwork listings, maintain artist profile, set commission availability, and accept payment methods, manage commission requests, and communicate with customers
- **Customers:** Browse commission listings, request artwork, communicate with artists, review completed commissions, and manage their commissions

## Technologies Used

- Node.js
- Express
- Express Session
- MongoDB
- Handlebars
- JavaScript
- HTML
- CSS
- jQuery
- Multer
- bcrypt
- XSS

## Installation and Setup

### Requirements

- Node.js and npm
- MongoDB Server

### 1. Install Dependencies

Open terminal in project directory and run:

```bash
npm install
```

### 2. Start MongoDB

Make sure your local MongoDB server is running

The application connects to:
```text
mongodb://localhost:27017/
```

The database is named:
```text
CraftedArtisan
```

### 3. Seed Database

Run following command to populate the database with sample users and app data:

```bash
npm run seed
```

**Important:** The seed script clears existing data in all nine collections before inserting sample data. Only run this command when you are okay with replacing all existing app data.

### 4. Start the Application

Run:

```bash
npm start
```

Open the application in your browser:

```text
http://localhost:3000
```

## Sample Accounts

The seed script creates four sample accounts. All accounts use the same password. ALL EMAILS AND IDENTITIES ARE FAKE

**Password:** `Crafted123!`

| Account Type | Email |
| --- | --- |
| Artist | maya@gmail.com |
| Artist | leo@gmail.com |
| Customer | ava@gmail.com |
| Customer | noah@gmail.com |

You can sign in using any of these accounts to explore the application from an artist or customer perspective

You can also register a new account and choose to register as an artist or customer.

## Application Features and Navigation

### 1. Registration and Authentication

Users can register for an account as either an artist or a customer

- Create an account using display name, email, and password
- Sign in using existing account
- Sign out when finished
- Email addresses and display names must be unique

### 2. Home Page and Browsing Listings

The home page allows users to explore artwork and available commission listings

Customers can browse commission opportunities and find artists whose artwork matches what they are looking for

Commission listings include:

- Listing title and description
- Artist Information
- Category
- Price
- Estimated completion time
- Example images

Customers can use available search and filtering features to find listings based on their preferences as well

### 3. Artist Profiles

Artist profiles provide information about individual artists, including:

- Display name
- Artist biography
- Commission availability
- Accepted payment methods
- Artwork and artist information

Artists can edit their profile information, update their availability, and payment methods

Customers can view artist information when deciding which artist to commission

### 4. Artist Dashboard

Artists can access their dashboard after signing in with an artist account

The artist dashboard provides access to:

- Managing commission listings
- Viewing incoming commission requests
- Managing existing commissions
- Managing uploaded artwork
- Accessing commission information

Artists can accept or reject incoming commission requests and manage commissions as work progresses

### 5. Customer Dashboard

Customers can access their dashboard after signing in with a customer account

The customer dashboard provides access to:

- Viewing requested commissions
- Checking commission statuses
- Accessing commission details
- Following up on ongoing commissions

Customers can use their dashboard to keep track of their commission requests and completed work

### 6. Requesting a Commission

Customers can request a commission by opening commission listing

The commission request includes information about requested artwork, such as its title and description, along with agreed price and selected payment method

After submitting the request, the artist can review it and either accept or reject it

## 7. Commission Management

Each commission has its own page containing the commission information, conversation, and updates

The commission workflow uses the following statuses:

| Status | Description |
|---|---|
| `requested` | The customer has submitted a commission request |
| `accepted` | The artist has accepted the request |
| `rejected` | The artist has rejected the request |
| `in_progress` | The artist is working on the commission |
| `awaiting_approval` | The artist has submitted the final artwork for customer review |
| `completed` | The customer has approved the final artwork |

Artists can move accepted commissions into progress, submit updates, and submit final artwork for approval

Customers can approve the final artwork or request revision

### 8. Messages

Messages are associated with individual commissions

To access messages:

1. Sign in as artist or customer
2. Open appropriate dashboard
3. Find commission you want to discuss
4. Open commission's details page
5. Use the Messages section to view conversation and send a message

Both artist and customer involved in commission can communicate through its message section

### 9. Artwork Gallery

Artist can upload artwork to showcase their work

Artwork records include:

- Artwork title
- Description
- Category
- Style
- Image

Artists can view, edit, and delete their uploaded artwork

Uploaded artwork images are stored in MongoDB as binary image data

### 10. Commission Updates and Final Artwork

Artists can provide updates on their commissions as they work

Updates can be submitted as either:

- **Progress updates:** Share information about the current state of the artwork
- **Final updates:** Submit completed artwork for customer approval

After final update is submitted, the customer can approve artwork or request revisions

### 11. Reviews

Customers can leave reviews for artists after a commission has been completed

Reviews include:

- A rating from 1 to 5
- A written comment

Reviews are associated with the completed commission and its artist

### 12. Reports

Users can submit reports about issues involving artists, listings, messages, or payments

Reports are stored so they can be reviewed and managed

### 13. Notifications

Users receive notifications about relevant application activity, such as commission requests, updates, and completed commissions

Notifications include a read status so users can keep track of which notifications they have viewed.

## Database Collections

CraftedArtisans uses MongoDB with the following collections

| Collection | Purpose |
|---|---|
| `users` | Stores artist and customer accounts and profile information |
| `listings` | Stores artist commission listings |
| `artwork` | Stores uploaded artwork and image data |
| `commissions` | Stores customer commission requests and their statuses |
| `messages` | Stores conversations associated with commissions |
| `updates` | Stores commission progress and final artwork updates |
| `reviews` | Stores customer reviews for completed commissions |
| `reports` | Stores reports submitted by users |
| `notifications` | Stores user notifications |

## Project Structure

```text
CraftedArtisans/
│
├── config/
│   ├── mongoCollections.js
│   ├── mongoConnection.js
│   └── settings.js
│
├── data/
│   ├── artwork.js
│   ├── commissions.js
│   ├── listings.js
│   ├── messages.js
│   ├── notifications.js
│   ├── reports.js
│   ├── reviews.js
│   ├── updates.js
│   └── users.js
│
├── public/
│   ├── css/
│        └── sitestyles.css
│   ├── images/
│   └── js/
│        ├── artistDashboardValidation.js
│        ├── editListing.js
│        ├── loadMore.js
│        ├── profileValidation.js
│        ├── registerValidation.js
│        └── signinValidation.js
│
├── routes/
|   ├── artist.js
|   ├── artwork.js
|   ├── auth_routes.js
│   ├── commissions.js
|   ├── dashboards.js
|   ├── home.js
|   ├── index.js
│   ├── listings.js
│   ├── messages.js
│   ├── profile.js
│   ├── reviews.js
│   └── search.js
│
├── scripts/
│   └── seed.js
│
├── views/
│   ├── layouts/
│       └── main.handlebars
│   ├── artistdashboard.handlebars
│   ├── artistprofile.handlebars
│   ├── artwork.handlebars
│   ├── commission.handlebars
│   ├── commissionlisting.handlebars
│   ├── customerdashboard.handlebars
│   ├── error.handlebars
│   ├── home.handlebars
│   ├── profile.handlebars
│   ├── register.handlebars
│   ├── searchresults.handlebars
│   └── signin.handlebars
│
├── app.js
├── helpers.js
├── middleware.js
├── package.json
└── README.md
```

## Running Application

After completing the installation and setup steps, use:

```bash
npm start
```

Then visit:

```text
http://localhost:3000
```

To reset sample database and repopulate it:

```bash
npm run seed
```

**Note:** Running seed command deletes existing documents from application's nine collections before inserting sample records