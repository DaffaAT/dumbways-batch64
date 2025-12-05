document.getElementById("contactBtn")?.addEventListener("click", function(event) {
    event.preventDefault(); 
    window.location.href = "contact.html";
});

let projects = JSON.parse(localStorage.getItem("projects")) || [];
function saveProjects() {
    localStorage.setItem("projects", JSON.stringify(projects));
}

function generateId() {
    return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
}
document.getElementById("projectForm")?.addEventListener("submit", function (e) {
    e.preventDefault();

    // Ambil input
    let name = document.getElementById("name").value;
    let start = document.getElementById("start").value;
    let end = document.getElementById("end").value;
    let description = document.getElementById("description").value;

   let language = {
    html: document.getElementById("html")?.checked || false,
    python: document.getElementById("python")?.checked || false,
    java: document.getElementById("java")?.checked || false,
    golang: document.getElementById("golang")?.checked || false
    };

    let imageFile = document.getElementById("image").files[0];
    let imageURL = "";

    // Jika ada gambar → convert ke Base64
    if (imageFile) {
        let reader = new FileReader();

        reader.onload = function () {

            let base64Image = reader.result; // hasil Base64

            let newProject = {
                id: generateId(),
                name,
                start,
                end,
                description,
                language,
                imageURL: base64Image
            };

            // Simpan ke array
            projects.push(newProject);
            localStorage.setItem("projects", JSON.stringify(projects));

            console.log("Project baru ditambahkan:", newProject);

            displayProjects();
        };

        reader.readAsDataURL(imageFile);
    } else {
        // Jika tidak ada gambar
        let newProject = {
            id: generateId(),
            name,
            start,
            end,
            description,
            language,
            imageURL: ""   // kosong
        };

        projects.push(newProject);
        localStorage.setItem("projects", JSON.stringify(projects));

        console.log("Project baru ditambahkan:", newProject);

        displayProjects();
    }

    this.reset();
});

function displayProjects() {
    let container = document.getElementById("projectList");
    container.innerHTML = "";

    projects.forEach((project, index) => {
        container.innerHTML += `
            <div class="col-md-4">
                <div class="project-card p-3">

                    <img src="${project.imageURL}" class="card-img-top">

                    <h5 class="mt-3 fw-bold">${project.name}</h5>
                    <small>Durasi: ${countDuration(project.start, project.end)}</small>

                    <p class="mt-2">${project.description}</p>

                    <div class="d-flex gap-2 mb-2 fs-4">
                        ${project.language.html ? "HTML (Yes)" : "HTML (No)"}
                        ${project.language.python ? "Python (Yes)" : "Python (No)"}
                        ${project.language.java ? "Java (Yes)" : "Java (No)"}
                        ${project.language.golang ? "Golang (Yes)" : "Golang (No)"}
                    </div>

                    <div class="d-flex justify-content-between">
                        <button class="btn btn-dark btn-sm">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProject('${project.id}')">Delete</button>
                    </div>

                </div>
            </div>
        `;
    });
}

window.onload = displayProjects;

function deleteProject(id) {
    projects = projects.filter(p => p.id !== id);
    localStorage.setItem("projects", JSON.stringify(projects));
    displayProjects();
}

function countDuration(start, end) {
    let s = new Date(start);
    let e = new Date(end);

    let diff = e - s;
    let months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));

    return months + " Bulan";
}
