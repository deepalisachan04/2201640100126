const express = require('express');
const { nanoid } = require('nanoid');
const { addMinutes, formatISO, isBefore } = require('date-fns');
const geoip = require('geoip-lite');
const { createTables, db } = require('./database');

const server = express();
const SERVER_PORT = process.env.PORT || 3000;

server.use(express.json());
createTables();

server.get('/', (req, res) => {
  res.status(200).send('Service is operational.');
});

server.post('/shorturls', (req, res) => {
  const { url: destination, validity: duration, shortcode: alias } = req.body;

  if (!destination) {
    return res.status(400).json({ error: 'Destination URL is required.' });
  }

  const shortId = alias || nanoid(7);
  const validFor = duration || 30; // Default validity is 30 minutes
  const expiryTime = addMinutes(new Date(), validFor);
  
  const sqlInsert = `INSERT INTO short_urls (shortcode, original_url, expires_at) VALUES (?, ?, ?)`;
  const params = [shortId, destination, expiryTime.toISOString()];

  db.run(sqlInsert, params, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Requested shortcode is unavailable.' });
      }
      console.error(err.message);
      return res.status(500).json({ error: 'Server failed to process the request.' });
    }
    const payload = {
      shortLink: `http://localhost:${SERVER_PORT}/${shortId}`,
      expiry: formatISO(expiryTime),
    };
    res.status(201).json(payload);
  });
});

server.get('/shorturls/:shortcode', (req, res) => {
  const { shortcode: lookupCode } = req.params;
  const sqlFetchUrl = `SELECT * FROM short_urls WHERE shortcode = ?`;

  db.get(sqlFetchUrl, [lookupCode], (err, linkData) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ error: 'Failed to retrieve link information.' });
    }

    if (!linkData) {
      return res.status(404).json({ error: 'The requested link does not exist.' });
    }

    const sqlFetchClicks = `SELECT * FROM clicks WHERE shortcode = ?`;

    db.all(sqlFetchClicks, [lookupCode], (err, clickRecords) => {
      if (err) {
        console.error(err.message);
        return res.status(500).json({ error: 'Failed to retrieve click analytics.' });
      }

      const statsPayload = {
        totalClicks: clickRecords.length,
        urlInfo: {
          originalUrl: linkData.original_url,
          creationDate: linkData.created_at,
          expiryDate: linkData.expires_at,
        },
        clickDetails: clickRecords.map(item => ({
          timestamp: item.clicked_at,
          referrer: item.referrer,
          location: item.location,
        })),
      };
      res.status(200).json(statsPayload);
    });
  });
});

server.get('/:shortcode', (req, res) => {
  const { shortcode: lookupId } = req.params;
  const sqlFindUrl = `SELECT * FROM short_urls WHERE shortcode = ?`;

  db.get(sqlFindUrl, [lookupId], (err, record) => {
    if (err) {
      console.error(err.message);
      return res.status(500).send('A server error occurred.');
    }

    if (!record) {
      return res.status(404).send('The link you followed could not be found.');
    }

    const currentTime = new Date();
    const expirationDate = new Date(record.expires_at);

    if (isBefore(expirationDate, currentTime)) {
      return res.status(410).send('The link you followed has expired.');
    }

    const clientIp = req.ip;
    const geoData = geoip.lookup(clientIp);
    const clientLocation = geoData ? `${geoData.city}, ${geoData.country}` : 'N/A';
    const httpReferrer = req.get('Referer') || 'Direct';

    const sqlLogClick = `INSERT INTO clicks (shortcode, referrer, location) VALUES (?, ?, ?)`;
    db.run(sqlLogClick, [lookupId, httpReferrer, clientLocation]);

    res.redirect(302, record.original_url);
  });
});

server.listen(SERVER_PORT, () => {
  console.log(`Server is live on port ${SERVER_PORT}.`);
});