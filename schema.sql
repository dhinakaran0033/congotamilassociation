-- Congo Tamil Association database. Import this once (phpMyAdmin > Import) into an empty database named `cta`.
-- Re-importing drops and recreates the tables, which erases existing data.

SET NAMES utf8mb4;

DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS events;

CREATE TABLE books (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(150) NOT NULL,
  description VARCHAR(500) NOT NULL,
  image_path  VARCHAR(255) NOT NULL,   -- cover image: uploads/covers/... or images/...
  pdf_path    VARCHAR(500) NOT NULL,   -- uploads/pdfs/... or a full URL
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE announcements (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title          VARCHAR(150) NOT NULL,
  title_ta       VARCHAR(255) NULL,    -- optional Tamil version (used by starter items)
  description    VARCHAR(500) NOT NULL DEFAULT '',
  description_ta VARCHAR(500) NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE events (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_date     DATE NOT NULL,        -- upcoming if today or later, otherwise shown under "Look back"
  title          VARCHAR(150) NOT NULL,
  title_ta       VARCHAR(255) NULL,
  description    VARCHAR(600) NOT NULL,
  description_ta VARCHAR(600) NULL,
  image_path     VARCHAR(255) NOT NULL,
  photos_url     VARCHAR(500) NULL,    -- e.g. Facebook album, shown as VIEW PHOTOS after the event
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_event_date (event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------- Starter content (oldest first so newest gets the highest id) ----------
INSERT INTO books (title, description, image_path, pdf_path) VALUES
('ஆப்பிரிக்க தமிழச்சாரல் – புரட்டாசி இதழ் – 2026', 'Africa Tamil Charal – Purattasi Issue – 2026', 'images/ATC-26-Purattasi-TS_Page_01.jpg', 'https://www.congotamilassociation.com/wp-content/uploads/2026/10/ATC-26-Purattasi-TS.pdf'),
('ஆப்பிரிக்க தமிழச்சாரல் – ஐப்பசி இதழ் – 2026', 'Africa Tamil Charal – Aippasi (Ippasy) Issue – 2026', 'images/TS-2026-Ippasy_Page_01.jpg', 'https://www.congotamilassociation.com/wp-content/uploads/2026/11/TS-2026-Ippasy-Nov.pdf');

INSERT INTO announcements (title, title_ta, description, description_ta) VALUES
('Tamil New Year 2026', 'தமிழ்ப் புத்தாண்டு 2026', '', NULL),
('Ganesh Chaturthi Celebration', 'விநாயகர் சதுர்த்தி கொண்டாட்டம்', '', NULL),
('Diwali Celebration – Registration Open', 'தீபாவளி கொண்டாட்டம் – பதிவு தொடங்கியது',
 'Registration for the CTA Diwali cultural programme is now open. Please register before 20 October.',
 'CTA தீபாவளி கலை நிகழ்ச்சிக்கான பதிவு தொடங்கிவிட்டது. அக்டோபர் 20-க்குள் பதிவு செய்யவும்.');

INSERT INTO events (event_date, title, title_ta, description, description_ta, image_path, photos_url) VALUES
('2026-04-14', 'Tamil New Year 2026', 'தமிழ்ப் புத்தாண்டு 2026',
 'A memorable celebration of Tamil New Year with cultural performances, community participation and Sports Prize Distribution.',
 'கலை நிகழ்ச்சிகள், சமூகப் பங்கேற்பு, விளையாட்டுப் போட்டி பரிசளிப்புடன் தமிழ்ப் புத்தாண்டு கொண்டாட்டம்.',
 'images/CTA-Tamil-New-Year.jpg', 'https://www.facebook.com/media/set/?set=a.26550887897914404&type=3'),
('2026-09-20', 'Ganesh Chaturthi Celebration', 'விநாயகர் சதுர்த்தி கொண்டாட்டம்',
 'A memorable celebration of Ganesh Chaturthi with cultural performances, community participation and Maha Prasad.',
 'கலை நிகழ்ச்சிகள், சமூகப் பங்கேற்பு, மகா பிரசாதத்துடன் மறக்க முடியாத விநாயகர் சதுர்த்தி கொண்டாட்டம்.',
 'images/CTA-SOuthindia-community.jpeg', 'https://www.facebook.com/congohindumandal.kinshasa'),
('2026-11-08', 'Diwali Celebration 🎉', 'தீபாவளி கொண்டாட்டம் 🎉',
 'CTA Diwali cultural programme.', 'CTA தீபாவளி கலை நிகழ்ச்சி.', 'images/CTA-Diwali.png', NULL),
('2027-01-01', 'New Year Celebration 🎉', 'புத்தாண்டு கொண்டாட்டம் 🎉',
 'Ring in the New Year together with the CTA family.', 'CTA குடும்பத்தினருடன் இணைந்து புத்தாண்டை வரவேற்போம்.', 'images/Happy-New-Year.jpeg', NULL);

-- ---------- Website login users ----------
-- Not dropped on re-import, so accounts survive. Add users with:  php api/create-user.php "Full Name" username password
-- `password` holds a bcrypt hash (from PHP password_hash), never the plain password.
CREATE TABLE IF NOT EXISTS users (
  userid     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  username   VARCHAR(50)  NOT NULL,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
