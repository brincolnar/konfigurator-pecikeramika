# Konfigurator Peči Keramika

Za lokalni zagon uporabite Node.js (22.12 ali novejši), `npm ci` in `npm run dev`.
Produkcijsko različico pripravite z `npm run build` in preverite z `npm run preview`.
Ukaz `npm test` preveri kombinacije kaminov, predoglede in povzetke.

## Predogledi

Konfigurator v petih korakih uporablja lokalne datoteke WebP iz `public/predogledi`.
Po spremembi izvornih izrisov jih ponovno pripravite z `npm run previews`.
Posebnost osnovnega ravnega kamina z drvi spodaj in brez vidnih rešetk je
opisana v `scripts/previews.mjs`. Gre za ponazoritev iz obstoječega izrisa.

V drugem koraku je mogoče na sprednji in desni strani kamina ponazoriti štiri materiale in pet
odtenkov. Vzorci so informativni. Modul `finishes.js` jih izriše v brskalniku
nad osnovno sliko. Če se spremeni izrez ali vsebina CAD izrisa, preverite
koordinate obloge, desne stranice, police, kurišča, klopice in niše v `facades.mjs` na mreži 300 × 300.
Pri belem ometu vodi povezava neposredno na izvirni WebP, pri drugih
izvedbah pa parameter `izris` v konfiguratorju obnovi izbiro brez kontaktnih
podatkov ali mer.

## Pošiljanje

- Nastavite `PK_WEB3FORMS_KEY` v okolju za gradnjo. Prejemnika preverite pri Web3Forms.
  Brez ključa se odpre e-poštni osnutek za zan.colnar@peci-keramika.si.
- Povezava do slike uporablja izvor strani, zato mora biti produkcijska stran javno dostopna.
- Za [priloge](https://docs.web3forms.com/getting-started/pro-features/file-attachments)
  ob ustreznem paketu nastavite `PK_WEB3FORMS_ATTACHMENTS=true` in ponovno zgradite aplikacijo.
  Podprt je en JPG, PNG ali PDF do 5 MB.
- Za [samodejno potrdilo](https://docs.web3forms.com/getting-started/pro-features/autoresponder)
  v nastavitvah obrazca Web3Forms omogočite odgovor in kopijo povpraševanja.
  Obrazec pošlje naslov stranke v poljih `email` in `replyto`.
- Vse spremenljivke s predpono `PK_` so vključene v javno kodo. Uporabljajte le javne nastavitve.
