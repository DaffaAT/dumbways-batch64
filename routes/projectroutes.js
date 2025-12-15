const express = require("express");
const router = express.Router();
const pool = require("../config/database");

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

router.post("/",upload.single("image"), async (req, res) => {
    console.log("DATA DARI FRONTEND:", req.body);
    console.log("FILE:", req.file);

const { name, start, end, description, language } = req.body;

    const html = req.body.language?.html === "true";
    const python = req.body.language?.python === "true";
    const java = req.body.language?.java === "true";
    const golang = req.body.language?.golang === "true";

    const imageURL = req.file
        ? `/uploads/${req.file.filename}`
        : null;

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
        language.html, 
        language.python, 
        language.java, 
        language.golang 
    ];

    const result = await pool.query(query, values);

    res.json(result.rows[0]);
});

// UPDATE PROJECT

router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            start_date,
            end_date,
            description,
            html,
            python,
            java,
            golang,
            image_url
        } = req.body;

        const result = await pool.query(
            `UPDATE projects SET
                name=$1,
                start_date=$2,
                end_date=$3,
                description=$4,
                html=$5,
                python=$6,
                java=$7,
                golang=$8,
                image_url=$9
             WHERE id=$10
             RETURNING *`,
            [name, start_date, end_date, description, html, python, java, golang, image_url, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ success: false });
        }

        res.json({ success: true, data: result.rows[0] });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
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

module.exports = router;