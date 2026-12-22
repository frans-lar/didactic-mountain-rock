# Västergården

Hemsida för Västergården på Ornö: ett **hönsschema** som tre familjer turas om
att sköta, och en **karta över potatisåkrarna** som visar vilken sort som står var.

Sidan är byggd för att vara lätt att använda — stor text, stora knappar och tre tydliga flikar.

## Vad sidan gör

**Inloggning** krävs för att komma in. De tre familjerna delar på ett konto: ett lösenord som
alla känner till. Utan att logga in syns varken schemat eller åkrarna — inte ens för den som
har länken.

Sidan har fyra flikar: **Hem**, **Hönsschema**, **Potatisåkrar** och **Verktyg**.

**Hem** svarar på en enda fråga: vem har hönsansvaret den här veckan? Det står i stor text,
tillsammans med vem som tar över nästa vecka. Överst ligger en bild av gården.

### Bilden på startsidan

Lägg bildfilen i mappen [`public/`](public) och döp den till **`vastergarden.jpg`** — `png` och
`webp` fungerar också. Startsidan hittar den av sig själv, ingen kod behöver ändras, och byter du
ut filen mot en annan med samma namn byts bilden.

Gör bilden rimligt liten först: högst omkring 1600 pixlar bred och gärna under 400 kB. Startsidan
öppnas ofta på telefon, och en obeskuren bild direkt från kameran tar onödigt lång tid att ladda.

Bilden visas som en banderoll med bestämd höjd, så att veckans ansvariga alltid syns utan att man
behöver skrolla. Är den bredare än banderollen beskärs den uppifrån och ner, med mitten kvar.
Saknas filen visas ingen bild alls och sidan ser hel ut ändå.

### Bilder och hälsningar vid högtid

Under en högtid byter startsidan bild och visar en hälsning. Perioderna står i
[`src/lib/holidays.ts`](src/lib/holidays.ts):

| Högtid | Period | Bildfil | Hälsning |
| --- | --- | --- | --- |
| Lucia | 11–15 december | `public/lucia.jpg` | Glad Lucia! |
| Jul | 1 december–6 januari, utom under Lucia | `public/jul.jpg` | God jul! |
| Påsk | palmsöndagen–annandagen | `public/pask.jpg` | Glad påsk! |
| Midsommar | 19–27 juni | `public/midsommar.jpg` | Glad midsommar! |

Filnamnet är högtidens `id`. Saknas bilden visas den vanliga gårdsbilden, men hälsningen kommer
ändå — "God jul!" över den vanliga ladugården är fortfarande en hälsning. Under Lucia
visas julbilden om luciabilden saknas.

Inloggningssidan visar samma hälsning, och årstidens ("Trevlig sommar!") när det inte är högtid.

Påsken räknas ut för varje år. Fler högtider med fast datum läggs till genom en rad i listan.


**Hönsschema** listar veckorna framåt. Turordningen räknas ut automatiskt: familjerna får varsin
vecka i tur och ordning, om och om igen. En enskild vecka kan ändras genom att trycka på
familjens namn — den veckan märks då som *ändrad* och resten av schemat påverkas inte. Det går
också att välja *ingen ansvarig*, och att återställa en vecka till turordningen.

Under schemat ställer man in var turordningen börjar. Den som står först bland de ansvariga har
startveckan.

**Verktyg** innehåller två listor.

**Ansvariga** är de som delar på hönsansvaret. Här lägger man till dem, byter namn, väljer färg,
ändrar ordning och tar bort. Ordningen i listan är turordningen. En ansvarig kan lika gärna vara
en enskild person som en hel familj, så namnet skrivs alltid ut precis som det matats in.

**Potatissorter** är gårdens sortlista — den man väljer ur när något ska planteras. Namn och färg
hör till sorten, inte till en enskild åker, så King Edward ser likadan ut på alla kartor och byter
namn på alla samtidigt. Tar man bort en sort försvinner den från de åkrar där den står, och
rutorna töms; bekräftelsen säger vilka åkrar det gäller.

**Potatisåkrar** är en översikt: bara kartorna över de åkrar du lagt till, så att det går att se
vad som står var utan att leta. Ingenting går att ändra härifrån — det ska gå att ögna igenom
sidan utan att något råkar flyttas. Varje åker har en knapp som öppnar **åkerns egen sida**, och
där sköts allt som rör just den åkern.

På åkerns sida är åkern ett rutnät vars storlek du anger i antal rader och rutor per rad. Så här
ritar du upp den:

1. Tryck på **+ Plantera potatis** och välj en sort ur gårdens sortlista. Står sorten inte i
   listan väljer du *Lägg till en ny sort…* och skriver namnet — då sparas den i listan under
   Verktyg och finns att välja direkt nästa gång. Planteringsdatum och en anteckning hör till
   just den här planteringen, så samma sort kan ha olika datum på olika åkrar.
