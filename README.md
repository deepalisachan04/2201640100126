
# Simple URL Shortener API

A lightweight and straightforward backend service for creating, managing, and tracking short URLs.  
Built with **Node.js**, **Express**, and **SQLite**, it uses a simple file-based database solution that requires no external setup.

---

##  Features
- **Shorten URLs**: Convert long URLs into compact, shareable links.
- **Custom Aliases**: Optionally provide your own shortcode.
- **Link Expiration**: Set an expiration time (in minutes) for each short link.
- **Click Tracking**: Logs every click with timestamp, referrer, and location.
- **Usage Statistics**: Fetch total clicks and detailed analytics for any short link.

---

##  Tech Stack
- **Backend**: Node.js, Express.js  
- **Database**: SQLite3 (file-based)  

**Dependencies**:
- [`nanoid`](https://www.npmjs.com/package/nanoid) – Generate unique, URL-friendly IDs  
- [`date-fns`](https://www.npmjs.com/package/date-fns) – Date/time handling  
- [`geoip-lite`](https://www.npmjs.com/package/geoip-lite) – IP-based geolocation  
- [`sqlite3`](https://www.npmjs.com/package/sqlite3) – File-based SQL database  

---

##  Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v14 or later recommended)  
- npm (comes with Node.js)  

### Installation & Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/deepalisachan04/2201640100126.git
   cd url-shortener-api

2. Install dependencies:

   ```bash
   npm install express nanoid date-fns geoip-lite sqlite3
   ```

3. Start the server:

   ```bash
   node index.js
   ```

4. If successful, you should see:

   ```
   Connected to the SQLite database.
   Tables are ready or already exist.
   Server is live on port 3000.
   ```

The API will now be available at:
 `http://localhost:3000`

---

## 📡 API Endpoints

### 1. Create a Short URL

**POST** `/shorturls`

**Request Body (JSON)**:

```json
{
  "url": "https://www.google.com/search?q=amazing+landscapes",
  "shortcode": "landscapes",
  "validity": 60
}
```

* `url` (string, required) – Original long URL
* `shortcode` (string, optional) – Custom alias (default: random 7 chars)
* `validity` (number, optional) – Lifespan in minutes (default: 30)

**Example curl**:

```bash
curl -X POST -H "Content-Type: application/json" \
-d '{"url": "https://www.google.com/search?q=amazing+landscapes", "shortcode": "landscapes"}' \
http://localhost:3000/shorturls
```

**Response (201 Created)**:

```json
{
  "shortLink": "http://localhost:3000/landscapes",
  "expiry": "2025-09-08T10:30:00.000Z"
}
```

---

### 2. Redirect to Original URL

**GET** `/:shortcode`

Redirects user to the original URL and logs the click.

* **302 Found** → Redirect success
* **404 Not Found** → Shortcode doesn’t exist
* **410 Gone** → Link expired

**Example**:
Open `http://localhost:3000/landscapes` in your browser.

---

### 3. Get Link Statistics

**GET** `/shorturls/:shortcode`

Retrieve analytics for a short link.

**Example curl**:

```bash
curl http://localhost:3000/shorturls/landscapes
```

**Response (200 OK)**:

```json
{
  "totalClicks": 1,
  "urlInfo": {
    "originalUrl": "https://www.google.com/search?q=amazing+landscapes",
    "creationDate": "2025-09-08 09:10:25",
    "expiryDate": "2025-09-08 09:40:25"
  },
  "clickDetails": [
    {
      "timestamp": "2025-09-08 09:11:12",
      "referrer": "Direct",
      "location": "N/A"
    }
  ]
}
```
