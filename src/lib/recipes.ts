import { findImage, type ImagePlaceholder } from './placeholder-images';

export interface Recipe {
  id: string;
  title: string;
  title_hindi: string;
  image_id: string;
  ingredients: string[];
  steps: string[];
  is_veg: boolean;
  image?: ImagePlaceholder;
}

const recipesData: Omit<Recipe, 'image'>[] = [
  {
    id: 'paneer-butter-masala',
    title: 'Paneer Butter Masala',
    title_hindi: 'पनीर बटर मसाला',
    image_id: 'paneer-butter-masala',
    is_veg: true,
    ingredients: [
      '250g Paneer',
      '2 Onions',
      '3 Tomatoes',
      '1/4 cup Cashews',
      '2 tbsp Butter',
      '1 tsp Ginger-Garlic Paste',
      '1 tsp Red Chilli Powder',
      '1/2 tsp Turmeric Powder',
      '1 tsp Garam Masala',
      '2 tbsp Fresh Cream',
      'Salt to taste',
    ],
    steps: [
      'Cube the paneer and lightly fry until golden. Set aside.',
      'Blend onions, tomatoes, and cashews into a smooth paste.',
      'Heat butter in a pan, add ginger-garlic paste and sauté.',
      'Add the blended paste and cook until oil separates.',
      'Add all spice powders and salt. Cook for 2 minutes.',
      'Add fried paneer and 1 cup of water. Simmer for 5-7 minutes.',
      'Stir in fresh cream and garam masala. Serve hot.',
    ],
  },
  {
    id: 'aloo-gobi',
    title: 'Aloo Gobi',
    title_hindi: 'आलू गोभी',
    image_id: 'aloo-gobi',
    is_veg: true,
    ingredients: [
      '2 large Potatoes (Aloo)',
      '1 medium Cauliflower (Gobi)',
      '1 Onion, chopped',
      '1 Tomato, chopped',
      '1 tsp Ginger, grated',
      '1 tsp Cumin seeds',
      '1/2 tsp Turmeric powder',
      '1 tsp Coriander powder',
      '1/2 tsp Red chilli powder',
      '3 tbsp Oil',
      'Salt to taste',
    ],
    steps: [
      'Cut potatoes and cauliflower into bite-sized florets/pieces.',
      'Heat oil in a pan, add cumin seeds. When they splutter, add onions and ginger.',
      'Sauté onions until translucent.',
      'Add potatoes and cauliflower, turmeric powder, and salt. Mix well.',
      'Cover and cook on low heat for 10-15 minutes, stirring occasionally, until vegetables are tender.',
      'Add tomatoes, coriander powder, and red chilli powder. Mix and cook for another 5 minutes.',
      'Garnish with fresh coriander and serve.',
    ],
  },
  {
    id: 'masala-chai',
    title: 'Masala Chai',
    title_hindi: 'मसाला चाय',
    image_id: 'masala-chai',
    is_veg: true,
    ingredients: [
      '1 cup Water',
      '1 cup Milk',
      '2 tsp Black Tea Leaves',
      '2-3 Green Cardamom pods, crushed',
      '1 small piece of Ginger, grated',
      '1 Cinnamon stick',
      '2 Cloves',
      'Sugar to taste',
    ],
    steps: [
      'In a saucepan, bring water to a boil with ginger, cardamom, cinnamon, and cloves.',
      'Let the spices infuse for 2-3 minutes.',
      'Add the tea leaves and let it boil for another minute.',
      'Pour in the milk and bring the mixture to a boil.',
      'Reduce the heat and let it simmer for 2-3 minutes to let the flavors meld.',
      'Add sugar and stir until dissolved.',
      'Strain the chai into cups and serve immediately.',
    ],
  },
  {
    id: 'dal-makhani',
    title: 'Dal Makhani',
    title_hindi: 'दाल मखनी',
    image_id: 'dal-makhani',
    is_veg: true,
    ingredients: [
      '1 cup Whole Black Lentils (Urad Dal)',
      '1/4 cup Red Kidney Beans (Rajma)',
      '2 tbsp Butter',
      '1 large Onion, finely chopped',
      '1 tbsp Ginger-Garlic paste',
      '1 cup Tomato Puree',
      '1 tsp Red Chilli Powder',
      '1/2 cup Cream',
      'Salt to taste',
    ],
    steps: [
      'Soak lentils and kidney beans overnight. Pressure cook until very tender.',
      'Mash the cooked dal lightly.',
      'Heat butter in a heavy-bottomed pan. Sauté onions until golden brown.',
      'Add ginger-garlic paste and cook for a minute.',
      'Pour in tomato puree, add chilli powder and salt. Cook until the masala releases oil.',
      'Add the cooked dal mixture. Simmer for at least 30 minutes on low heat.',
      'Stir in cream and let it cook for another 5 minutes.',
      'Serve hot, garnished with a swirl of cream.',
    ],
  },
  {
    id: 'chole-bhature',
    title: 'Chole Bhature',
    title_hindi: 'छोले भटूरे',
    image_id: 'chole-bhature',
    is_veg: true,
    ingredients: [
      '1 cup Chickpeas (Chole), soaked overnight',
      '2 Onions, pureed',
      '2 Tomatoes, pureed',
      '1 tsp Chole Masala',
      '1 Bay Leaf',
      'For Bhature: 2 cups All-Purpose Flour (Maida), 1/2 cup Yogurt, Oil for frying',
    ],
    steps: [
      'Pressure cook soaked chickpeas with a tea bag (for color) and salt until soft.',
      'Heat oil, add bay leaf and onion puree. Cook until golden.',
      'Add tomato puree and cook until oil separates.',
      'Add chole masala, turmeric, and chilli powder.',
      'Add cooked chickpeas with their water. Simmer for 15-20 minutes.',
      'For bhature, knead flour with yogurt and water into a soft dough. Let it rest for 2 hours.',
      'Roll out small portions of the dough and deep fry in hot oil until they puff up.',
      'Serve hot chole with fluffy bhature.',
    ],
  },
];

export const recipes: Recipe[] = recipesData.map((recipe) => ({
  ...recipe,
  image: findImage(recipe.image_id),
}));

export const getRecipeById = (id: string): Recipe | undefined => {
  return recipes.find((recipe) => recipe.id === id);
};
