# Dane i lokalne bindingi

Cloudflare D1 to zatwierdzona baza relacyjna oparta o SQLite. Cloudflare R2 będzie magazynem obiektów. Na etapie 00 istnieje jedynie konfiguracja lokalnych emulatorów, bez tabel biznesowych i danych produkcyjnych.

| Binding | Lokalna nazwa         | Zastosowanie obecnie                                     |
| ------- | --------------------- | -------------------------------------------------------- |
| DB      | dobre-wariaty-db      | SELECT 1 w teście integracyjnym                          |
| STORAGE | dobre-wariaty-storage | Zapis, odczyt i usunięcie tymczasowego obiektu testowego |

Literówkę dobra-wariaty-db ujednolicono do dobre-wariaty-db. LOCAL_ONLY_D1_PLACEHOLDER w konfiguracji jest jawnie lokalnym identyfikatorem zastępczym, nie identyfikatorem zasobu Cloudflare. remote: false. Dev działa z Wrangler --local, bez logowania. Testy uruchamiają getPlatformProxy z remoteBindings: false i persist: false; emulator jest zwalniany po testach. Nie ma publicznych endpointów wykonujących testy D1/R2.

Dane deweloperskie pozostają w backend/.wrangler i nie trafiają do Git. Testy nie używają tego katalogu jako wspólnego magazynu. Nie powstaje migracja tworząca tabelę tylko dla testu SELECT 1.

## Przyszłe migracje i integralność

Katalog backend/migrations jest przeznaczony na kolejne, numerowane migracje SQL. Pierwsze migracje powstaną z zatwierdzonym modelem domenowym. Zastosowanych migracji nie zmieniamy wstecz; korekty w kolejnych plikach. Weryfikujemy je na lokalnym D1 przed operacją zdalną. Destrukcyjne migracje i wszelkie zdalne operacje wymagają zgody właściciela oraz przygotowania planu odtworzenia danych.

Model powinien stosować ograniczenia integralności, unikalności i relacje, a przyszłe transakcje punktowe atomowo aktualizować saldo i zapis audytu. Idempotencja musi działać także dla równoległych ponowień, z wymuszeniem unikalności na poziomie bazy. To wymagania, nie gotowy schemat ani implementacja transakcji.

Zakres audytu, retencja, kopie zapasowe, polityka danych osobowych i cykl życia obiektów R2 wymagają uzgodnienia przed produkcją. Nie zakładamy automatycznej transakcji obejmującej jednocześnie D1 i R2.
