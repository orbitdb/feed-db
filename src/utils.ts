import { useDatabaseType } from "@orbitdb/core";
import Feed from "./feed.ts";

export const registerFeed = () => useDatabaseType(Feed);
