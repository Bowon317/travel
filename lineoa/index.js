

// --- Flex Message Generators for Events ---
function cleanText(str, limit) {
  if (typeof str !== 'string') str = '';
  // Remove emojis, control chars, and invalid unicode (keep only printable basic chars)
  str = str.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{200D}\u{FE0F}\u{1F1E6}-\u{1F1FF}\u{E000}-\u{F8FF}\u{FFF0}-\u{FFFF}\u{0000}-\u{001F}\u{007F}-\u{009F}]/gu, '');
  str = str.replace(/\s+/g, ' ').trim();
  if (!str) str = '-';
  if (limit && str.length > limit) str = str.slice(0, limit - 3) + '...';
  return str;
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const cleanedInput = (typeof dateString === 'string' ? dateString.replace(/[^a-zA-Z0-9\s-:]/g, ' ').trim() : dateString);
  const date = new Date(cleanedInput);
  if (isNaN(date.getTime())) return '-';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const y = date.getFullYear();
  const m = months[date.getMonth()];
  const d = date.getDate();
  let result = `${m} ${d}, ${y}`;
  while (result.includes('  ')) result = result.replace(/  /g, ' ');
  return result.trim();
}


function eventBubbleFlex(event) {
  // Sanitize and validate all fields strictly
  const title = cleanText(event?.title, 60);
  const description = cleanText(event?.description, 200);
  const dateRange = cleanText(`${formatDate(event?.start_date)} - ${formatDate(event?.end_date)}`, 60);

  if (!title && !description && !dateRange) return undefined;

  return {
    type: 'bubble',
    body: {
      type: 'box',
      layout: 'vertical',
      contents: [
        { type: 'text', text: title, weight: 'bold', size: 'lg', wrap: true, color: '#1DB446' },
        { type: 'text', text: dateRange, size: 'xs', color: '#888888', margin: 'md' },
        { type: 'text', text: description, size: 'sm', color: '#555555', wrap: true, margin: 'md' },
      ]
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        {
          type: 'button',
          style: 'primary',
          height: 'sm',
          color: '#1DB446',
          action: {
            type: 'message',
            label: 'ดูรายละเอียด',
            text: `ขอรายละเอียดกิจกรรม ${title}`
          }
        }
      ],
      flex: 0
    }
  };
}


function eventCarouselFlex(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return {
      type: 'text',
      text: 'ไม่มีกิจกรรมที่กำลังดำเนินอยู่ในขณะนี้ครับ/ค่ะ'
    };
  }
  // Build bubbles, filter out invalid, limit to 10
  const bubbles = events.map(eventBubbleFlex).filter(Boolean).slice(0, 10);
  if (bubbles.length === 0) {
    return {
      type: 'text',
      text: 'ไม่มีกิจกรรมที่กำลังดำเนินอยู่ในขณะนี้ครับ/ค่ะ'
    };
  }
  return {
    type: 'flex',
    altText: 'กิจกรรม/โปรโมชั่นที่กำลังดำเนินอยู่',
    contents: {
      type: 'carousel',
      contents: bubbles
    }
  };
}

require('dotenv').config();

const express = require('express');
const app = express();
const line = require('@line/bot-sdk');
const mysql = require('mysql2/promise');

const path = require('path');
const axios = require('axios');

// LINE bot client configuration
const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};

// Database connection pool
const dbPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const cors = require('cors');

app.use(cors());

