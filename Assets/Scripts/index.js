document.getElementById("projectButton")?.addEventListener("click", function () {
    console.log("Button di body diklik!");
});


document.getElementById("contactBtn")?.addEventListener("click", function(event) {
    event.preventDefault(); 
    window.location.href = "contact.html";
});
