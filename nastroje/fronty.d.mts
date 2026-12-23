export type KlicFronty = "kyber" | "sabotaz" | "drony" | "vojsko" | "energie";
export function frontyUdalosti(z: { kategorie: readonly string[]; titulek: string; sluzby?: readonly string[] | null }): KlicFronty[];
