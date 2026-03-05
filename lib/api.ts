import { indoCulinary } from './localData';

export async function searchCulinary(query: string) {
  const q = query.toLowerCase();
  
  // 1. Ambil data lokal dulu
  const localResults = indoCulinary.filter(item => 
    item.name.toLowerCase().includes(q)
  );

  const mealURL = `https://www.themealdb.com/api/json/v1/1/search.php?s=${q}`;
  const drinkURL = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${q}`;

  try {
    const [mealRes, drinkRes] = await Promise.all([
      fetch(mealURL),
      fetch(drinkURL)
    ]);

    const mealData = await mealRes.json();
    const drinkData = await drinkRes.json();

    const meals = (mealData.meals || []).map((item: any) => ({
      id: item.idMeal,
      name: item.strMeal,
      category: item.strCategory,
      origin: item.strArea || "Global",
      image: item.strMealThumb,
      instructions: item.strInstructions,
      type: "Food", // Changed from "Makanan"
    }));

    const drinks = (drinkData.drinks || []).map((item: any) => ({
      id: item.idDrink,
      name: item.strDrink,
      category: item.strCategory,
      origin: "International",
      image: item.strDrinkThumb,
      instructions: item.strInstructions,
      type: "Drink", // Changed from "Minuman"
    }));

    // GABUNGKAN: Lokal ditaruh paling depan
    return [...localResults, ...meals, ...drinks];
  } catch (error) {
    console.error("Gagal ambil data API, menampilkan data lokal saja:", error);
    return localResults;
  }
}