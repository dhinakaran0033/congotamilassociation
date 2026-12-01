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

## Deploy to Hostinger / any cPanel host (PHP + MySQL)
Menu names below are for **cPanel** (Hostinger's own hPanel uses similar names under *Databases*, *Files* and *Advanced*). You need a plan with PHP + MySQL.

1. **Test locally first** (XAMPP steps above) so problems aren't mixed with hosting problems.
2. **Create the database:** cPanel > **MySQL Databases** (or *MySQL Database Wizard*): create a database, create a user with a strong password, then *Add User To Database* with **All Privileges**. cPanel adds a prefix, so the real names look like `acct_cta` and `acct_ctauser`. Write them down.
3. **Import the tables:** cPanel > **phpMyAdmin** > select that database > *Import* > choose `schema.sql` > *Go*. You should see `books`, `announcements`, `events`, `users`.
4. **Upload the site:** cPanel > **File Manager** > `public_html` (or FTP). Upload the HTML files and the `api`, `css`, `js`, `images`, `uploads` folders. Do **not** upload `wordpress/`, `.git/`, `README.md` or `schema.sql`.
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
6. **PHP version and extensions:** cPanel > **Select PHP Version** (or *MultiPHP Manager*): choose PHP 8.1+. In Select PHP Version > *Extensions* tick `pdo_mysql`, `mysqlnd`, `fileinfo`. If you cannot find this, they are normally on by default; just test login and an upload.
7. **Folder permissions:** File Manager > `uploads` > right-click `covers`, `pdfs`, `events` > **Change Permissions**: 755 (use 775 only if uploads fail).
8. **Create the login user:** on your PC run `C:\xampp\php\php.exe api\create-user.php --hash YourStrongPassword` (prints a hash starting with `$2y$`). In phpMyAdmin open the `users` table > *Insert*: fill `name`, `username`, paste the hash into `password`; leave `userid` and `created_at` empty.
9. **HTTPS:** cPanel > **SSL/TLS Status** > run *AutoSSL*. To force HTTPS use *Domains > Force HTTPS Redirect*, or add to `public_html/.htaccess`: `RewriteEngine On`, `RewriteCond %{HTTPS} off`, `RewriteRule ^(.*)$ https://%{HTTP_HOST}/$1 [L,R=301]` (one per line).
10. **Test:** open your domain, log in, add an event with an image, add a book with a PDF, then delete them.
11. **Clean up:** delete `api/create-user.php` and `api/config.sample.php` from the server (they're not needed live).

Notes
- The starter Tamil Charal PDFs in `schema.sql` link to the old `congotamilassociation.com/wp-content/...` WordPress addresses. If that WordPress site goes away, those links break: download the PDFs, then delete the starter books and re-add them through the site's *Add new book* so they're stored in `uploads/`.
- If the live domain still runs WordPress, don't overwrite it: use a subdomain (cPanel > *Domains > Subdomains*) while testing.
- Uploading very large PDFs: if it fails, raise `upload_max_filesize` and `post_max_size` in cPanel > *MultiPHP INI Editor* (or Select PHP Version > Options).

## Security notes
- Admin credentials live only in `api/config.php` (server side, blocked from direct download, not in git). Use a strong password on the live site and serve the site over HTTPS.
- Uploads are checked by real file type and size, saved with random names, and scripts can't run from `uploads/`.

## If you can't find PHP settings in cPanel
You don't need them. Do this instead:
1. Upload `check.php` to `public_html` and open `https://yourdomain/check.php`.
   - You see the report: PHP is working. Fix any line marked FAIL.
   - You see PHP source code or a download prompt: PHP isn't enabled on that hosting plan or folder. Contact name.com support and ask: "Please enable PHP 8.x with PDO MySQL on my hosting."
2. Missing `pdo_mysql` / `fileinfo`: ask support to enable them (some hosts have no switch for it).
3. Upload size too small: create a file named `.user.ini` in `public_html` containing
   ```
   upload_max_filesize = 30M
   post_max_size = 32M
   ```
   Wait a few minutes, then reload `check.php` to confirm.
4. Folder permissions: File Manager > right-click the folder > **Change Permissions** (755, or 775 if uploads fail).
5. Delete `check.php` when everything says OK.
