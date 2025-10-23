// -------------------- Constants & DOM --------------------
const userId = localStorage.getItem("userId") || crypto.randomUUID();
localStorage.setItem("userId", userId);

const booksGrid = document.getElementById("booksGrid");
const statusMessage = document.getElementById("statusMessage");
const searchTermInput = document.getElementById("searchTerm");
const categorySelect = document.getElementById("categorySelect");

const modal = document.getElementById("modal");
const openAddBtn = document.getElementById("openAdd");
const cancelAddBtn = document.getElementById("cancelAdd");
const saveAddBtn = document.getElementById("saveAdd");

const themeToggleBtn = document.getElementById("themeToggle");
const appBody = document.getElementById("appBody");

const navHistoryBtn = document.getElementById("navHistory");
let historyDropdown;

// -------------------- Books Data --------------------
// Load from localStorage
let allBooks = JSON.parse(localStorage.getItem("books") || "[]");

// ✅ If empty, seed default books ONCE only
if (allBooks.length === 0) {
  allBooks = [
    {
      id: "1",
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      category: "Classic",
      isAvailable: false,
      currentBorrower: "user-789",
      borrowHistory: [
        { userId: "user-789", userName: "Daniyal Akbar", borrowedAt: Date.now() - 86400000 * 5, returnedAt: null },
        { userId: "user-123", userName: "Adam", borrowedAt: Date.now() - 86400000 * 10, returnedAt: Date.now() - 86400000 * 5 }
      ]
    },
    {
      id: "2",
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      category: "Classic",
      isAvailable: true,
      currentBorrower: null,
      borrowHistory: []
    },
    {
      id: "3",
      title: "Sapiens",
      author: "Yuval Noah Harari",
      category: "Non-Fiction",
      isAvailable: false,
      currentBorrower: "user-123",
      borrowHistory: [
        { userId: "user-123", userName: "Adam", borrowedAt: Date.now() - 86400000 * 5, returnedAt: null },
        { userId: "user-456", userName: "Sara Khan", borrowedAt: Date.now() - 86400000 * 12, returnedAt: Date.now() - 86400000 * 8 }
      ]
    },
    {
      id: "4",
      title: "Dune",
      author: "Frank Herbert",
      category: "Sci-Fi",
      isAvailable: true,
      currentBorrower: null,
      borrowHistory: []
    },
    {
      id: "5",
      title: "The Martian",
      author: "Andy Weir",
      category: "Sci-Fi",
      isAvailable: true,
      currentBorrower: null,
      borrowHistory: [
        { userId: "user-456", userName: "Sara Khan", borrowedAt: Date.now() - 86400000 * 7, returnedAt: Date.now() - 86400000 * 3 }
      ]
    }
  ];
  localStorage.setItem("books", JSON.stringify(allBooks));
}

// -------------------- Helper Functions --------------------
function saveBooks() {
  localStorage.setItem("books", JSON.stringify(allBooks));
}

function renderBooks(list = allBooks) {
  booksGrid.innerHTML = "";
  if (list.length === 0) {
    booksGrid.style.display = "none";
    statusMessage.textContent = "No books found";
    return;
  }
  booksGrid.style.display = "grid";
  statusMessage.textContent = "";

  list.forEach(book => {
    const isMine = book.currentBorrower === userId;
    const buttonText = book.isAvailable ? "Borrow" : isMine ? "Return" : "Unavailable";
    const buttonClass = book.isAvailable ? "btn-primary" : isMine ? "bg-emerald-600" : "btn-ghost cursor-not-allowed";

    const borrowHist = (book.borrowHistory || [])
      .slice()
      .reverse()
      .map(h => {
        const borrowedDate = new Date(h.borrowedAt).toLocaleDateString();
        const returnText = h.returnedAt
          ? `returned on ${new Date(h.returnedAt).toLocaleDateString()}`
          : "currently borrowing";
        return `<li class="text-sm py-1 border-b border-gray-700">${h.userName} borrowed on ${borrowedDate} (${returnText})</li>`;
      })
      .join("") || "<li class='text-xs italic text-gray-500'>No records</li>";

    booksGrid.insertAdjacentHTML(
      "beforeend",
      `
      <div class="book-card">
        <div>
          <h3 class="book-title">${book.title}</h3>
          <p class="book-sub">${book.author}</p>
          <span class="badge">${book.category}</span>
          <div class="status-pill ${book.isAvailable ? "status-available" : isMine ? "status-me" : "status-borrowed"}">
            ${book.isAvailable ? "Available" : isMine ? "Borrowed by You" : "Borrowed"}
          </div>
          <ul class="history-list">${borrowHist}</ul>
        </div>
        <button class="${buttonClass} mt-3 py-2 rounded-md w-full" ${
        !book.isAvailable && !isMine ? "disabled" : ""
      } data-id="${book.id}">${buttonText}</button>
      </div>
    `
    );
  });

  populateCategoryOptions();
}

