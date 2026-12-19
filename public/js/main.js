document.addEventListener("DOMContentLoaded", () => {

    const year = document.getElementById("year");
    const exploreBtn = document.getElementById("exploreBtn");
    const message = document.getElementById("message");

    year.textContent = new Date().getFullYear();

    exploreBtn.addEventListener("click", () => {
        message.textContent =
            "Our product catalog is coming soon!";
    });

});