const accessKey = "wYLubVFL2iATBiE9RYgKpRQBSaOBy-WD6y6yQoC_BOY";
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const searchFetchBtn = document.getElementById("searchFetchBtn");
const searchXhrBtn = document.getElementById("searchXhrBtn");
const resultsDiv = document.getElementById("results");

function displayImages(images) {
  resultsDiv.innerHTML = "";
  if (!images || images.length === 0) {
    resultsDiv.innerHTML = "<p style='grid-column:1/-1; text-align:center; color:#555;'>No images found.</p>";
    return;
  }
  images.forEach(function(img) {
    var card = document.createElement('div');
    card.className = 'card';
    var imageEl = document.createElement('img');
    imageEl.src = img.urls.small;
    imageEl.alt = img.alt_description || 'Unsplash image';
    var meta = document.createElement('div');
    meta.className = 'meta';
    var author = document.createElement('span');
    author.textContent = (img.user && img.user.name) ? img.user.name : 'Unknown';
    var link = document.createElement('a');
    link.href = img.links.html;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'View';
    meta.appendChild(author);
    meta.appendChild(link);
    card.appendChild(imageEl);
    card.appendChild(meta);
    resultsDiv.appendChild(card);
  });
}

function searchWithXHR(query) {
  resultsDiv.innerHTML = '<p style="grid-column:1/-1; text-align:center;">Loading (XHR)...</p>';
  var xhr = new XMLHttpRequest();
  var url = 'https://api.unsplash.com/search/photos?query=' + encodeURIComponent(query) + '&per_page=30';
  xhr.open('GET', url, true);
  xhr.setRequestHeader('Authorization', 'Client-ID ' + accessKey);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status < 300) {
      try {
        var data = JSON.parse(xhr.responseText);
        displayImages(data.results);
      } catch (e) {
        resultsDiv.innerHTML = '<p style="grid-column:1/-1; color:red;">Parsing error (XHR).</p>';
      }
    } else {
      resultsDiv.innerHTML = '<p style="grid-column:1/-1; color:red;">Error (XHR): ' + xhr.status + '</p>';
    }
  };
  xhr.onerror = function() {
    resultsDiv.innerHTML = '<p style="grid-column:1/-1; color:red;">Network error (XHR).</p>';
  };
  xhr.send();
}

function searchWithFetch(query) {
  resultsDiv.innerHTML = '<p style="grid-column:1/-1; text-align:center;">Loading (Fetch + Promises)...</p>';
  fetch('https://api.unsplash.com/search/photos?query=' + encodeURIComponent(query) + '&per_page=30', {
    headers: { Authorization: 'Client-ID ' + accessKey }
  })
  .then(function(response) {
    if (!response.ok) throw new Error('Network response was not ok: ' + response.status);
    return response.json();
  })
  .then(function(data) { displayImages(data.results); })
  .catch(function(err) {
    resultsDiv.innerHTML = '<p style="grid-column:1/-1; color:red;">Fetch error: ' + err.message + '</p>';
  });
}

async function searchWithAsync(query) {
  resultsDiv.innerHTML = '<p style="grid-column:1/-1; text-align:center;">Loading (Async/Await)...</p>';
  try {
    var response = await fetch('https://api.unsplash.com/search/photos?query=' + encodeURIComponent(query) + '&per_page=30', {
      headers: { Authorization: 'Client-ID ' + accessKey }
    });
    if (!response.ok) throw new Error('Network response was not ok: ' + response.status);
    var data = await response.json();
    displayImages(data.results);
  } catch (err) {
    resultsDiv.innerHTML = '<p style="grid-column:1/-1; color:red;">Async error: ' + err.message + '</p>';
  }
}

function doSearchWith(method) {
  var q = searchInput.value.trim();
  if (!q) { alert('Please enter a search term.'); return; }
  if (method === 'xhr') searchWithXHR(q);
  else if (method === 'fetch') searchWithFetch(q);
  else searchWithAsync(q);
}

searchBtn.addEventListener('click', function(){ doSearchWith('async'); });
searchFetchBtn.addEventListener('click', function(){ doSearchWith('fetch'); });
searchXhrBtn.addEventListener('click', function(){ doSearchWith('xhr'); });
searchInput.addEventListener('keydown', function(e){ if (e.key === 'Enter') doSearchWith('async'); });