app.get('/api/active-events', async (req, res) => {
  try {
    const [rows] = await dbPool.execute(
      'SELECT * FROM admin_events WHERE start_date <= NOW() AND end_date >= NOW() ORDER BY start_date DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper function for backend logic (e.g. for Line Bot)
async function getActiveEvents() {
  // Get current time in Thai timezone (UTC+7)
  const [[{ now_bkk }]] = await dbPool.execute('SELECT DATE_ADD(NOW(), INTERVAL 7 HOUR) as now_bkk');
  
  // Get all events and compare their dates in the query
  const [rows] = await dbPool.execute(
    `SELECT *, 
      DATE_FORMAT(start_date, '%Y-%m-%d %H:%i:%s') as formatted_start,
      DATE_FORMAT(end_date, '%Y-%m-%d %H:%i:%s') as formatted_end,
      DATE_FORMAT(DATE_ADD(NOW(), INTERVAL 7 HOUR), '%Y-%m-%d %H:%i:%s') as current_time_bkk
    FROM admin_events 
    WHERE start_date <= DATE_ADD(NOW(), INTERVAL 7 HOUR)
    AND end_date >= DATE_ADD(NOW(), INTERVAL 7 HOUR)
    ORDER BY start_date DESC`
  );

  // Detailed debug logging
  console.log('=== Active Events Debug Info ===');
  console.log('Current time (BKK):', now_bkk);
  console.log('Found events:', rows.length);
  
  rows.forEach((event, i) => {
    console.log(`\nEvent ${i + 1}:`, {
      id: event.event_id,
      title: event.title,
      start: event.formatted_start,
      end: event.formatted_end,
      current: event.current_time_bkk,
      isActive: event.start_date <= now_bkk && event.end_date >= now_bkk
    });
  });

  return rows;
}
// Load environment variables from .env file
require('dotenv').config();

// Only use express.json() for non-webhook routes to avoid LINE SDK error
app.use((req, res, next) => {
  if (req.path === '/webhook') return next();
  express.json()(req, res, next);
});
// Serve static files from the 'images' directory
app.use('/images', express.static(path.join(__dirname, 'images')));
// --- Admin API Endpoints for Dashboard ---

// GET /api/users
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await dbPool.execute('SELECT * FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reviews
app.get('/api/reviews', async (req, res) => {
  try {
    const [rows] = await dbPool.execute('SELECT * FROM reviews');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/search-logs
app.get('/api/search-logs', async (req, res) => {
  try {
    const [rows] = await dbPool.execute('SELECT * FROM search_logs');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/events
app.get('/api/events', async (req, res) => {
  try {
    const [rows] = await dbPool.execute('SELECT * FROM admin_events');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/events/:id
app.put('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, start_date, end_date } = req.body;
    
    if (!title || !description || !start_date || !end_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    await dbPool.execute(
      'UPDATE admin_events SET title=?, description=?, start_date=?, end_date=? WHERE event_id=?',
      [title, description, start_date, end_date, id]
    );
    
    const [rows] = await dbPool.execute('SELECT * FROM admin_events WHERE event_id = ?', [id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/events/:id
app.delete('/api/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbPool.execute('DELETE FROM admin_events WHERE event_id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/users/:id
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbPool.execute('DELETE FROM users WHERE user_id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/search-logs/:id
app.delete('/api/search-logs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbPool.execute('DELETE FROM search_logs WHERE log_id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/reviews/:id
app.delete('/api/reviews/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbPool.execute('DELETE FROM reviews WHERE review_id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/events (Add new event)
app.post('/api/events', async (req, res) => {
  try {
    const { title, description, start_date, end_date } = req.body;
    if (!title || !start_date || !end_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const [result] = await dbPool.execute(
      'INSERT INTO admin_events (title, description, start_date, end_date) VALUES (?, ?, ?, ?)',
      [title, description || '', start_date, end_date]
    );
    const [rows] = await dbPool.execute('SELECT * FROM admin_events WHERE event_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stats
app.get('/api/stats', async (req, res) => {
  try {
    const [[users]] = await dbPool.execute('SELECT COUNT(*) as totalUsers FROM users');
    const [[searches]] = await dbPool.execute('SELECT COUNT(*) as totalSearches FROM search_logs');
    const [[avgRating]] = await dbPool.execute('SELECT AVG(rating) as avgRating FROM reviews WHERE rating IS NOT NULL');
    const [[activeEvents]] = await dbPool.execute("SELECT COUNT(*) as activeEvents FROM admin_events WHERE start_date <= NOW() AND end_date >= NOW()");
    res.json({
      totalUsers: users.totalUsers,
      totalSearches: searches.totalSearches,
      avgRating: avgRating.avgRating ? Number(avgRating.avgRating).toFixed(2) : null,
      activeEvents: activeEvents.activeEvents
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const client = new line.Client(config);

// Webhook endpoint
app.post('/webhook', line.middleware(config), (req, res) => {
  Promise
    .all(req.body.events.map(handleEvent))
    .then((result) => res.json(result))
    .catch((err) => {
      console.error(err);
      res.status(500).end();
    });
});


// --- Gemini API Integration ---
async function askGemini(question) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    // ใช้ model ที่ account ของคุณมีสิทธิ์ เช่น gemini-2.5-flash
    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await axios.post(url, {
      contents: [{ parts: [{ text: question }] }]
    });

    return response.data.candidates?.[0]?.content?.parts?.[0]?.text 
           || 'Sorry, I could not get a response.';
  } catch (err) {
    console.error('Gemini API error:', err.response?.data || err.message);
    return 'Sorry, I could not get a response from Gemini.';
  }
}


// --- Google Maps API Integrations ---
async function searchPlaceByName(name) {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(name)}&key=${apiKey}`;
    const response = await axios.get(url);
    return response.data.results;
  } catch (err) {
    console.error('Google Maps Place Search error:', err.response?.data || err.message);
    return [];
  }
}

// --- Nearby Places (with random pick) ---
async function searchNearbyPlaces(lat, lng, keyword) {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    // ✅ ใช้ rankby=distance เพื่อหาที่ใกล้สุดจริง ๆ
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&keyword=${encodeURIComponent(keyword)}&rankby=distance&key=${apiKey}`;

    const response = await axios.get(url);
    const results = response.data.results || [];

    if (results.length === 0) {
      return [];
    }

    // ✅ สุ่มเลือก 5 ที่จากผลลัพธ์ (กันเจอแต่ที่เดิม ๆ)
    const shuffled = results.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);

  } catch (err) {
    console.error('Google Maps Nearby API error:', err.response?.data || err.message);
    return [];
  }
}


// --- Log search to MySQL ---
async function logSearch(userId, query) {
  try {
    // Get user_id from line_user_id
    const [users] = await dbPool.execute('SELECT user_id FROM users WHERE line_user_id = ?', [userId]);
    if (users.length > 0) {
      await dbPool.execute('INSERT INTO search_logs (user_id, query) VALUES (?, ?)', [users[0].user_id, query]);
    }
  } catch (err) {
    console.error('Failed to log search:', err);
  }
}

// --- Flex Message Generators ---
function placeFlex(place) {
  return {
    type: 'bubble',
    hero: {
      type: 'image',
      url: place.photos && place.photos[0] 
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${place.photos[0].photo_reference}&key=${process.env.GOOGLE_MAPS_API_KEY}` 
        : 'https://via.placeholder.com/800x533?text=No+Image',
      size: 'full',
      aspectRatio: '4:3',
      aspectMode: 'cover',
    },
    body: {
      type: 'box',
      layout: 'vertical',
      contents: [
        { type: 'text', text: place.name, weight: 'bold', size: 'lg', wrap: true },
        { type: 'text', text: place.formatted_address || place.vicinity || '', size: 'sm', color: '#888888', wrap: true },
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        {
          type: 'button',
          style: 'link',
          height: 'sm',
          action: {
            type: 'uri',
            label: 'Open in Google Maps',
            uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}&query_place_id=${place.place_id}`
          }
        }
      ],
      flex: 0
    }
  };
}


function placesCarouselFlex(places) {
  return {
    type: 'flex',
    altText: 'Nearby Places',
    contents: {
      type: 'carousel',
      contents: places.map(place => placeFlex(place)) // ✅ bubbles only
    }
  };
}

// ฟังก์ชันใหม่ สำหรับห่อ bubble ให้เป็น flex message ที่ LINE ยอมรับ
function placeFlexMessage(place) {
  return {
    type: 'flex',
    altText: `Result: ${place.name}`,
    contents: placeFlex(place) // bubble เดิมที่คุณมีอยู่แล้ว
  };
}




// --- Enhanced Event Handler ---
// State memory for each user (in-memory, for demo only)
const userState = {};

// --- Save Review Helper ---
async function saveReview(lineUserId, reviewText, placeId = null, rating = null) {
  try {
    const [users] = await dbPool.execute('SELECT user_id FROM users WHERE line_user_id = ?', [lineUserId]);
    if (users.length === 0) return;
    await dbPool.execute(
      'INSERT INTO reviews (user_id, place_id, review_text, rating) VALUES (?, ?, ?, ?)',
      [users[0].user_id, placeId, reviewText, rating]
    );
    console.log(`Saved review from ${lineUserId}`);
  } catch (err) {
    console.error('Failed to save review:', err);
  }
}
function generateDetailedEventMessage(event) {
  // Truncate description to 200 chars for safety
  const safeDescription = cleanText(event.description, 200);
  return [
    {
      type: 'flex',
      altText: `รายละเอียดกิจกรรม: ${event.title}`,
      contents: {
        type: 'bubble',
        body: {
          type: 'box',
          layout: 'vertical',
          contents: [
            { type: 'text', text: event.title, weight: 'bold', size: 'lg', wrap: true, color: '#1DB446' },
            { type: 'text', text: `${formatDate(event.start_date)} - ${formatDate(event.end_date)}`, size: 'xs', color: '#888888', margin: 'md' },
            { type: 'text', text: safeDescription || '-', size: 'sm', color: '#555555', wrap: true, margin: 'md' }
          ]
        },
        footer: {
          type: 'box',
          layout: 'vertical',
          spacing: 'sm',
          contents: [
            {
              type: 'button',
              style: 'link',
              height: 'sm',
              action: {
                type: 'uri',
                label: '🔍 ค้นหาข้อมูลเพิ่มเติม',
                uri: `https://www.google.com/search?q=${encodeURIComponent(event.title)}`
              }
            }
          ],
          flex: 0
        }
      }
    }
  ];
}
async function handleEvent(event) {
  if (event.type !== 'message' && event.type !== 'postback') {
    return Promise.resolve(null);
  }

  const userId = event.source.userId;
  await registerUser(userId);

  // --- Maps handler (Rich Menu only) ---
  if (event.type === 'postback') {
    const data = JSON.parse(event.postback.data);
    switch (data.action) {
      case 'search_place':
        // Set user state to expect place name
        userState[userId] = { mode: 'awaiting_place_name' };
        return client.replyMessage(event.replyToken, { type: 'text', text: 'Please type the name of the place you want to search for.' });
      case 'nearby_places':
        // Set user state to expect location and category
        userState[userId] = { mode: 'awaiting_location_category' };
        return client.replyMessage(event.replyToken, { type: 'text', text: 'Please share your location and type a category (e.g., restaurant, temple).' });
      case 'help':
        // Help Quick Replies
        return client.replyMessage(event.replyToken, {
          type: 'text',
          text: 'How to use this bot:\n- Use the menu to search for places or nearby spots.\n- "Search Place": Type the name of a place.\n- "Nearby Places": Share your location and type a category.\n- You can always ask for travel tips in free text!',
          quickReply: {
            items: [
              { type: 'action', action: { type: 'postback', label: 'Search Place', data: '{"action":"search_place"}' } },
              { type: 'action', action: { type: 'postback', label: 'Nearby Places', data: '{"action":"nearby_places"}' } },
              { type: 'action', action: { type: 'message', label: 'Event', text: 'I need Event.' } },
            ],
          },
        });
      case 'leave_review':
        userState[userId] = { mode: 'awaiting_review' };
        return client.replyMessage(event.replyToken, { type: 'text', text: 'Please type your review for this bot or a place. Optionally, you can add a rating (1-5) at the end, e.g. "Great place! 5".' });
    }
  }

  // --- Gemini handler (Free text) ---
  if (event.type === 'message') {
    const msg = event.message;
    // If user is in a special state from rich menu
    if (userState[userId]?.mode === 'awaiting_place_name' && msg.type === 'text') {
      // Maps handler: Search place by name
      const text = msg.text.trim();
      const places = await searchPlaceByName(text);
      if (places && places.length > 0) {
        await logSearch(userId, text);
        userState[userId] = undefined;
        client.replyMessage(event.replyToken, placeFlexMessage(places[0]));
      } else {
        return client.replyMessage(event.replyToken, { type: 'text', text: 'Sorry, I could not find that place.' });
      }
    }
    if (userState[userId]?.mode === 'awaiting_location_category') {
      // Expecting location and category
      if (msg.type === 'location') {
        // Store location, wait for category
        userState[userId].location = { lat: msg.latitude, lng: msg.longitude };
        return client.replyMessage(event.replyToken, { type: 'text', text: 'Now type a category (e.g., restaurant, temple).' });
      } else if (msg.type === 'text' && userState[userId].location) {
        // Got category after location
        const category = msg.text.trim();
        const { lat, lng } = userState[userId].location;
        const places = await searchNearbyPlaces(lat, lng, category);
        if (places && places.length > 0) {
          await logSearch(userId, `Nearby: ${category} @${lat},${lng}`);
          userState[userId] = undefined;
          return client.replyMessage(event.replyToken, [placesCarouselFlex(places)]);
        } else {
          return client.replyMessage(event.replyToken, { type: 'text', text: 'Sorry, I could not find any places in that category nearby.' });
        }
      } else {
        // Prompt for location or category
        return client.replyMessage(event.replyToken, { type: 'text', text: 'Please share your location and then type a category.' });
      }
    }

    // --- Review logic: detect 'รีวิว' at start ---
    if (msg.type === 'text' && msg.text.trim().startsWith('รีวิว')) {
      const raw = msg.text.trim();
      const after = raw.slice(5).trim(); // remove 'รีวิว' (4 chars) and space
      if (!after) {
        return client.replyMessage(event.replyToken, { type: 'text', text: "กรุณาพิมพ์ 'รีวิว' ตามด้วยความคิดเห็นของคุณครับ/ค่ะ เช่น รีวิว บอทนี้ดีมาก 5" });
      }
      // Check if last token is 1-5 and only one token
      const match = after.match(/^(.*?)(?:\s([1-5]))?$/);
      let reviewText = after;
      let rating = null;
      if (match) {
        reviewText = match[1].trim();
        if (match[2] && /^\d$/.test(match[2])) {
          // Only if the rating is at the end and no more text after
          // e.g. 'บอทนี้ดีมาก 5' => match[1]='บอทนี้ดีมาก', match[2]='5'
          rating = parseInt(match[2], 10);
        }
      }
      // If reviewText ends with a digit 1-5 but not at end, treat as text only
      // e.g. 'ใช้ได้เลยนะ 4 ขอบคุณ' => reviewText='ใช้ได้เลยนะ 4 ขอบคุณ', rating=null
      await saveReview(userId, reviewText, null, rating);
      return client.replyMessage(event.replyToken, { type: 'text', text: 'ขอบคุณสำหรับรีวิวของคุณ!' });
    }

    // --- Handle event detail requests ---
    if (msg.type === 'text' && msg.text.startsWith('ขอรายละเอียดกิจกรรม:')) {
      const eventTitle = msg.text.replace('ขอรายละเอียดกิจกรรม:', '').trim();
      const activeEvents = await getActiveEvents();
      const event = activeEvents.find(e => e.title.includes(eventTitle));
      
      if (event) {
        const detailedMessages = generateDetailedEventMessage(event);
        // 🔹 ให้ Gemini อธิบายหรือแนะนำเพิ่มเติมเกี่ยวกับกิจกรรม
        const geminiResponse = await askGemini(`กิจกรรมนี้คือ "${event.title}" ซึ่งมีรายละเอียดว่า "${event.description}". ช่วยอธิบายเพิ่มเติม หรือแนะนำว่าทำไมกิจกรรมนี้น่าสนใจในเชิงการท่องเที่ยวให้หน่อย`);
        // Try to send both Flexes, but if too large, fallback to text
        const geminiFlex = geminiFlexMessage(event.title, geminiResponse);
        // Estimate payload size (very rough, but helps)
        const payload = JSON.stringify([ ...detailedMessages, geminiFlex ]);
        if (payload.length < 9000) {
          return client.replyMessage(event.replyToken, [
            ...detailedMessages,
            geminiFlex
          ]);
        } else {
          // Fallback: send Gemini as plain text
          return client.replyMessage(event.replyToken, [
            ...detailedMessages,
            { type: 'text', text: cleanTextStrict(geminiResponse, 1000) }
          ]);
        }
      } else {
        return client.replyMessage(event.replyToken, {
          type: 'text',
          text: 'ไม่พบกิจกรรมที่คุณต้องการ หรือกิจกรรมอาจสิ้นสุดแล้ว'
        });
      }
    }

    // --- Handle review submission from rich menu (legacy/manual) ---
    if (userState[userId]?.mode === 'awaiting_review' && msg.type === 'text') {
      const text = msg.text.trim();
      // Try to extract rating at the end (e.g. 'Great! 5')
      const ratingMatch = text.match(/(.*?)(?:\s+([1-5]))?$/);
      let reviewText = text;
      let rating = null;
      if (ratingMatch) {
        reviewText = ratingMatch[1].trim();
        if (ratingMatch[2]) {
          rating = parseInt(ratingMatch[2], 10);
        }
      }
      await saveReview(userId, reviewText, null, rating);
      userState[userId] = undefined;
      return client.replyMessage(event.replyToken, { type: 'text', text: 'Thank you! Your review has been recorded.' });
    }

    // --- Gemini handler: All other free text ---
    if (msg.type === 'text') {
      const text = msg.text.trim();

      if (text === 'I need Event.') {
  const activeEvents = await getActiveEvents();
  if (activeEvents && activeEvents.length > 0) {
    if (activeEvents.length === 1) {
      // For a single event, show detailed information
      const detailedMessages = generateDetailedEventMessage(activeEvents[0]);
      return client.replyMessage(event.replyToken, detailedMessages);
    } else {
      // For multiple events, show as carousel
      return client.replyMessage(event.replyToken, eventCarouselFlex(activeEvents));
    }

  } else {
    return client.replyMessage(event.replyToken, {
      type: 'text',
      text: 'ไม่มีอีเวนท์หรือโปรโมชั่นที่กำลังดำเนินอยู่ครับ'
    });
  }
}

      // Only Gemini, never Google Maps from free text
      const geminiReply = await askGemini(text);
      return client.replyMessage(event.replyToken, geminiFlexMessage(text, geminiReply));
    }

    // If user shares location outside of rich menu flow
    if (msg.type === 'location') {
      return client.replyMessage(event.replyToken, { type: 'text', text: 'To search nearby, please use the menu and select "Nearby Places" first.' });
    }
  }
}

// Register user if not exists
async function registerUser(lineUserId) {
  try {
    const [rows] = await dbPool.execute('SELECT * FROM users WHERE line_user_id = ?', [lineUserId]);
    if (rows.length === 0) {
      // Get user profile from LINE
      const profile = await client.getProfile(lineUserId);
      await dbPool.execute('INSERT INTO users (line_user_id, name) VALUES (?, ?)', [lineUserId, profile.displayName]);
      console.log(`Registered new user: ${profile.displayName}`);
    } else {
        // Update last_active timestamp
        await dbPool.execute('UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE line_user_id = ?', [lineUserId]);
    }
  } catch (error) {
    console.error(`Failed to register or update user ${lineUserId}:`, error);
  }
}


// --- Gemini Flex Wrapper ---
function cleanTextStrict(text, limit = 2000) {
  if (typeof text !== 'string') text = '';
  // Remove markdown, emojis, control chars, excessive whitespace
  text = text.replace(/\*\*/g, '').replace(/\*/g, '');
  text = text.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{200D}\u{FE0F}\u{1F1E6}-\u{1F1FF}\u{E000}-\u{F8FF}\u{FFF0}-\u{FFFF}\u{0000}-\u{001F}\u{007F}-\u{009F}]/gu, '');
  text = text.replace(/\s+/g, ' ').trim();
  if (!text) text = '-';
  if (limit && text.length > limit) text = text.slice(0, limit - 3) + '...';
  return text;
}

function geminiFlexMessage(userText, geminiReply) {
  const MAX_REPLY_LENGTH = 1000; // stricter limit
  const MAX_QUESTION_LENGTH = 60;
  const safeReply = cleanTextStrict(geminiReply, MAX_REPLY_LENGTH);
  const safeQuestion = cleanTextStrict(userText, MAX_QUESTION_LENGTH);
  return {
    type: 'flex',
    altText: 'Gemini Reply',
    contents: {
      type: 'bubble',
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          { type: 'text', text: '🤖 Gemini Suggestion', weight: 'bold', size: 'md', color: '#1DB446' },
          { type: 'text', text: `Q: ${safeQuestion}`, wrap: true, margin: 'sm', size: 'sm', color: '#555555' },
          { type: 'separator', margin: 'md' },
          { 
            type: 'text', 
            text: safeReply, 
            wrap: true, 
            margin: 'md', 
            size: 'sm' 
          }
        ]
      },
      footer: {
        type: 'box',
        layout: 'horizontal',
        spacing: 'sm',
        contents: [
          {
            type: 'button',
            style: 'link',
            height: 'sm',
            action: {
              type: 'uri',
              label: '🔍 ค้นหาข้อมูลเพิ่มเติม',
              uri: `https://www.google.com/search?q=${encodeURIComponent(safeQuestion)}`
            }
          }
        ]
      }
    }
  };
}



const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`listening on ${port}`);
});
