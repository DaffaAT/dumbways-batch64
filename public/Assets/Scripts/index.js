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

    const data = { name: document.getElementById("name").value, start: document.getElementById("start").value, end: document.getElementById("end").value, description: document.getElementById("description").value, language: { html: document.getElementById("html").checked, python: document.getElementById("python").checked, java: document.getElementById("java").checked, golang: document.getElementById("golang").checked } };


    const imageFile = document.getElementById("image").files[0];
    if (imageFile) {
        formData.append("image", imageFile);
    }

    fetch("/api/projects", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(() => loadProjects());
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

                    <img src="${project.image_url}" class="card-img-top">


                    <h5 class="mt-3 fw-bold">${project.name}</h5>

                    <small>
                        Durasi: ${countDuration(project.start_date, project.end_date)}
                    </small>

                    <p class="mt-2">${project.description}</p>

                    <div class="d-flex gap-2 mb-2 fs-6 flex-wrap">
                        ${project.language?.html ? "HTML" : ""}
                        ${project.language?.python ? "Python" : ""}
                        ${project.language?.java ? "Java" : ""}
                        ${project.language?.golang ? "Golang" : ""}
                    </div>

                    <div class="d-flex justify-content-between">
                        <button 
                            class="btn btn-dark btn-sm"
                            onclick="editProject('${project.id}')"
                        >
                            Edit
                        </button>

                        <button 
                            class="btn btn-danger btn-sm"
                            onclick="deleteProject('${project.id}')"
                        >
                            Delete
                        </button>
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
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert("Project berhasil dihapus");
            loadProjects();
        } else {
            alert("Gagal menghapus project");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Terjadi error");
    });
}


function countDuration(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diff = endDate - startDate;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `${days} hari`;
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

window.deleteProject = deleteProject;

document.addEventListener("DOMContentLoaded", () => {
    loadProjects();
});

function showRegister() {
    document.getElementById('login-box').style.display = 'none';
    document.getElementById('register-box').style.display = 'block';
}

function showLogin() {
    document.getElementById('register-box').style.display = 'none';
    document.getElementById('login-box').style.display = 'block';
}

//register
function register() {
    const username = document.getElementById("register-username").value;
    const password = document.getElementById("register-password").value;

    if (!username || !password) {
        alert("Username dan password wajib diisi");
        return;
    }

    fetch("/api/projects/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.user) {
            alert("Registrasi berhasil");
            console.log("REGISTER SUCCESS:", data);
        } else {
            alert(data.message || "Registrasi gagal");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Terjadi error saat register");
    });
}

//login
function login() {
    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;

    if (!username || !password) {
        alert("Username dan password wajib diisi");
        return;
    }

    fetch("/api/projects/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.user) {
            alert("Login berhasil");
            console.log("LOGIN SUCCESS:", data);
        } else {
            alert(data.message || "Login gagal");
        }
    })
    .catch(err => {
        console.error(err);
        alert("Terjadi error saat login");
    });
}
