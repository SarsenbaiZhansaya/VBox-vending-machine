document.addEventListener("DOMContentLoaded", () => {

    const year = document.getElementById("year");
    const exploreBtn = document.getElementById("exploreBtn");

    year.textContent = new Date().getFullYear();

    exploreBtn.addEventListener("click", () => {
        window.location.href = "/locations.html";
    });

});