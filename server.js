const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 500 * 1024 * 1024 // 500MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|webm|mov|avi/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype) || file.mimetype.startsWith('video/');
        
        if (extname || mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only images and videos are allowed'));
    }
});

// In-memory store for reveal data (in production, use a database)
const reveals = new Map();

// API Routes

// Handle multiple file uploads and create reveal
app.post('/api/upload', upload.array('media', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const { senderName, recipientName, questions } = req.body;
        
        // Parse questions if it's a string
        let parsedQuestions = [];
        if (questions) {
            parsedQuestions = typeof questions === 'string' ? JSON.parse(questions) : questions;
        }

        // Create reveal data object with multiple media files
        const revealId = uuidv4();
        
        // Process all uploaded files
        const mediaFiles = req.files.map(file => ({
            fileName: file.filename,
            mediaType: file.mimetype.startsWith('video') ? 'video' : 'image',
            mediaPath: `/uploads/${file.filename}`,
            originalName: file.originalname
        }));

        const revealData = {
            id: revealId,
            senderName: senderName || 'Someone Special',
            recipientName: recipientName || 'Love',
            mediaFiles: mediaFiles,
            questions: parsedQuestions,
            createdAt: new Date().toISOString()
        };

        // Store in memory
        reveals.set(revealId, revealData);

        // Generate shareable link
        const shareableLink = `${req.protocol}://${req.get('host')}/reveal.html?id=${revealId}`;

        res.json({
            success: true,
            revealId: revealId,
            shareableLink: shareableLink
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to upload file' });
    }
});

// Get reveal data by ID
app.get('/api/reveal/:id', (req, res) => {
    const { id } = req.params;
    const reveal = reveals.get(id);

    if (!reveal) {
        return res.status(404).json({ error: 'Reveal not found' });
    }

    res.json(reveal);
});

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));

// Serve reveal.html for direct reveal URL
app.get('/reveal', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'reveal.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`💕 Valentine's Server running on http://localhost:${PORT}`);
    console.log(`📝 Upload page: http://localhost:${PORT}/`);
});
