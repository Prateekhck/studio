'use server';
/**
 * @fileOverview A recipe variation AI agent.
 *
 * - generateRecipeVariation - A function that handles the recipe variation process.
 * - RecipeVariationInput - The input type for the generateRecipeVariation function.
 * - RecipeVariationOutput - The return type for the generateRecipeVariation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecipeVariationInputSchema = z.object({
  recipeTitle: z.string().describe('The title of the original recipe.'),
  recipeIngredients: z.array(z.string()).describe('The ingredients of the original recipe.'),
  recipeSteps: z.array(z.string()).describe('The steps of the original recipe.'),
  variationRequest: z.string().describe('The user\'s request for the recipe variation (e.g., "make it vegan", "add a spicy twist").'),
});
export type RecipeVariationInput = z.infer<typeof RecipeVariationInputSchema>;

const RecipeVariationOutputSchema = z.object({
  title: z.string().describe('The new title for the varied recipe.'),
  ingredients: z.array(z.string()).describe('The new list of ingredients for the variation.'),
  steps: z.array(z.string()).describe('The new list of steps for the variation.'),
  description: z.string().describe('A short description of the new recipe variation.'),
});
export type RecipeVariationOutput = z.infer<typeof RecipeVariationOutputSchema>;

export async function generateRecipeVariation(input: RecipeVariationInput): Promise<RecipeVariationOutput> {
  return recipeVariationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recipeVariationPrompt',
  input: {schema: RecipeVariationInputSchema},
  output: {schema: RecipeVariationOutputSchema},
  prompt: `You are an expert chef who creates variations of existing recipes based on user requests.

Analyze the following recipe:
Original Title: {{{recipeTitle}}}
Original Ingredients:
{{#each recipeIngredients}}
- {{{this}}}
{{/each}}
Original Steps:
{{#each recipeSteps}}
- {{{this}}}
{{/each}}

Now, modify the recipe based on this user request: "{{{variationRequest}}}"

Generate a new recipe with a new title, a complete list of ingredients, and a complete list of steps. Also provide a brief description of the changes.
Do not omit any steps or ingredients from the new recipe.
Ensure the output is in the correct JSON format.`,
});

const recipeVariationFlow = ai.defineFlow(
  {
    name: 'recipeVariationFlow',
    inputSchema: RecipeVariationInputSchema,
    outputSchema: RecipeVariationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
