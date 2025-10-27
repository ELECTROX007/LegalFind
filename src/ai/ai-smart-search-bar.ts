'use server';

/**
 * @fileOverview This file defines a Genkit flow for a smart search bar that provides AI-powered auto-suggestions for finding lawyers.
 *
 * - `getSearchSuggestions`: A function that takes a search query and returns a list of auto-suggestions.
 * - `SearchSuggestionsInput`: The input type for the `getSearchSuggestions` function.
 * - `SearchSuggestionsOutput`: The output type for the `getSearchSuggestions` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SearchSuggestionsInputSchema = z.object({
  query: z.string().describe('The search query entered by the user.'),
});
export type SearchSuggestionsInput = z.infer<typeof SearchSuggestionsInputSchema>;

const SearchSuggestionsOutputSchema = z.array(
  z.string().describe('A suggested search term.')
);
export type SearchSuggestionsOutput = z.infer<typeof SearchSuggestionsOutputSchema>;

export async function getSearchSuggestions(input: SearchSuggestionsInput): Promise<SearchSuggestionsOutput> {
  return searchSuggestionsFlow(input);
}

const searchSuggestionsPrompt = ai.definePrompt({
  name: 'searchSuggestionsPrompt',
  input: {schema: SearchSuggestionsInputSchema},
  output: {schema: SearchSuggestionsOutputSchema},
  prompt: `You are an AI assistant designed to provide search suggestions for a legal directory.

  The user will enter a query, and you should return an array of suggested search terms related to courts, cities, or areas of practice.

  Here's the user's query: {{{query}}}

  Please provide 5 search suggestions as a JSON array of strings. Focus suggestions that relate to legal services, locations, or court types.
  Return an empty array if there are no relevant suggestions, or if the query is empty.`,
});

const searchSuggestionsFlow = ai.defineFlow(
  {
    name: 'searchSuggestionsFlow',
    inputSchema: SearchSuggestionsInputSchema,
    outputSchema: SearchSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await searchSuggestionsPrompt(input);
    return output!;
  }
);
