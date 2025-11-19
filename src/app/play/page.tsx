"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useUser, useFirestore } from "@/firebase";
import type { Character } from "@/lib/types";
import { Loader } from "@/components/ui/loader";
import { CharacterSheet } from "@/components/game/character-sheet";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { PanelLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateAdventurePrompt } from "@/ai/flows/generate-adventure-prompts";

export default function PlayPage() {
  const { user, isUserLoading: authLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [character, setCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [story, setStory] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchCharacter = useCallback(async () => {
    if (!user) return;
    try {
      const charRef = doc(firestore, "users", user.uid, "characters", user.uid);
      const charSnap = await getDoc(charRef);
      if (charSnap.exists()) {
        const charData = {id: charSnap.id, ...charSnap.data()} as Character;
        setCharacter(charData);
        setStory(charData.storyLog[charData.storyLog.length - 1] || "Your journey begins.");
      } else {
        toast({ title: "No character found", description: "Redirecting to character creation..." });
        router.push("/character-creation");
      }
    } catch (error) {
      console.error("Failed to fetch character", error);
      toast({ variant: "destructive", title: "Error", description: "Could not load your character." });
    } finally {
      setLoading(false);
    }
  }, [user, router, toast, firestore]);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        fetchCharacter();
      } else {
        router.push("/login");
      }
    }
  }, [user, authLoading, router, fetchCharacter]);

  const handleChoice = async (choice: string) => {
    if (!character || !user) return;

    setIsGenerating(true);
    const newStoryLog = [...character.storyLog, choice];
    
    // Optimistically update UI
    setStory(choice);
    const updatedCharacter = { ...character, storyLog: newStoryLog };
    setCharacter(updatedCharacter);

    try {
      // Call AI to generate next prompt
      const result = await generateAdventurePrompt({
        characterName: character.name,
        characterClass: character.characterClass,
        characterStats: character.stats,
        previousChoices: character.storyLog.slice(-5), // last 5 choices
        currentLocation: character.currentLocation,
      });

      const newPrompt = result.adventurePrompt;
      const finalStoryLog = [...newStoryLog, newPrompt];
      
      // Update Firestore
      const charRef = doc(firestore, "users", user.uid, "characters", user.uid);
      await updateDoc(charRef, { storyLog: finalStoryLog });

      // Update UI with AI response
      setStory(newPrompt);
      setCharacter(prev => prev ? { ...prev, storyLog: finalStoryLog } : null);

    } catch (error) {
      console.error("Error generating adventure prompt:", error);
      toast({ variant: "destructive", title: "The story is stuck!", description: "Could not generate the next part of your adventure." });
      // Revert optimistic update
      setStory(character.storyLog[character.storyLog.length - 1]);
      setCharacter(character);
    } finally {
      setIsGenerating(false);
    }
  };
  
  const choices = ["Explore the area", "Check your inventory", "Rest for a while"];

  if (loading || authLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader /></div>;
  }

  if (!character) {
    return <div className="flex h-screen items-center justify-center">Character not found.</div>;
  }

  return (
    <div className="md:grid md:grid-cols-3 lg:grid-cols-4 min-h-screen">
      <div className="hidden md:block md:col-span-1 lg:col-span-1 border-r border-border p-4">
        <CharacterSheet character={character} />
      </div>

      <main className="col-span-2 lg:col-span-3 p-6 flex flex-col justify-center items-center">
        <div className="w-full max-w-3xl mx-auto flex flex-col h-full">
           <div className="md:hidden flex justify-between items-center mb-4">
            <h1 className="text-2xl font-headline text-primary">{character.name}</h1>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <PanelLeft className="h-5 w-5" />
                  <span className="sr-only">Open character sheet</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <CharacterSheet character={character} />
              </SheetContent>
            </Sheet>
          </div>

          <div className="flex-grow flex items-center">
            <div className="text-center space-y-8 w-full">
              <div className="text-2xl lg:text-3xl font-body leading-relaxed text-foreground/90 p-4 min-h-[150px] animate-in fade-in duration-1000">
                {isGenerating ? <Loader/> : story}
              </div>
            </div>
          </div>
          
          <div className="flex-shrink-0 pt-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {choices.map((choice) => (
                <Button
                  key={choice}
                  variant="outline"
                  size="lg"
                  className="h-auto py-4 font-headline text-base"
                  onClick={() => handleChoice(choice)}
                  disabled={isGenerating}
                >
                  {choice}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
