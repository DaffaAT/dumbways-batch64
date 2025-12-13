const express = require("express");
const router = express.Router();
const pool = require("../config/database");

// GET ALL PROJECTS

router.get("/", async (req, res) => {
    const result = await pool.query("SELECT * FROM projects ORDER BY id DESC");
    res.json(result.rows);
});

// CREATE PROJECT

router.post("/", async (req, res) => {
    console.log("DATA DARI FRONTEND:", req.body);

    const {
        name,
        start,
        end,
        description,
        language
    } = req.body;

    const query = `
        INSERT INTO projects
        (name, start_date, end_date, description, html, python, java, golang)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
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
    await pool.query("DELETE FROM projects WHERE id=$1", [req.params.id]);
    res.json({ success: true });
});

module.exports = router;