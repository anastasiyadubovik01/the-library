const searchInput = document.querySelector('#searchInput');
const searchButton = document.querySelector('#searchButton');
const divResults = document.querySelector('#results');
const resOfFound = document.querySelector('#resOfFound');
const divFavs = document.querySelector('#favsList');
const resultsTitle = document.querySelector('#resultsTitle');
const favsTitle = document.querySelector('#favsTitle');
const favsList = document.querySelector('#favsList');
const favsPanel = document.querySelector('.favsPanel');
const buttonTheme = document.querySelector('#themeToggle');
const savedTheme = localStorage.getItem('theme');

// Restore the last theme choice on reload.
if (savedTheme === 'dark') {
  document.body.classList.add('dark');
}

function drawFavs(favs) {
  favsList.innerHTML = '';

  // No favorites yet, so the whole panel stays hidden.
  if (favs.length === 0) {
    favsTitle.classList.add('hidden');
    favsPanel.classList.add('hidden');
    return;
  }

  favsTitle.classList.remove('hidden');
  favsPanel.classList.remove('hidden');

  favs.forEach((book) => {
    const item = document.createElement('div');
    item.className = 'book';

    const coverHTML = book.coverId
      ? `<img class="cover" src="https://covers.openlibrary.org/b/id/${book.coverId}.jpg">`
      : `<p class="noCover">No cover</p>`;

    item.innerHTML = `
    ${coverHTML}
    <h3>${book.title}</h3>
    <p>Автор: ${book.authors}</p>
    <p>Год: ${book.year}</p>
    `;

    const delButton = document.createElement('button');
    delButton.className = 'bookFavDelButton';
    delButton.textContent = 'Delete';

    delButton.addEventListener('click', () => {
      const stored = JSON.parse(localStorage.getItem('favs')) || [];
      const updated = stored.filter((x) => x.id !== book.id);
      localStorage.setItem('favs', JSON.stringify(updated));
      drawFavs(updated);
    });

    item.append(delButton);
    favsList.append(item);
  });
}

const startFavs = JSON.parse(localStorage.getItem('favs')) || [];
drawFavs(startFavs);

searchButton.addEventListener('click', async () => {
  const rawQuery = searchInput.value.trim();

  if (!rawQuery) {
    resOfFound.textContent = 'Enter your query';
    resultsTitle.classList.add('hidden');
    divResults.innerHTML = '';
    return;
  }

  resOfFound.textContent = 'Loading...';
  // Encode the query so spaces and symbols do not break the request.
  const query = encodeURIComponent(rawQuery);
  try {
    const response = await fetch(
      `https://openlibrary.org/search.json?q=${query}`
    );
    if (!response.ok) {
      throw new Error(response.status);
    }
    const data = await response.json();
    const docs = data.docs;
    if (docs.length === 0) {
      resOfFound.textContent = 'No results found';
      resultsTitle.classList.add('hidden');
    } else {
      resOfFound.textContent = `${docs.length} results found`;
      resultsTitle.classList.remove('hidden');
    }
    divResults.innerHTML = '';

    docs.forEach((book) => {
      const title = book.title ?? 'Untitled';
      const authors =
        Array.isArray(book.author_name) && book.author_name.length
          ? book.author_name.join(', ')
          : 'Unknown author';
      const year = book.first_publish_year ?? '—';
      const id = book.key;
      const coverId = book.cover_i;

      const item = document.createElement('div');
      item.classList.add('book');

      const favButton = document.createElement('button');
      favButton.classList.add('bookFavButton');
      favButton.textContent = 'Add to favorites';

      favButton.addEventListener('click', () => {
        const stored = JSON.parse(localStorage.getItem('favs')) || [];

        // Keep only the bits we actually use in the sidebar.
        stored.push({ coverId, id, title, authors, year });
        localStorage.setItem('favs', JSON.stringify(stored));
        drawFavs(stored);

        favButton.textContent = 'Added to favorites';
        favButton.style.background = '#9ca3af';
      });

      const coverHTML = coverId
        ? `<img class="cover" src="https://covers.openlibrary.org/b/id/${coverId}.jpg">`
        : '<p class="noCover">No cover</p>';

      item.innerHTML = `
      ${coverHTML}
      <h3 class="bookTitle">${title}</h3>
      <p class="bookP">Author: ${authors}</p>
      <p class="bookP">Year: ${year}</p>
      `;

      item.append(favButton);
      divResults.append(item);
    });
  } catch (error) {
    resOfFound.textContent = `Error`;
    resultsTitle.classList.add('hidden');
  }
});

buttonTheme.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  // Save the mode right away so the next visit opens the same way.
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

searchInput.addEventListener('keydown', (e) => {
  // Pressing Enter should behave just like clicking the search button.
  if (e.key === 'Enter') {
    searchButton.click();
  }
});