2. Tryck på sorten du vill måla med (eller på **Sudda**).
3. Tryck på **Rad 1**, **Rad 2** … för att fylla en hel odlingsrad, eller på en enskild ruta om
   raden delas av två sorter.

Kartan är märkt med väderstreck — **Norr** uppåt, **Söder** nedåt, **Väster** till vänster och
**Öster** till höger. Ligger åkern åt ett annat håll trycker du på **⟳ Vrid åkern ett kvarts
varv**: väderstrecken står stilla och åkern vrids under dem, tills kartan ligger åt samma håll
som åkern gör i verkligheten. Fyra tryck är ett helt varv, tillbaka där du började.

Odlingsraderna följer med vridningen. Ligger åkern ovriden löper de i sidled med handtagen till
vänster; efter ett kvarts varv löper de uppifrån och ner och handtagen flyttar upp ovanför
kolumnerna. Knappen fyller alltså alltid samma odlingsrad, hur åkern än ligger. Själva datan
flyttas aldrig — vridningen är bara hur kartan ritas ut.

Varje ruta visar sortens begynnelsebokstav, så färgen är aldrig det enda som skiljer sorterna åt.
Under kartan räknas antalet rutor per sort ihop. Åkern byter du namn på, ändrar storlek på, vrider och tar bort från samma sida. **Återställ
åkern** tömmer alla rutor inför en ny säsong medan sorterna ligger kvar, så att du kan måla om
direkt. Allt som tar bort något frågar först och säger vad som försvinner. Nya åkrar lägger du
till från översikten.

## Så sätter du igång

Sidan fungerar direkt, men sparar då bara i din egen webbläsare. För att de tre familjerna ska
se **samma** schema behövs en gemensam databas. Det är gratis och görs en gång.

### 1. Skapa databasen

