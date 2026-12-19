import { createContext } from "react";
export const ReplyContext = createContext<(text: string) => void>(null);
