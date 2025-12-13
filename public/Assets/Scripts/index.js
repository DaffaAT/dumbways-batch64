document.addEventListener("DOMContentLoaded", () => {
    loadProjects();
});

function loadProjects() {
    fetch("/api/projects")
        .then(res => res.json())
        .then(data => {
            displayProjects(data);
        })
        .catch(err => console.error(err));
}

document.getElementById("contactBtn")?.addEventListener("click", function(event) {
    event.preventDefault(); 
    window.location.href = "contact.html";
    console.log("Button Contact Clicked");
});

document.getElementById("projectForm")?.addEventListener("submit", function (e) {
    e.preventDefault();

    const data = {
        name: document.getElementById("name").value,
        start: document.getElementById("start").value,
        end: document.getElementById("end").value,
        description: document.getElementById("description").value,
        language: {
            html: document.getElementById("html").checked,
            python: document.getElementById("python").checked,
            java: document.getElementById("java").checked,
            golang: document.getElementById("golang").checked
        }
    };

    fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(() => {
        alert("Project berhasil ditambahkan!");
        loadProjects();
        this.reset();
    });
});

function addProject(name, start, end, description, language, imageURL) {
    let newProject = {
        id: generateId(),
        name,
        start,
        end,
        description,
        language,
        imageURL
    };

    projects.push(newProject);
    saveProjects();
    console.log("Project baru ditambahkan:", newProject);
}


function displayProjects(projects) {
    const container = document.getElementById("projectList");

    container.innerHTML = projects
        .map(project => `
            <div class="col-md-4">
                <div class="project-card p-3">

                    <img src="${project.imageURL}" class="card-img-top">

                    <h5 class="mt-3 fw-bold">${project.name}</h5>
                    <small>Durasi: ${countDuration(project.start, project.end)}</small>

                    <p class="mt-2">${project.description}</p>

                        <div class="d-flex gap-2 mb-2 fs-4">
                            ${project.language.html ? "HTML" : ""}
                            ${project.language.python ? "Python" : ""}
                            ${project.language.java ? "Java" : ""}
                            ${project.language.golang ? "Golang" : ""}
                        </div>

                    <div class="d-flex justify-content-between">
                        <button class="btn btn-dark btn-sm" onclick="editProject('${project.id}')">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProject('${project.id}')">Delete</button>
                    </div>

                </div>
            </div>
        `)
        .join("");
}

function deleteProject(id) {
    if (!confirm("Yakin ingin hapus project?")) return;

    fetch(`/api/projects/${id}`, {
        method: "DELETE"
    })
    .then(() => {
        loadProjects();
    });
}

function countDuration(start, end) {
    let s = new Date(start);
    let e = new Date(end);

    let diff = e - s;
    let months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));

    return months + " Bulan";
}

function updateProject(id, data) {
    fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
    .then(() => {
        alert("Project berhasil diupdate!");
        loadProjects();
    });
}
