# Event Monitoring System

An event monitoring system that utilizes qr code for registration and attendance. 

## Database setup
1. Go to schema.sql.
2. Connect to database and create a user (from schema.sql). If hosting locally, use ...@'localhost' for CREATE USER.
3. Create a database and grant privileges to user on that database.
4. Inside the database, paste all the create tables inside schema.sql.

## .env setup
Using this sytem requires .env to properly connect to the database and store secret keys.
1. create .env inside backend/
2. use .env.example for format.
3. configure the values to match database configurations. If hosting locally, use 'localhost'
4. Generate then use secret keys for JWT and QR HMAC.

## hosting locally
1. Go to terminal.
2. Go to the root of this project.
3. type `npm run build && npm run start` and press enter.
4. the terminal should output the url. Visit it using a web browser.
