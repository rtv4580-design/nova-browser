
const $ = (id) => document.getElementById(id);

// CLOCK

function updateClock() {
  const now = new Date();

  $("clock").textContent =
    now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

  $("date").textContent =
    now.toLocaleDateString([], {
      month: "short",
      day: "numeric"
    });
}

updateClock();
setInterval(updateClock, 1000);


// SEARCH

$("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const query = $("searchInput").value.trim();
  if (!query) return;

  let destination;

  try {
    const url = new URL(
      query.includes("://") ? query : "https://" + query
    );

    if (!["https:", "http:"].includes(url.protocol) ||
        !url.hostname.includes(".")) {
      throw new Error("Invalid URL");
    }

    destination = url.href;

  } catch {
    destination =
      "https://duckduckgo.com/?q=" +
      encodeURIComponent(query);
  }

  window.open(destination, "_blank", "noopener");
});


// BOOKMARKS

function getBookmarks() {
  try {
    return JSON.parse(
      localStorage.getItem("novaBookmarks")
    ) || [];
  } catch {
    return [];
  }
}

function renderBookmarks() {
  const list = $("bookmarkList");
  list.replaceChildren();

  const bookmarks = getBookmarks();

  if (!bookmarks.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "No bookmarks saved yet.";
    list.appendChild(empty);
    return;
  }

  bookmarks.forEach((bookmark, index) => {
    const item = document.createElement("div");
    item.className = "bookmark";

    const link = document.createElement("a");
    link.href = bookmark.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = bookmark.name;

    const remove = document.createElement("button");
    remove.textContent = "REMOVE";
    remove.setAttribute("aria-label", "Remove " + bookmark.name);

    remove.addEventListener("click", () => {
      const updated = getBookmarks();
      updated.splice(index, 1);
      localStorage.setItem(
        "novaBookmarks",
        JSON.stringify(updated)
      );
      renderBookmarks();
    });

    item.append(link, remove);
    list.appendChild(item);
  });
}

$("addBookmark").addEventListener("click", () => {
  const name = prompt("Website name:");
  if (!name?.trim()) return;

  const raw = prompt("Website URL:");
  if (!raw?.trim()) return;

  try {
    const url = new URL(
      raw.includes("://") ? raw : "https://" + raw
    );

    if (!["https:", "http:"].includes(url.protocol) ||
        !url.hostname.includes(".")) {
      throw new Error("Invalid URL");
    }

    const bookmarks = getBookmarks();

    if (bookmarks.length >= 30) {
      alert("Bookmark limit reached.");
      return;
    }

    bookmarks.push({
      name: name.trim().slice(0, 60),
      url: url.href
    });

    localStorage.setItem(
      "novaBookmarks",
      JSON.stringify(bookmarks)
    );

    renderBookmarks();

  } catch {
    alert("Please enter a valid website URL.");
  }
});

renderBookmarks();


// PERSONAL NOTES

$("notes").value =
  localStorage.getItem("novaNotes") || "";

$("notes").addEventListener("input", () => {
  localStorage.setItem(
    "novaNotes",
    $("notes").value
  );

  $("noteStatus").textContent = "Saved locally.";
});
