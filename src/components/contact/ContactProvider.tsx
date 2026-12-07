"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { ContactDialog } from "./ContactDialog";

// React Context lets any button anywhere on the page open the one enquiry dialog.
const Ctx = createContext<{ openContact: () => void }>({ openContact: () => {} });
export const useContact = () => useContext(Ctx);

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  // `session` changes on every open → remounts the form so it starts empty each time.
  const [session, setSession] = useState(0);
  const openContact = useCallback(() => {
    setSession((s) => s + 1);
    setOpen(true);
  }, []);

  return (
    <Ctx.Provider value={{ openContact }}>
      {children}
      <ContactDialog key={session} open={open} onClose={() => setOpen(false)} />
    </Ctx.Provider>
  );
}
