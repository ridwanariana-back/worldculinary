// src/app/detail/[type]/[id]/page.tsx
import { indoCulinary } from '@/lib/localData';
import Link from 'next/link';

async function getDetail(type: string, id: string) {
  // 1. Check local data first
  if (id.startsWith('local-')) {
    return indoCulinary.find(item => item.id === id);
  }

  // 2. If not local, fetch from external APIs
  const url = type.toLowerCase() === 'food' || type === 'makanan'
    ? `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
    : `https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${id}`;
  
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    const data = await res.json();
    return type.toLowerCase() === 'food' || type === 'makanan' ? data.meals?.[0] : data.drinks?.[0];
  } catch (error) {
    console.error("Detail fetch error:", error);
    return null;
  }
}

export default async function DetailPage({ params }: { params: Promise<{ type: string, id: string }> }) {
  const { type, id } = await params;
  const item = await getDetail(type, id);

  if (!item) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Recipe not found!</h1>
        <Link href="/" className="text-orange-500 underline mt-4 inline-block">Back to Home</Link>
      </div>
    );
  }

  // Normalize field names for both local and external data
  const name = item.name || item.strMeal || item.strDrink;
  const image = item.image || item.strMealThumb || item.strDrinkThumb;
  const category = item.category || item.strCategory;
  const origin = item.origin || item.strArea || "International";
  const instructions = item.instructions || item.strInstructions;

  // Extract ingredients based on data source
  const ingredients = [];
  if (id.startsWith('local-')) {
    if (item.ingredients) {
      ingredients.push(...item.ingredients);
    }
  } else {
    for (let i = 1; i <= 20; i++) {
      const ing = item[`strIngredient${i}`];
      const meas = item[`strMeasure${i}`];
      if (ing && ing.trim() !== "") {
        ingredients.push(`${meas} ${ing}`);
      }
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-12 min-h-screen bg-white">
      {/* Back Button */}
      <Link href="/" className="text-orange-600 hover:bg-orange-50 px-4 py-2 rounded-lg transition mb-8 inline-block font-medium border border-orange-200">
        ← Back to Search
      </Link>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Hero Image */}
        <div className="relative h-[300px] md:h-[500px] w-full">
          <img 
            src={image} 
            alt={name} 
            className="rounded-[2rem] object-cover w-full h-full shadow-2xl border-8 border-gray-50" 
          />
        </div>

        {/* Short Information */}
        <div className="flex flex-col justify-center">
          <div className="flex gap-2 mb-4">
            <span className="bg-orange-100 text-orange-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              {type === 'makanan' ? 'Food' : 'Drink'}
            </span>
            <span className="bg-gray-100 text-gray-600 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              {origin}
            </span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-black mb-4 text-gray-900 leading-tight">{name}</h1>
          <p className="text-gray-500 text-xl italic uppercase tracking-tighter">Category: {category}</p>

          {ingredients.length > 0 && (
            <div className="mt-8 p-6 bg-orange-50 rounded-2xl border border-orange-100">
              <h3 className="text-xl font-bold mb-4 text-orange-900 underline decoration-orange-300">Ingredients:</h3>
              <ul className="grid grid-cols-1 gap-2 text-orange-800">
                {ingredients.map((ing, index) => (
                  <li key={index} className="flex items-center gap-2">✨ {ing}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Cooking Instructions */}
      <div className="mt-16 border-t pt-10">
        <h3 className="text-3xl font-black mb-6 text-gray-800 uppercase tracking-tight">Instructions:</h3>
        <div className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 shadow-inner">
          <p className="text-gray-700 leading-loose whitespace-pre-line text-lg">
            {instructions}
          </p>
        </div>
      </div>
    </div>
  );
}