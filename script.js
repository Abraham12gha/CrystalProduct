const sections = document.querySelectorAll(".hero-container > div");
const dots = document.querySelectorAll(".dots");

let currentIndex = 0;
let isScrolling = false;


dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    currentIndex = index;
    sections[currentIndex].scrollIntoView({ behavior: "smooth" });
  });
});


window.addEventListener("wheel", (e) => {
  if (isScrolling) return; 

  if (e.deltaY > 0) {
    if (currentIndex < sections.length - 1) {
      currentIndex++;
    }
  } else {
    if (currentIndex > 0) {
      currentIndex--;
    }
  }

  isScrolling = true;
  sections[currentIndex].scrollIntoView({ behavior: "smooth" });

  setTimeout(() => {
    isScrolling = false;
  }, 800);
});









function openSideBar(){
    let sidebar = document.getElementById("sidebar-nav");
    let content = document.getElementById("main-content");
    sidebar.style.display = 'block';
    content.classList.add("blur-background");
}

function closeSideBar(){
    let sidebar = document.getElementById("sidebar-nav");
    let content = document.getElementById("main-content");
    sidebar.style.display = 'none';
    content.classList.remove("blur-background");
}









const crystals = [
  "Rose Quartz", 
  "Amethyst", 
  "Clear Quartz", 
  "Citrine", 
  "Obsidian", 
  "Tiger’s Eye", 
  "Moonstone", 
  "Aquamarine"
];

function showSuggestions(value) {
  const suggestionsBox = document.getElementById("suggestions");
  suggestionsBox.innerHTML = ""; 

  if (value.trim() === "") {
    suggestionsBox.style.display = "none";
    return;
  }


  const filtered = crystals.filter(item =>
    item.toLowerCase().includes(value.toLowerCase())
  );

  if (filtered.length === 0) {
    suggestionsBox.innerHTML = "<p>No results found</p>";
  } else {
    filtered.forEach(item => {
      let p = document.createElement("p");
      p.textContent = item;
      p.onclick = () => selectSuggestion(item);
      suggestionsBox.appendChild(p);
    });
  }

  suggestionsBox.style.display = "block";
}

function selectSuggestion(item) {
  document.getElementById("searchInput").value = item;
  document.getElementById("suggestions").style.display = "none";

}

    window.addEventListener("load", function() {
      document.getElementById("loader").style.display = "none";
      document.getElementById("content").style.display = "block";
    });
