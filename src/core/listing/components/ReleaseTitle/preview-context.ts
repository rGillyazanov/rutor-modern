import { createContext } from "react";
import type { ReleaseRow } from "@/core/models/types/release-row.types";
export const previewContext = createContext<(row: ReleaseRow) => void>(null);
