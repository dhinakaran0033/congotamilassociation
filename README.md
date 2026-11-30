# Congo Tamil Association website

Static HTML pages + a small PHP/MySQL API (`api/`). Tamil Charal books, event announcements and events are stored in MySQL; login is checked by PHP against the `users` table in MySQL.

```
api/          PHP endpoints (books, announcements, events, auth) + config.php
uploads/      images and PDFs added by the admin (created at runtime)
schema.sql    database tables + starter content
js/db.js      browser client for the API
```

## Run locally with XAMPP (Windows)

### 1. Install XAMPP
1. Download XAMPP for Windows (PHP 8.x) from https://www.apachefriends.org and run the installer.
2. Keep **Apache**, **MySQL**, **PHP** and **phpMyAdmin** ticked. Install to the default `C:\xampp`.
3. If Windows Firewall asks, allow Apache and MySQL on private networks.

### 2. Put the project in XAMPP's web folder
Copy this whole project folder to `C:\xampp\htdocs\cta`, so that `C:\xampp\htdocs\cta\index.html` exists.
(Or keep it where it is and edit your copy there, then re-copy to test.)

### 3. Start the servers
1. Open **XAMPP Control Panel** (run as administrator the first time).
2. Click **Start** next to **Apache** and **MySQL**. Both turn green.
   - If Apache won't start, port 80 is taken (often Skype/IIS). Click **Config > Service and Port Settings** and change the Apache port to 8080; your site is then `http://localhost:8080/cta/`.

### 4. Create the database
1. Open http://localhost/phpmyadmin
2. Click **New** (left side), name it `cta`, collation `utf8mb4_unicode_ci`, click **Create**.
3. Select the `cta` database, open the **Import** tab, choose `schema.sql` from the project, click **Import**.
   You should see tables `books`, `announcements`, `events`.

### 5. Check the settings
`api/config.php` is already set for XAMPP (host `localhost`, database `cta`, user `root`, empty password). If it is missing, copy `api/config.sample.php` to `api/config.php`.

### 6. Create your login user
The `users` table (userid, name, username, password) is created by `schema.sql` but starts empty. Open **Command Prompt** in the project folder and run:

```
C:\xampp\php\php.exe api\create-user.php "Your Name" yourusername YourStrongPassword
```

It prints `User 'yourusername' saved.` The password is stored as a bcrypt hash, never as plain text. Run the same command again to reset a password. Every user in this table can add and delete announcements, events and books.

### 7. Open the site
Go to **http://localhost/cta/** (never double-click the HTML files; PHP only runs through Apache).
- Click **Login** and sign in with the user you created in step 6.
- Events page: add/delete announcements and events. Tamil Charal page: add/delete books.
- Uploaded files appear in `uploads/`; data appears in phpMyAdmin tables.

### Troubleshooting
| Problem | Fix |
|---|---|
| "Cannot reach the server" | Open the site via `http://localhost/...`, and make sure Apache is green. |
| "Server error ... Is PHP running?" | Apache is running but PHP isn't executing; check the URL is under `htdocs`. |
| "Server error. Check the PHP error log." | Usually wrong DB name/user/password in `api/config.php` or `schema.sql` not imported. See `C:\xampp\apache\logs\error.log`. |
| Upload fails for big PDFs | In `C:\xampp\php\php.ini` set `upload_max_filesize = 30M` and `post_max_size = 32M`, then restart Apache. |
| Tamil text shows as `???` | Re-import `schema.sql` (it uses utf8mb4). |

## Deploy to Hostinger (hPanel, PHP + MySQL)
Hostinger uses **hPanel** (not cPanel); the steps are the same idea. You need a plan with PHP + MySQL (Premium/Business Web Hosting or Cloud, not a website-builder-only plan).

1. **Test locally first** (XAMPP steps above) so problems aren't mixed with hosting problems.
2. **Create the database:** hPanel > *Websites* > *Manage* > **Databases > MySQL Databases**. Enter a database name, a user name and a strong password, click *Create*. Hostinger adds a prefix, so the real names look like `u123456789_cta` (database) and `u123456789_ctauser` (user). Write down all three values.
3. **Import the tables:** same page > *Enter phpMyAdmin* for that database > *Import* > choose `schema.sql` > *Go*. You should see `books`, `announcements`, `events`, `users`.
4. **Upload the site:** hPanel > **Files > File Manager** > `public_html` (or drag-and-drop / FTP). Upload the HTML files and the `api`, `css`, `js`, `images`, `uploads` folders. Do **not** upload `wordpress/`, `.git/`, `README.md` or `schema.sql`.
5. **Create `api/config.php` on the server** (File Manager > `public_html/api`): upload/edit it so it contains your hosting values (do not leave the local `root` settings):
   ```php
   <?php
   return [
       'db_host' => 'localhost',
       'db_name' => 'u123456789_cta',
       'db_user' => 'u123456789_ctauser',
       'db_pass' => 'the password from step 2',
   ];
   ```
6. **PHP version and extensions:** hPanel > **Advanced > PHP Configuration**: choose PHP 8.1+ and make sure `pdo_mysql`, `mysqlnd` and `fileinfo` are ticked.
7. **Folder permissions:** `uploads/covers`, `uploads/pdfs`, `uploads/events` must be writable (755; use 775 only if uploads fail).
8. **Create the login user:** on your PC run `C:\xampp\php\php.exe api\create-user.php --hash YourStrongPassword` (prints a hash starting with `$2y$`). In phpMyAdmin open the `users` table > *Insert*: fill `name`, `username`, paste the hash into `password`; leave `userid` and `created_at` empty.
9. **HTTPS:** hPanel > **Security > SSL** and turn on *Force HTTPS*.
10. **Test:** open your domain, log in, add an event with an image, add a book with a PDF, then delete them.
11. **Clean up:** delete `api/create-user.php` and `api/config.sample.php` from the server (they're not needed live).

Notes
- The starter Tamil Charal PDFs in `schema.sql` link to the old `congotamilassociation.com/wp-content/...` WordPress addresses. If that WordPress site goes away, those links break: download the PDFs, then delete the starter books and re-add them through the site's *Add new book* so they're stored in `uploads/`.
- If the live domain still runs WordPress, don't overwrite it: use a subdomain (hPanel > *Domains > Subdomains*) while testing.
- Uploading very large PDFs: if it fails, raise `upload_max_filesize` and `post_max_size` in hPanel > *PHP Configuration*.

## Security notes
- Admin credentials live only in `api/config.php` (server side, blocked from direct download, not in git). Use a strong password on the live site and serve the site over HTTPS.
- Uploads are checked by real file type and size, saved with random names, and scripts can't run from `uploads/`.
