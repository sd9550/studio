"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { Loader } from "@/components/ui/loader";

export default function Home() {
  const { user, isUserLoading: authLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    const checkCharacter = async () => {
      try {
        const characterRef = doc(firestore, "users", user.uid, "characters", user.uid);
        const characterSnap = await getDoc(characterRef);

        if (characterSnap.exists()) {
          router.push("/play");
        } else {
          router.push("/character-creation");
        }
      } catch (error) {
        console.error("Error checking for character:", error);
        setStatus("error");
      }
    };

    checkCharacter();
  }, [user, authLoading, router, firestore]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader />
    </div>
  );
}
