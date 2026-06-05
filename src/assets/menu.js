// menu.js
document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-button");
  const menuDropdown = document.querySelector(".menu-dropdown");

  menuButton.addEventListener("click", () => {
    menuDropdown.classList.toggle("active");
  });
});