function populateCategoryOptions() {
  const categories = Array.from(new Set(allBooks.map(b => b.category)));
  categorySelect.innerHTML = `<option>All</option>` + categories.map(c => `<option>${c}</option>`).join("");
}

function applyFilters() {
  const term = searchTermInput.value.toLowerCase();
  const cat = categorySelect.value;
  const filtered = allBooks.filter(
    b =>
      (b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)) &&
      (cat === "All" || b.category === cat)
  );
  renderBooks(filtered);
}

// -------------------- Event Listeners --------------------
searchTermInput.addEventListener("input", applyFilters);
categorySelect.addEventListener("change", applyFilters);

openAddBtn.addEventListener("click", () => modal.classList.remove("hidden"));
cancelAddBtn.addEventListener("click", () => modal.classList.add("hidden"));

saveAddBtn.addEventListener("click", () => {
  const title = document.getElementById("newTitle").value.trim();
  const author = document.getElementById("newAuthor").value.trim();
  const category = document.getElementById("newCategory").value.trim();
  if (!title || !author || !category) {
    alert("All fields required!");
    return;
  }
  if (allBooks.find(b => b.title.toLowerCase() === title.toLowerCase() && b.author.toLowerCase() === author.toLowerCase())) {
    alert("Book already exists!");
    return;
  }

  const newBook = {
    id: crypto.randomUUID(),
    title,
    author,
    category,
    isAvailable: true,
    currentBorrower: null,
    borrowHistory: []
  };

  allBooks.push(newBook);
  saveBooks();
  renderBooks();
  modal.classList.add("hidden");
  document.getElementById("newTitle").value = "";
  document.getElementById("newAuthor").value = "";
  document.getElementById("newCategory").value = "";
});

booksGrid.addEventListener("click", e => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  const book = allBooks.find(b => b.id === btn.dataset.id);
  if (!book) return;

  if (book.isAvailable) {
    book.isAvailable = false;
    book.currentBorrower = userId;
    book.borrowHistory.push({
      userId,
      userName: "You",
      borrowedAt: Date.now(),
      returnedAt: null
    });
  } else if (book.currentBorrower === userId) {
    book.isAvailable = true;
    book.borrowHistory[book.borrowHistory.length - 1].returnedAt = Date.now();
    book.currentBorrower = null;
  } else return;

  saveBooks();
  applyFilters();
});

themeToggleBtn.addEventListener("click", () => appBody.classList.toggle("light"));

// History Dropdown
navHistoryBtn.addEventListener("click", () => {
  if (historyDropdown) {
    historyDropdown.remove();
    historyDropdown = null;
    renderBooks();
    return;
  }

  historyDropdown = document.createElement("select");
  historyDropdown.className = "p-2 rounded-lg bg-[#efe6fb] text-[#4a2f82] mb-4 w-full border border-[#cdbef0]";
  historyDropdown.innerHTML =
    `<option value="">Select a book to view history</option>` +
    allBooks.map(b => `<option value="${b.id}">${b.title}</option>`).join("");

  navHistoryBtn.parentElement.appendChild(historyDropdown);

  historyDropdown.addEventListener("change", () => {
    const selected = allBooks.find(b => b.id === historyDropdown.value);
    if (selected) renderBooks([selected]);
    else renderBooks();
  });
});

// -------------------- Initialize --------------------
renderBooks();
