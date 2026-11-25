import { isOnline } from "./network"

async function apiFetch(url: string) {
  if (!(await isOnline())) {
    throw new Error("You're offline. Check your internet connection and try again.");
  }
  return fetch(url);
}

export async function searchBooks(query: string) {
  const response = await apiFetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20&fields=key,title,author_name,cover_i,first_publish_year,subject,ratings_average,number_of_pages_median,language`,
  );

  if (response.status === 429) {
    throw new Error("Too many searches. Please wait a bit and try again.");
  }
  if (response.status >= 500) {
    throw new Error(
      "Open Library is down right now. Try again in a few minutes.",
    );
  }
  if (!response.ok) {
    throw new Error("Something went wrong. Try again.");
  }

  const data = await response.json();
  return data.docs ?? [];
}

export async function getTrendingBooks() {
  const response = await apiFetch(
    "https://openlibrary.org/trending/weekly.json?limit=10",
  );
  if (!response.ok) {
    throw new Error("Could not load popular books.");
  }
  const data = await response.json();
  return data.works ?? [];
}

export async function getBookDescription(key: string) {
  const response = await apiFetch(`https://openlibrary.org${key}.json?limit=1`);
  if (!response.ok) {
    throw new Error("Could not load the description.");
  }
  const data = await response.json();

  // Open Library returns either a plain string or an object like { value: "..." }
  if (typeof data.description === "string") return data.description;
  if (data.description?.value) return data.description.value;
  return "";
}

export async function getNewBooks() {
  const response = await apiFetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(
      "first_publish_year:[2025 TO 2026]"
    )}&sort=new&limit=30&fields=key,title,author_name,cover_i,first_publish_year,subject,ratings_average,number_of_pages_median,language`
  );
  if (!response.ok) {
    throw new Error("Could not load new books.");
  }
  const data = await response.json();
  // keep only books with a cover, so the list looks good
  return (data.docs ?? []).filter((b: any) => b.cover_i).slice(0, 6);
}


