# Västergården

Hemsida för Västergården i Stockholms skärgård: ett **hönsschema** som tre familjer turas om
att sköta, och en **karta över potatisåkrarna** som visar vilken sort som står var.

Sidan är byggd för att vara lätt att använda — stor text, stora knappar och tre tydliga flikar.

## Vad sidan gör

**Hem** visar vem som har hönsansvaret den här veckan, i stor text, och vem som tar över nästa
vecka.

**Hönsschema** listar veckorna framåt. Turordningen räknas ut automatiskt: familjerna får varsin
vecka i tur och ordning, om och om igen. En enskild vecka kan ändras genom att trycka på
familjens namn — den veckan märks då som *ändrad* och resten av schemat påverkas inte. Det går
också att välja *ingen ansvarig*, och att återställa en vecka till turordningen.

Under schemat ställer man in var turordningen börjar, och lägger till, byter namn på, färgsätter,
flyttar och tar bort familjer. Den som står först i familjelistan har startveckan.

**Potatisåkrar** visar en karta per åker. Varje åker är ett rutnät vars storlek du anger i antal
rader och rutor per rad. Så här ritar du upp den:

1. Lägg till potatissorterna som står på åkern — namn, planteringsdatum, färg och en anteckning.
2. Tryck på sorten du vill måla med (eller på **Sudda**).
3. Tryck på **Rad 1**, **Rad 2** … för att fylla en hel odlingsrad, eller på en enskild ruta om
   raden delas av två sorter.

Kartan är märkt med väderstreck — **Norr** uppåt, **Söder** nedåt, **Väster** till vänster och
**Öster** till höger — så att det går att se hur rutnätet ligger mot åkern i verkligheten.

Varje ruta visar sortens begynnelsebokstav, så färgen är aldrig det enda som skiljer sorterna åt.
Under kartan räknas antalet rutor per sort ihop. Åkrar går att byta namn på, ändra storlek på och
ta bort — allt som tar bort något frågar först och säger vad som försvinner.

## Så sätter du igång

Sidan fungerar direkt, men sparar då bara i din egen webbläsare. För att de tre familjerna ska
se **samma** schema behövs en gemensam databas. Det är gratis och görs en gång.

### 1. Skapa databasen

1. Skapa ett konto på [supabase.com](https://supabase.com) och därefter ett nytt projekt
   (gratisnivån räcker väl till).
2. Öppna **SQL Editor** i projektet, klistra in hela innehållet i [`supabase/schema.sql`](supabase/schema.sql)
   och kör det. Det skapar tabellerna och sätter rättigheterna. Filen går att köra om utan att
   något går sönder.
3. Gå till **Project Settings → API** och notera två saker:
   - **Project URL** (ser ut som `https://abcdefgh.supabase.co`)
   - **anon public**-nyckeln (en lång textsträng)

### 2. Lägg in nycklarna i GitHub

I det här repot: **Settings → Secrets and variables → Actions → New repository secret**.
Lägg till två stycken:

| Namn | Värde |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL från steget ovan |
| `VITE_SUPABASE_ANON_KEY` | anon public-nyckeln |

### 3. Slå på publiceringen

**Settings → Pages → Source: GitHub Actions.**

Därefter byggs och publiceras sidan automatiskt varje gång något ändras på `main`. Den hamnar på
`https://<ditt-användarnamn>.github.io/didactic-mountain-rock/`.

Så länge nycklarna saknas visar sidan en gul remsa längst upp: *"Lokalt läge — ändringar sparas
bara i den här webbläsaren."* När nycklarna är på plats försvinner remsan, och alla som öppnar
länken ser samma data. Ändringar syns direkt hos de andra som har sidan öppen.

## Om säkerheten — läs det här

Sidan har medvetet **ingen inloggning**, eftersom det skulle vara krångligt för tre familjer som
bara ska titta på ett hönsschema. Baksidan är att **alla som har länken kan ändra allt** på
sidan. Länken är inte hemlig på något starkt sätt, den är bara osannolik att gissa.

För en gård där länken delas mellan tre familjer är det oftast ett rimligt byte. Vill ni ha ett
skydd ändå finns två vägar: en delad kod som sidan frågar efter (enkelt, men stoppar bara den
nyfikne), eller riktig inloggning via Supabase (säkert, men alla måste logga in). Säg till så
kan det byggas in.

Lägg inget känsligt på sidan — den är byggd för hönsscheman och potatis.

## Byt namn eller domän

Adressen bakas in vid bygget. Byter ni namn på repot eller flyttar till en egen domän, ändra
`base` i [`vite.config.ts`](vite.config.ts) till det nya repo-namnet (`/nytt-namn/`) eller till
`/` för en egen domän.

## För den som vill pilla i koden

```bash
npm install     # hämta beroenden
npm run dev     # kör sidan lokalt på http://localhost:5173
npm test        # kör testerna
npm run build   # bygg som det byggs vid publicering
```

Utan Supabase-nycklar kör `npm run dev` mot webbläsarens egen lagring, så det går att prova allt
utan databas.

Koden är React och TypeScript, byggd med Vite.

```
src/lib/         veckoräkning, turordning, rutnät och färger — här ligger logiken, med tester
src/data/        lagringslagret: ett gränssnitt, en Supabase-adapter och en webbläsaradapter
src/components/  byggdelar: rutnätet, familjeredigeraren, dialoger
src/views/       de tre flikarna
supabase/        databasschemat
```

Vyerna känner inte till Supabase — de pratar bara med gränssnittet i `src/data/adapter.ts`.
Därför går lagringen att byta ut utan att resten skrivs om.
