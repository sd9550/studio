"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { doc, setDoc } from "firebase/firestore";
import { useFirestore, useUser } from "@/firebase";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Loader } from "@/components/ui/loader";
import type { Character } from "@/lib/types";
import { errorEmitter, FirestorePermissionError } from "@/firebase";

const characterClasses = ["Warrior", "Mage", "Rogue"] as const;

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(50),
  characterClass: z.enum(characterClasses),
  strength: z.number().min(1).max(10),
  dexterity: z.number().min(1).max(10),
  intelligence: z.number().min(1).max(10),
  charisma: z.number().min(1).max(10),
});

const TOTAL_POINTS = 20;

export default function CharacterCreationPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      characterClass: "Warrior",
      strength: 5,
      dexterity: 5,
      intelligence: 5,
      charisma: 5,
    },
  });

  const watchStats = form.watch(["strength", "dexterity", "intelligence", "charisma"]);
  const totalPointsUsed = watchStats.reduce((sum, val) => sum + val, 0);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: "destructive", title: "You must be logged in." });
      return;
    }

    if (totalPointsUsed > TOTAL_POINTS) {
      form.setError("strength", { message: `Total points cannot exceed ${TOTAL_POINTS}` });
      return;
    }

    setIsLoading(true);

    const newCharacter: Omit<Character, 'id'> = {
      uid: user.uid,
      name: values.name,
      characterClass: values.characterClass,
      stats: {
        strength: values.strength,
        dexterity: values.dexterity,
        intelligence: values.intelligence,
        charisma: values.charisma,
      },
      inventory: [],
      currentLocation: "a quiet village",
      storyLog: ["Your adventure begins."],
    };
    
    const characterRef = doc(firestore, "users", user.uid, "characters", user.uid);

    setDoc(characterRef, newCharacter, { merge: true })
      .then(() => {
        toast({ title: "Character created!", description: "Your adventure is about to begin." });
        router.push("/play");
      })
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: characterRef.path,
          operation: 'create',
          requestResourceData: newCharacter,
        });
        errorEmitter.emit('permission-error', permissionError);
        setIsLoading(false);
      });
  }

  return (
    <div className="container mx-auto flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create Your Hero</CardTitle>
          <CardDescription>
            Forge your character to step into the world of adventure.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Character Name</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Arion the Brave" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="characterClass"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Choose your Class</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        {characterClasses.map((charClass) => (
                          <FormItem key={charClass} className="flex items-center space-x-3 space-y-0">
                            <FormControl>
                              <RadioGroupItem value={charClass} />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {charClass}
                            </FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <FormLabel>Distribute Your Stat Points</FormLabel>
                    <div className={`text-sm font-medium ${totalPointsUsed > TOTAL_POINTS ? 'text-destructive' : 'text-muted-foreground'}`}>
                        {totalPointsUsed} / {TOTAL_POINTS}
                    </div>
                </div>
                
                {(['strength', 'dexterity', 'intelligence', 'charisma'] as const).map(stat => (
                    <FormField
                        key={stat}
                        control={form.control}
                        name={stat}
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel className="capitalize">{stat}</FormLabel>
                            <div className="flex items-center gap-4">
                                <FormControl>
                                    <Slider
                                        min={1}
                                        max={10}
                                        step={1}
                                        value={[field.value]}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                    />
                                </FormControl>
                                <span className="text-lg font-bold text-accent w-8 text-center">{field.value}</span>
                            </div>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                ))}
                {totalPointsUsed > TOTAL_POINTS && <p className="text-sm font-medium text-destructive">You have exceeded the total available points.</p>}
              </div>

              <Button type="submit" disabled={isUserLoading || isLoading || totalPointsUsed > TOTAL_POINTS} className="w-full">
                {isLoading || isUserLoading ? <Loader className="mr-2 h-4 w-4"/> : null}
                Begin Adventure
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
