const express = require("express");
const router = express.Router();
const pool = require("../config/database");
const bcrypt = require('bcrypt');

//UPLOAD IMAGE
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads");
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1e9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

// GET ALL PROJECTS

router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM projects ORDER BY created_at DESC"
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch projects" });
    }
});

// CREATE PROJECT
router.post("/", upload.single("image"), async (req, res) => {
    try {
        console.log("REQ BODY:", req.body);
        console.log("REQ FILE:", req.file);

        const { name, start, end, description } = req.body;

        let language;
        try {
            language = req.body.language ? JSON.parse(req.body.language) : {};
        } catch (parseError) {
            console.error("Error parsing language:", parseError);
            language = { html: false, python: false, java: false, golang: false };
        }

        const query = `
            INSERT INTO projects
            (name, start_date, end_date, description, html, python, java, golang, image_url)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
            RETURNING *
        `;

        const values = [
            name,
            start,
            end,
            description,
            language.html || false,
            language.python || false,
            language.java || false,
            language.golang || false,
            req.file ? `/uploads/${req.file.filename}` : null
        ];

        console.log("VALUES:", values);

        const result = await pool.query(query, values);

        res.json({ success: true, data: result.rows[0] });

    } catch (err) {
        console.error("SERVER ERROR:", err);
        res.status(500).json({ success: false, message: err.message });
    }
});
// UPDATE PROJECT
router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        const { id } = req.params;

        console.log("UPDATE BODY:", req.body);
        console.log("UPDATE FILE:", req.file);

        const { name, start, end, description } = req.body;

        let language;
        try {
            language = req.body.language ? JSON.parse(req.body.language) : {};
        } catch (err) {
            console.error("Language parse error:", err);
            language = {};
        }

        const query = `
            UPDATE projects SET
                name = $1,
                start_date = $2,
                end_date = $3,
                description = $4,
                html = $5,
                python = $6,
                java = $7,
                golang = $8,
                image_url = COALESCE($9, image_url)
            RETURNING *
        `;

        const values = [
            name,
            start,
            end,
            description,
            language.html || false,
            language.python || false,
            language.java || false,
            language.golang || false,
            req.file ? `/uploads/${req.file.filename}` : null
        ];

        const result = await pool.query(query, values);

        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: "Project not found" });
        }

        res.json({ success: true, data: result.rows[0] });

    } catch (err) {
        console.error("UPDATE ERROR:", err);
        res.status(500).json({ success: false, message: err.message });
    }
});


// DELETE PROJECT

router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    await pool.query(
        "DELETE FROM projects WHERE id = $1",
        [id]
    );

    res.json({ success: true });
});

//Register user
router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    console.log("BODY:", req.body);

    if (!username || !password) {
        console.log("REGISTER FAILED: Data tidak lengkap");
        return res.status(400).json({ message: 'Username dan password wajib diisi' });
    }

    try {
        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username',
            [username, hashedPassword]
        );

        console.log("REGISTER SUCCESS:", result.rows[0]);
        res.status(201).json({
            message: 'Registrasi berhasil',
            user: result.rows[0]
        });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ message: 'Username sudah digunakan' });
        }
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

//Login User
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    console.log("BODY:", req.body);

    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE username = $1',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Username tidak ditemukan' });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            console.log("LOGIN FAILED: Wrong password");
            return res.status(401).json({ message: 'Password salah' });
        }

        console.log("LOGIN SUCCESS:", {
            id: user.id,
            username: user.username
        });
        res.json({
            message: 'Login berhasil',
            user: {
                id: user.id,
                username: user.username
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;