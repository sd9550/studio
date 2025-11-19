"use client";

import type { Character } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Swords, Rabbit, BrainCircuit, Smile, Backpack, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { useAuth } from "@/firebase";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

type CharacterSheetProps = {
  character: Character;
};

const statIcons = {
  strength: <Swords className="h-5 w-5 text-accent" />,
  dexterity: <Rabbit className="h-5 w-5 text-accent" />,
  intelligence: <BrainCircuit className="h-5 w-5 text-accent" />,
  charisma: <Smile className="h-5 w-5 text-accent" />,
};

export function CharacterSheet({ character }: CharacterSheetProps) {
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
      toast({ title: 'Signed out', description: 'See you on your next adventure!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Sign out failed' });
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Card className="flex-grow bg-transparent border-0 shadow-none">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-primary">{character.name}</CardTitle>
          <CardDescription>{character.characterClass}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-headline text-lg mb-2">Stats</h3>
            <div className="space-y-3">
              {Object.entries(character.stats).map(([stat, value]) => (
                <div key={stat} className="flex justify-between items-center text-lg">
                  <div className="flex items-center gap-2">
                    {statIcons[stat as keyof typeof statIcons]}
                    <span className="capitalize font-body">{stat}</span>
                  </div>
                  <span className="font-bold text-accent">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-headline text-lg mb-2 flex items-center gap-2">
              <Backpack className="h-5 w-5 text-accent" />
              Inventory
            </h3>
            {character.inventory.length > 0 ? (
              <ul className="space-y-2 list-disc list-inside">
                {character.inventory.map((item) => (
                  <li key={item.id} className="font-body">{item.name}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground font-body">Your backpack is empty.</p>
            )}
          </div>
        </CardContent>
      </Card>
      <div className="mt-auto p-4">
        <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