1. Skapa ett konto på [supabase.com](https://supabase.com) och därefter ett nytt projekt
   (gratisnivån räcker väl till).
2. Öppna **SQL Editor** i projektet, klistra in hela innehållet i [`supabase/schema.sql`](supabase/schema.sql)
   och kör det. Det skapar tabellerna och sätter rättigheterna: inloggade får läsa och skriva,
   alla andra nekas redan på tabellnivå. Filen går att köra om utan att något går sönder, och
   befintlig data rörs inte.

   Supabase varnar för "destructive operations" eftersom filen innehåller orden `drop` och
   `alter`. Det är ofarligt: de enda raderna som tar bort något ligger bakom ett villkor som
   bara gäller databaser från en äldre version av sidan.
3. Gå till **Settings → API Keys** i projektet och notera två saker:
   - **Project URL** (ser ut som `https://abcdefgh.supabase.co`)
   - **Publishable key** (börjar med `sb_publishable_`)

> Supabase har bytt namn på den publika nyckeln. Den heter numera *publishable key* och är en
> kort sträng; den gamla *anon*-nyckeln var ett långt JWT som börjar med `eyJ` och fasas ut av
> Supabase under 2027. Sidan tar emot båda, men använd den nya i ett nytt projekt.
>
> Nyckeln är avsedd att ligga öppet i sidans kod. Det som skyddar er data är inloggningen och
> rättigheterna som `schema.sql` sätter: utan inloggning får nyckeln rollen `anon`, som inte
> kommer åt någonting.

### 2. Skapa gårdens konto

Gå till **Authentication → Users → Add user** i Supabase och lägg upp ett enda konto som alla
tre familjer delar:

- **E-post:** en adress ni känner igen, t.ex. `gard@vastergarden.se`. Den behöver inte gå att
  maila till — den används bara som användarnamn.
- **Lösenord:** välj något ni orkar dela muntligt. Det är detta som skyddar sidan, så ta hellre
  tre ord i rad än något kort och krångligt.
- Kryssa i **Auto Confirm User**, annars väntar kontot på ett bekräftelsemejl som aldrig kommer.

Registrering utifrån bör vara avstängd så att ingen annan kan skapa konto: **Authentication →
Sign In / Providers → Email**, slå av **Allow new users to sign up**.

Byta lösenord senare gör du på samma ställe: **Authentication → Users**, tre punkterna på raden
→ **Reset password**.

### 3. Lägg in nycklarna i GitHub

I det här repot: **Settings → Secrets and variables → Actions → New repository secret**.
Lägg till två stycken:

| Namn | Värde |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL från steget ovan |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`) |
| `VITE_LOGIN_EMAIL` | *(valfri)* e-posten till gårdens konto |

Sätter du `VITE_LOGIN_EMAIL` behöver de som loggar in bara skriva lösenordet — adressen är då
redan ifylld. Det är ett fält istället för två, vilket är värt en hel del i vardagen. Adressen
är inte hemlig; det är lösenordet som skyddar sidan.

### 4. Slå på publiceringen

**Settings → Pages → Source: GitHub Actions.**

Därefter byggs och publiceras sidan automatiskt varje gång något ändras på repots
**standardbranch** — vad den än heter. Den hamnar på
`https://<ditt-användarnamn>.github.io/didactic-mountain-rock/`.

> GitHub Pages kräver att repot är publikt, om du inte har GitHub Pro. Koden innehåller inga
> hemligheter: Supabase publika nyckel ligger ändå i sidan och syns för alla som öppnar den, och
> det är lösenordet och databasens rättigheter som skyddar datan. Vill du ändå hålla repot
> privat fungerar Cloudflare Pages, Netlify och Vercel med privata repon på sina gratisnivåer —
> samma bygge, samma miljövariabler.

Så länge Supabase-nycklarna saknas visar sidan en gul remsa längst upp: *"Lokalt läge — ändringar
sparas bara i den här webbläsaren."* När nycklarna är på plats försvinner remsan och sidan möter
besökaren med inloggningsrutan istället. Alla som loggar in med gårdens lösenord ser då samma
data, och ändringar syns direkt hos de andra som har sidan öppen.

## Sidan somnar inte

Supabase pausar projekt på gratisnivån som visar låg aktivitet under en vecka. För en sida som
kanske bara öppnas när något ska ändras räcker inte besöken, och då skulle sidan sluta fungera
tills någon väckte projektet igen.

Därför finns [`vaken.yml`](.github/workflows/vaken.yml): ett jobb hos GitHub som varje dag läser
en rad ur tabellen `heartbeat`. Det räknas som aktivitet, och Supabase anger själva API-anrop som
ett giltigt sätt att hålla ett projekt vaket. Tabellen innehåller bara en tidsstämpel och är det
enda som går att läsa utan inloggning — allt annat är fortfarande låst.

Jobbet skriver också en datumrad till `.github/senast-vaken.txt` var tjugonde dag. Det beror på
att GitHub stänger av schemalagda workflows i ett publikt repo när inget hänt på 60 dagar, och
en liten commit nollställer den klockan. Utan den hade bevakningen dött tyst efter två månader.

Skulle projektet ändå pausas får du ett varningsmejl ungefär en vecka i förväg, och ett pausat
projekt väcks med en knapp i Supabase i upp till ett år. Ingen data går förlorad.

## Om säkerheten

Sidan kräver inloggning, och skyddet sitter i databasen — inte bara i webbsidan. Rättigheterna
är satta så att bara den som loggat in får läsa och skriva. Någon som hittar länken, eller som
gräver fram den publika nyckeln ur sidans kod, kommer inte åt någonting: databasen svarar med
tomt och nekar varje ändring.

Det som skyddar er är alltså lösenordet. Två saker följer av det:

- **Sidan kan inte visa vem som gjort en ändring**, eftersom alla loggar in som samma konto.
  Vill ni kunna se det behövs ett konto per person — säg till, det är en överkomlig ändring.
- **Ska någon sluta ha tillgång** byter ni lösenord, och då måste de andra få det nya.

Lägg ändå inget känsligt på sidan — den är byggd för hönsscheman och potatis.

## Byt namn eller domän

Sidan använder relativa sökvägar, så den fungerar var den än ligger: både under repo-namnet hos
github.io och i roten på en egen domän. Att döpa om repot eller byta domän kräver därför ingen
ändring i koden, och sidan är aldrig trasig under bytet.

Domänen står i [`public/CNAME`](public/CNAME) och måste också fyllas i under **Settings → Pages**
på GitHub. Byter ni domän ändras båda. Resten står i
[GitHubs guide om egen domän](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

## För den som vill pilla i koden

```bash
npm install     # hämta beroenden
npm run dev     # kör sidan lokalt på http://localhost:5173
npm test        # kör testerna
npm run build   # bygg som det byggs vid publicering
```

Utan Supabase-nycklar kör `npm run dev` mot webbläsarens egen lagring, så det går att prova allt
utan databas. Då finns ingen inloggning heller — det finns inget att logga in mot — och sidan
säger ifrån med den gula remsan. Vill du prova inloggningen lokalt får du peka `VITE_SUPABASE_URL`
och `VITE_SUPABASE_ANON_KEY` mot ett riktigt Supabase-projekt.

Koden är React och TypeScript, byggd med Vite.

```
src/lib/         veckoräkning, turordning, rutnät och färger — här ligger logiken, med tester
src/auth/        inloggningen: sessionen och dess tillstånd
src/data/        lagringslagret: ett gränssnitt, en Supabase-adapter och en webbläsaradapter
src/components/  byggdelar: rutnätet, ansvarigaredigeraren, dialoger
src/views/       flikarna, och åkerns egen sida
supabase/        databasschemat
```

Vyerna känner inte till Supabase — de pratar bara med gränssnittet i `src/data/adapter.ts`.
Därför går lagringen att byta ut utan att resten skrivs om.
