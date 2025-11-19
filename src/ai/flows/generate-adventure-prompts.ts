'use server';
/**
 * @fileOverview Adventure prompt generation flow.
 *
 * - generateAdventurePrompt - A function that generates personalized adventure prompts.
 * - GenerateAdventurePromptInput - The input type for the generateAdventurePrompt function.
 * - GenerateAdventurePromptOutput - The return type for the generateAdventurePrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAdventurePromptInputSchema = z.object({
  characterName: z.string().describe('The name of the player character.'),
  characterClass: z.string().describe('The class of the player character (e.g., warrior, mage, rogue).'),
  characterStats: z.object({
    strength: z.number().describe('The strength stat of the character.'),
    dexterity: z.number().describe('The dexterity stat of the character.'),
    intelligence: z.number().describe('The intelligence stat of the character.'),
    charisma: z.number().describe('The charisma stat of the character.'),
  }).describe('The stats of the player character.'),
  previousChoices: z.array(z.string()).describe('An array of the player character\'s previous choices in the game.'),
  currentLocation: z.string().describe('The current location of the player character in the game.'),
});
export type GenerateAdventurePromptInput = z.infer<typeof GenerateAdventurePromptInputSchema>;

const GenerateAdventurePromptOutputSchema = z.object({
  adventurePrompt: z.string().describe('A personalized adventure prompt for the player character.'),
});
export type GenerateAdventurePromptOutput = z.infer<typeof GenerateAdventurePromptOutputSchema>;

export async function generateAdventurePrompt(input: GenerateAdventurePromptInput): Promise<GenerateAdventurePromptOutput> {
  return generateAdventurePromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAdventurePromptPrompt',
  input: {schema: GenerateAdventurePromptInputSchema},
  output: {schema: GenerateAdventurePromptOutputSchema},
  prompt: `You are a fantasy adventure game master. You are generating an adventure prompt for a user. The user\'s character is currently at the following location: {{{currentLocation}}}.

  The character\'s name is {{characterName}}, and their class is {{characterClass}}. Their stats are as follows:
  - Strength: {{characterStats.strength}}
  - Dexterity: {{characterStats.dexterity}}
  - Intelligence: {{characterStats.intelligence}}
  - Charisma: {{characterStats.charisma}}

  The character\'s previous choices were as follows:
  {{#each previousChoices}}
  - {{{this}}}
  {{/each}}

  Generate a personalized adventure prompt that takes into account the character\'s name, class, stats, previous choices, and current location. The prompt should be no more than 2 sentences long.
  `,
});

const generateAdventurePromptFlow = ai.defineFlow(
  {
    name: 'generateAdventurePromptFlow',
    inputSchema: GenerateAdventurePromptInputSchema,
    outputSchema: GenerateAdventurePromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
