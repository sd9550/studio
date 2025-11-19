export interface Item {
  id: string;
  name: string;
  description: string;
}

export interface Character {
  id: string;
  uid: string;
  name: string;
  characterClass: 'Warrior' | 'Mage' | 'Rogue';
  stats: {
    strength: number;
    dexterity: number;
    intelligence: number;
    charisma: number;
  };
  inventory: Item[];
  currentLocation: string;
  storyLog: string[];
}
