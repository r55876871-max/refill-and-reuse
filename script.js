let shops = [];
let favourites = JSON.parse(localStorage.getItem("favourites")) || [];

const shopContainer = document.getElementById("shopContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const shopForm = document.getElementById("shopForm");

async function loadShops() {
    try {
        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error("Could not load shop data");
        }

        shops = await response.json();
        filterAndSortShops();
        updateStatistics();
        displayFavourites();
    } catch (error) {
        shopContainer.innerHTML = "<p>Unable to load shops. Please check your data.json file.</p>";
    }
}

function displayShops(shopList) {
    shopContainer.innerHTML = "";

    if (shopList.length === 0) {
        shopContainer.innerHTML = "<p>No shops found.</p>";
        return;
    }

    shopList.forEach(shop => {
        const card = document.createElement("div");
        card.className = "shop-card";

        card.innerHTML = `
            <div class="shop-card-content">
                <span class="shop-category">${shop.category}</span>
                <h3>${shop.name}</h3>
                <p><strong>Location:</strong> ${shop.location}</p>
                <p><strong>Products:</strong> ${shop.products.join(", ")}</p>
                <p><strong>Phone:</strong> ${shop.phone || "Not available"}</p>
                <p><strong>Opening Hours:</strong> ${shop.openingHours || "Not available"}</p>
                <p><strong>Rating:</strong> ${shop.rating !== null && shop.rating !== undefined ? shop.rating + " / 5" : "Not available"}</p>
                <p><strong>Refill option:</strong> ${shop.refill}</p>
                <p><strong>Plastic-free option:</strong> ${shop.plasticFree}</p>
                <button class="favourite-button" data-id="${shop.id}">
                    ${favourites.includes(shop.id) ? "♥ Saved" : "♡ Add to Favourites"}
                </button>
            </div>
        `;

        shopContainer.appendChild(card);
    });

    document.querySelectorAll(".favourite-button").forEach(button => {
        button.addEventListener("click", () => {
            toggleFavourite(Number(button.dataset.id));
        });
    });
}

function updateStatistics() {
    document.getElementById("totalShops").textContent = shops.length;

    document.getElementById("refillShops").textContent =
        shops.filter(shop => shop.refill === "yes").length;

    document.getElementById("plasticFreeShops").textContent =
        shops.filter(shop => shop.plasticFree === "yes").length;
}

function filterAndSortShops() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedSort = sortFilter.value;

    let filteredShops = shops.filter(shop => {
        const matchesSearch =
            shop.name.toLowerCase().includes(searchTerm) ||
            shop.location.toLowerCase().includes(searchTerm) ||
            shop.products.join(" ").toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" || shop.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (selectedSort === "name") {
        filteredShops.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    } else if (selectedSort === "rating") {
        filteredShops.sort((a, b) =>
            (b.rating ?? -1) - (a.rating ?? -1)
        );
    }

    displayShops(filteredShops);
}

function toggleFavourite(id) {
    if (favourites.includes(id)) {
        favourites = favourites.filter(item => item !== id);
    } else {
        favourites.push(id);
    }

    localStorage.setItem("favourites", JSON.stringify(favourites));

    filterAndSortShops();
    displayFavourites();
}

function displayFavourites() {
    const favouriteContainer = document.getElementById("favouriteContainer");
    const emptyFavourites = document.getElementById("emptyFavourites");

    const favouriteShops = shops.filter(shop => favourites.includes(shop.id));

    favouriteContainer.innerHTML = "";

    emptyFavourites.style.display = favouriteShops.length ? "none" : "block";

    favouriteShops.forEach(shop => {
        const card = document.createElement("div");
        card.className = "shop-card";

        card.innerHTML = `
            <h3>${shop.name}</h3>
            <p>${shop.location}</p>
            <button class="remove-favourite" data-id="${shop.id}">Remove</button>
        `;

        favouriteContainer.appendChild(card);
    });

    document.querySelectorAll(".remove-favourite").forEach(button => {
        button.addEventListener("click", () => {
            toggleFavourite(Number(button.dataset.id));
        });
    });
}

searchInput.addEventListener("input", filterAndSortShops);
categoryFilter.addEventListener("change", filterAndSortShops);
sortFilter.addEventListener("change", filterAndSortShops);

shopForm.addEventListener("submit", event => {
    event.preventDefault();

    const newShop = {
        id: Date.now(),
        name: document.getElementById("shopName").value.trim(),
        location: document.getElementById("shopLocation").value.trim(),
        category: document.getElementById("shopCategory").value,
        products: ["Community submitted shop"],
        phone: null,
        openingHours: null,
        rating: null,
        reviewCount: 0,
        refill: document.getElementById("shopRefill").value,
        plasticFree: document.getElementById("shopPlastic").value,
        source: "Community submission"
    };

    if (!newShop.name || !newShop.location) {
        document.getElementById("formMessage").textContent = "Please fill in all required fields.";
        return;
    }

    shops.push(newShop);

    document.getElementById("formMessage").textContent = "Shop added successfully!";

    shopForm.reset();

    filterAndSortShops();
    updateStatistics();
});

loadShops();