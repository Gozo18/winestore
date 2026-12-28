// Starý záznam hosta se při dalším nákupu na stejný e-mail nepředává dál, jen
// se mu uvolní adresa. Takový záznam drží historii objednávek a nikdo se za něj
// už nemůže vydávat.
const ARCHIVED_DOMAIN = "@guest.invalid"

export const archivedGuestEmail = (userId: string) =>
  `byvaly-host+${userId}${ARCHIVED_DOMAIN}`

export const ARCHIVED_GUEST_FILTER = { endsWith: ARCHIVED_DOMAIN }
