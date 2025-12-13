const express = require("express");
const router = express.Router();

let projects = [];

function generateId() {
    return Date.now().toString();
}

// GET
router.get("/", (req, res) => {
    res.json(projects);
});

// POST
router.post("/", (req, res) => {
    const newProject = {
        id: generateId(),
        ...req.body
    };
    projects.push(newProject);
    res.json({ success: true, data: newProject });
});

// PUT
router.put("/:id", (req, res) => {
    const project = projects.find(p => p.id === req.params.id);
    if (!project) return res.status(404).json({ success: false });

    Object.assign(project, req.body);
    res.json({ success: true });
});

// DELETE
router.delete("/:id", (req, res) => {
    projects = projects.filter(p => p.id !== req.params.id);
    res.json({ success: true });
});

module.exports = router;
