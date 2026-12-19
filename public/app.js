document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("search-form");

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      await searchForShops();
    });
  }

  loadFavorites();
});

async function searchForShops() {
  const zip = document.getElementById("zip-input")?.value.trim() || "";
  const city = document.getElementById("city-input")?.value.trim() || "";
  const state = document.getElementById("state-input")?.value.trim() || "";
  const results = document.getElementById("results");

  if (!results) return;

  let url = "/api/shops?";

  if (zip) {
    url += `zip=${encodeURIComponent(zip)}`;
  } else if (city) {
    url += `city=${encodeURIComponent(city)}`;
    if (state) {
      url += `&state=${encodeURIComponent(state)}`;
    }
  } else {
    results.innerHTML = "<p>Please enter a ZIP code or city.</p>";
    return;
  }

  results.innerHTML = "<p>Searching...</p>";

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Search failed.");
    }

    displayShops(normalizeShops(data));
  } catch (error) {
    console.error(error);
    results.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
  }
}

function normalizeShops(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.shops)) return data.shops;
  if (Array.isArray(data.results)) return data.results;
  if (Array.isArray(data.data)) return data.data;
  return [];
}

function displayShops(shops) {
  const results = document.getElementById("results");
  if (!results) return;

  results.innerHTML = "";

  if (!shops.length) {
    results.innerHTML = "<p>No shops found.</p>";
    return;
  }

  shops.forEach((shop) => {
    const name =
      shop.name ||
      shop.shop_name ||
      shop.business_name ||
      "Auto Body Shop";

    const address =
      shop.address ||
      shop.full_address ||
      [shop.street, shop.city, shop.state, shop.zip]
        .filter(Boolean)
        .join(", ");

    const phone =
      shop.phone ||
      shop.phone_number ||
      "Phone not listed";

    const profileUrl =
      shop.profile_url ||
      shop.url ||
      shop.website ||
      "";

    const card = document.createElement("article");
    card.className = "shop-card";

    const heading = document.createElement("h3");
    heading.textContent = name;

    const addressText = document.createElement("p");
    addressText.textContent = address || "Address not listed";

    const phoneText = document.createElement("p");
    phoneText.textContent = phone;

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save Favorite";

    saveButton.addEventListener("click", async () => {
      await saveFavorite({
        shop_name: name,
        address: address || null,
        phone: phone || null,
        profile_url: profileUrl || null
      });
    });

    card.appendChild(heading);
    card.appendChild(addressText);
    card.appendChild(phoneText);

    if (profileUrl) {
      const link = document.createElement("a");
      link.href = profileUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View Shop";
      card.appendChild(link);
    }

    card.appendChild(saveButton);
    results.appendChild(card);
  });
}

async function saveFavorite(shop) {
  try {
    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(shop)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save favorite.");
    }

    alert(`${shop.shop_name} was saved.`);
    await loadFavorites();
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
}

async function loadFavorites() {
  const favorites = document.getElementById("favorites");
  if (!favorites) return;

  favorites.innerHTML = "<p>Loading favorites...</p>";

  try {
    const response = await fetch("/api/favorites");
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not load favorites.");
    }

    favorites.innerHTML = "";

    if (!data.length) {
      favorites.innerHTML = "<p>No favorites saved yet.</p>";
      return;
    }

    data.forEach((favorite) => {
      const item = document.createElement("div");
      item.className = "favorite-item";

      const name = document.createElement("strong");
      name.textContent = favorite.shop_name;

      const address = document.createElement("p");
      address.textContent = favorite.address || "";

      item.appendChild(name);
      item.appendChild(address);
      favorites.appendChild(item);
    });
  } catch (error) {
    console.error(error);
    favorites.innerHTML = `<p>${escapeHtml(error.message)}</p>`;
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
