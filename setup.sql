-- ============================================================
--  FasalDoctor AI — Database Setup
--  Run this in Hostinger phpMyAdmin → SQL tab
--  Then check: yourdomain.com/api/health/
-- ============================================================

SET NAMES utf8mb4;
SET time_zone = '+05:30';

-- ── USERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  phone       VARCHAR(15)  NOT NULL UNIQUE,
  name        VARCHAR(100) NOT NULL DEFAULT 'Farmer',
  district    VARCHAR(100) DEFAULT '',
  main_crop   VARCHAR(100) DEFAULT '',
  lang        VARCHAR(5)   DEFAULT 'hi',
  last_login  DATETIME,
  created_at  DATETIME DEFAULT NOW(),
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── OTPs ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS otps (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  phone       VARCHAR(15) NOT NULL,
  otp         VARCHAR(6)  NOT NULL,
  expires_at  DATETIME    NOT NULL,
  created_at  DATETIME DEFAULT NOW(),
  INDEX idx_phone_otp (phone, otp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── BLOGS ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blogs (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  title            VARCHAR(255) NOT NULL,
  slug             VARCHAR(255) NOT NULL UNIQUE,
  content          LONGTEXT     NOT NULL,
  category         VARCHAR(100) DEFAULT 'Blog',
  language         VARCHAR(10)  DEFAULT 'hi',
  meta_description VARCHAR(500) DEFAULT '',
  keywords         VARCHAR(500) DEFAULT '',
  image            VARCHAR(500) DEFAULT '',
  status           ENUM('published','draft') DEFAULT 'draft',
  views            INT DEFAULT 0,
  created_at       DATETIME DEFAULT NOW(),
  updated_at       DATETIME DEFAULT NOW(),
  INDEX idx_slug   (slug),
  INDEX idx_status (status),
  INDEX idx_lang   (language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── DISEASE CACHE (Google search results) ────────────────────
CREATE TABLE IF NOT EXISTS disease_cache (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  cache_key   VARCHAR(32)  NOT NULL,
  query       VARCHAR(300) NOT NULL,
  lang        VARCHAR(5)   DEFAULT 'hi',
  data        LONGTEXT     NOT NULL,
  created_at  DATETIME DEFAULT NOW(),
  UNIQUE KEY  uk_key_lang (cache_key, lang),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── ANALYSIS LOGS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analysis_logs (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  crop              VARCHAR(100),
  problem           TEXT,
  district          VARCHAR(100),
  lang              VARCHAR(5),
  detected_disease  VARCHAR(200),
  confidence        DECIMAL(5,2),
  google_used       TINYINT(1) DEFAULT 0,
  cache_hit         TINYINT(1) DEFAULT 0,
  created_at        DATETIME DEFAULT NOW(),
  INDEX idx_crop    (crop),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── CONTACT MESSAGES ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100),
  phone       VARCHAR(20),
  email       VARCHAR(150),
  message     TEXT,
  is_read     TINYINT(1) DEFAULT 0,
  created_at  DATETIME DEFAULT NOW()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── SAMPLE BLOG POST ──────────────────────────────────────────
INSERT IGNORE INTO blogs (title,slug,content,category,language,meta_description,keywords,status,created_at)
VALUES (
  'प्याज की Purple Blotch बीमारी — पहचान और उपचार',
  'pyaj-purple-blotch-bimari-pehchan-upchar',
  'प्याज में Purple Blotch एक प्रमुख फंगल बीमारी है जो Alternaria porri के कारण होती है।

लक्षण:
पत्तियों पर छोटे सफेद या पीले धब्बे जो बाद में बैंगनी-भूरे रंग में बदल जाते हैं। गंभीर संक्रमण में पत्तियाँ सूख जाती हैं और कंद का आकार कम हो जाता है।

कारण:
यह बीमारी नमी वाले मौसम में तेजी से फैलती है। 25-30°C तापमान और 90% से अधिक humidity में Alternaria porri फंगस बहुत तेजी से बढ़ता है।

तुरंत क्या करें:
1. प्रभावित पत्तियाँ तोड़कर खेत से बाहर जलाएं।
2. पानी सुबह दें, शाम को नहीं — नमी कम रहेगी।
3. Mancozeb 75% WP (2.5 ग्राम प्रति लीटर पानी) का spray करें।
4. 7-10 दिन बाद दूसरा spray करें।

जैविक उपाय:
Trichoderma viride (2 किग्रा/एकड़) मिट्टी में मिलाएं। नीम तेल 5ml/लीटर का spray भी प्रभावी है।

रोकथाम:
अगले season में certified disease-free बीज उपयोग करें। Field hygiene बनाए रखें।',
  'बीमारी उपचार',
  'hi',
  'प्याज में Purple Blotch की पहचान, कारण और पूरा उपचार। Mancozeb spray और जैविक उपाय।',
  'प्याज बीमारी, Purple Blotch, Alternaria porri, pyaj rog upchar',
  'published',
  NOW()
),
(
  'Tomato Early Blight — Identification and Treatment Guide',
  'tomato-early-blight-identification-treatment',
  'Tomato Early Blight is caused by the fungus Alternaria solani and is one of the most common diseases affecting tomato crops in India.

Symptoms:
Small brown spots with concentric rings (target-board pattern) on older leaves. Spots enlarge, leaves turn yellow and fall off. In severe cases, stems and fruits are also affected.

Cause:
Alternaria solani fungus thrives in warm (25-30°C), humid conditions. Infection spreads through wind, rain splash, and contaminated tools.

Immediate Steps:
1. Remove all infected leaves immediately and destroy them (do not compost).
2. Avoid overhead irrigation — use drip irrigation if possible.
3. Spray Mancozeb 75% WP at 2.5g per liter of water.
4. Repeat spray after 7 days.

Bio/IPM Treatment:
Apply Trichoderma viride to soil. Spray neem oil (5ml/L) every 7 days as preventive measure.

Chemical Treatment:
Mancozeb 75% WP (2.5g/L) or Chlorothalonil 75% WP (2g/L). Always follow label instructions and observe PHI (pre-harvest interval).

Prevention:
Use certified disease-resistant varieties. Maintain proper plant spacing for air circulation. Rotate crops every 2-3 years.',
  'Disease Guide',
  'en',
  'Complete guide to Tomato Early Blight — symptoms, cause, immediate steps, bio and chemical treatment for Indian farmers.',
  'tomato early blight, alternaria solani, tomato disease treatment India',
  'published',
  NOW()
);

-- Verify setup
SELECT 'Setup complete!' AS status;
SELECT table_name, table_rows FROM information_schema.tables
WHERE table_schema = DATABASE() ORDER BY table_name;
