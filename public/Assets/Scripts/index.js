function loadProjects() {
    fetch("/api/projects")
        .then(res => res.json())
        .then(projects => {
            document.getElementById("projectList").innerHTML =
                projects.map(project => `
                    <div class="col-md-4">
                        <div class="project-card p-3">
                            <h5>${project.name}</h5>
                            <p>${project.description}</p>
                            <button onclick="deleteProject('${project.id}')">Delete</button>
                        </div>
                    </div>
                `).join("");
        });
}

loadProjects();


document.getElementById("contactBtn")?.addEventListener("click", function(event) {
    event.preventDefault(); 
    window.location.href = "contact.html";
    console.log("Button Contact Clicked");
});

let editProjectId = null;

let projects = JSON.parse(localStorage.getItem("projects")) || [];
function saveProjects() {
    localStorage.setItem("projects", JSON.stringify(projects));
}

function generateId() {
    return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
}
document.getElementById("projectForm")?.addEventListener("submit", function (e) {
    e.preventDefault();

    let name = document.getElementById("name").value;
    let start = document.getElementById("start").value;
    let end = document.getElementById("end").value;
    let description = document.getElementById("description").value;

    let language = {
        html: document.getElementById("html").checked,
        python: document.getElementById("python").checked,
        java: document.getElementById("java").checked,
        golang: document.getElementById("golang").checked
    };

    let imageFile = document.getElementById("image").files[0];

    // ============= EDIT MODE =============
    if (editProjectId) {
        let project = projects.find(p => p.id === editProjectId);

        project.name = name;
        project.start = start;
        project.end = end;
        project.description = description;
        project.language = language;

        // update gambar jika user upload baru
        if (imageFile) {
            let reader = new FileReader();
            reader.onload = function () {
                project.imageURL = reader.result;
                saveProjects();
            };
            reader.readAsDataURL(imageFile);
        } else {
            saveProjects();
        }

        editProjectId = null; // kembali ke create mode
        this.reset();
        alert("Edit project berhasil!");
        setTimeout(() => {
        location.reload();
        },10);
        return;
    }

    // ============= CREATE MODE =============
    let imageURL = "";
    if (imageFile) {
        let reader = new FileReader();
        reader.onload = () => {
            imageURL = reader.result;

            addProject(name, start, end, description, language, imageURL);
        };
        reader.readAsDataURL(imageFile);
    } else {
        addProject(name, start, end, description, language, imageURL);
    }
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


function displayProjects() {
    let container = document.getElementById("projectList");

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

window.onload = displayProjects;

function deleteProject(id) {
    if (!confirm("Yakin ingin menghapus project ini?")) return;
    projects = projects.filter(p => p.id !== id);
    localStorage.setItem("projects", JSON.stringify(projects));
    displayProjects();
    console.log("Project berhasil dihapus:", id);
}

function countDuration(start, end) {
    let s = new Date(start);
    let e = new Date(end);

    let diff = e - s;
    let months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));

    return months + " Bulan";
}

function editProject(id) {
    let project = projects.find(p => p.id === id);
    if (!project) return;

    editProjectId = id; // tandai sedang edit project ini

    // Masukkan data ke form
    document.getElementById("name").value = project.name;
    document.getElementById("start").value = project.start;
    document.getElementById("end").value = project.end;
    document.getElementById("description").value = project.description;

    document.getElementById("html").checked = project.language.html;
    document.getElementById("python").checked = project.language.python;
    document.getElementById("java").checked = project.language.java;
    document.getElementById("golang").checked = project.language.golang;

    console.log("Sedang mengedit project:", project);
}
