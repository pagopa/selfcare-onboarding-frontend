# SELC-9562 - Miglioramento dei mock e dei test FE-Onboarding

## Obiettivo

Rendere piu semplice mantenere mock e strumenti dei test, dividendo i file
grandi per flusso. Aggiungere Mockoon per avviare e provare l'app in locale,
migliorare la copertura e rendere piu affidabili i controlli Playwright delle
PR.

## Confini e decisioni

- I mock usati dagli unit test restano nel progetto, ma vengono organizzati in
  file piu piccoli per flusso. Mockoon non li sostituisce.
- Mockoon serve per il run locale dell'app con risposte API simulate. Non viene
  usato dai test Playwright che verificano il comportamento reale su DEV.
- Non aggiungere una suite di integrazione HTTP con Mockoon. I test Vitest di
  componenti e servizi mantengono i mock; le verifiche di integrazione restano
  nei controlli esistenti prima del rilascio.
- I test Playwright restano nei controlli delle PR e mantengono il loro
  comportamento e ambiente attuali. Il lavoro punta a renderli affidabili,
  non a sostituirli con test simulati.
- Se il controllo Playwright trova l'ambiente DEV in uno stato non sicuro,
  si ferma spiegando il problema. Puo pulire solo risorse create e riconosciute
  come proprie dalla suite.
- Obiettivo Vitest: almeno 80% di coverage globale di righe eseguite e rami di codice.
- Misurare in Vitest e SonarCloud solo il codice applicativo eseguibile,
  inclusi i file non ancora raggiunti dai test.
- SonarCloud deve mostrare la copertura e controllare almeno l'80% di coverage globale.
- Dare precedenza ai flussi importanti che hanno copertura bassa.
- Non cambiare la logica di prodotto o il codice per raggiungere la copertura.

## Stato attuale

- `src\lib\__mocks__\mockApiRequests.ts` e un file di circa 2.000 righe che
  contiene sia dati di esempio sia risposte per gli endpoint simulati.
- Vari test importano direttamente i dati da quel file. Alcuni dati sono
  usati anche dal mock locale, quindi vanno spostati solo dopo aver aggiornato
  tutti i relativi utilizzi.
- `src\utils\test\test-utils.tsx` e un file di circa 1.000 righe con funzioni
  diverse per preparare e usare i test.
- `VITE_MOCK_API` attiva un percorso interno che evita le richieste HTTP.
  Per usare Mockoon in locale occorre disattivare quel percorso e indirizzare
  le URL API al server locale.
- La misurazione di copertura gia disponibile non comprende in modo corretto
  tutto il codice applicativo: va corretta prima di fissare la soglia dell'80%.
- I test Playwright possono trovare dati lasciati da esecuzioni precedenti o
  da altri utilizzatori dell'ambiente DEV. La pulizia non deve rimuovere dati
  che la suite non puo attribuirsi.

## Attivita in ordine di priorita

### 1. Dividere i mock per flusso

- Separare dati di esempio e risposte simulate in file distinti, organizzati
  per area del flusso, ad esempio enti, utenti, prodotti, documenti e
  tassonomie.
- Mantenere i mock necessari agli unit test e aggiornare i relativi import.
- Non cambiare le risposte attese dai test durante questa riorganizzazione.
- Rimuovere il vecchio dispatcher solo dopo aver migrato tutti i suoi
  utilizzatori.

### 2. Dividere gli strumenti dei test per flusso

- Suddividere `test-utils.tsx` in file piu piccoli, con funzioni raggruppate
  secondo l'uso nei flussi.
- Riutilizzare gli strumenti gia presenti invece di creare un secondo sistema
  di funzioni.
- Mantenere invariato il comportamento dei test. Evitare di cambiare
  contemporaneamente sia gli strumenti sia le verifiche di prodotto.

### 3. Rendere affidabili i test Playwright su DEV

- Mantenere i test Playwright come controllo delle PR e continuare a usare
  l'ambiente reale DEV. Non usare Mockoon per questi test.
- Prima del test, controllare che le condizioni necessarie siano presenti e
  riconoscere eventuali dati residui.
- Se i dati rendono il test insicuro o ambiguo, fermarsi con un messaggio
  chiaro. Non scegliere o cancellare risorse a caso.
- Pulire e verificare solo le risorse create dalla suite.
- Rendere gli errori di accesso, preparazione e pulizia facili da distinguere.
- Evitare attese fisse e nuovi tentativi che nascondono un test instabile.
- Verificare piu esecuzioni consecutive senza cambiare l'ambiente o il flusso
  che il test deve controllare.

### 4. Aggiungere Mockoon per il run locale

- Provare prima un flusso completo, dalla ricerca dell'ente all'invio della
  richiesta, usando le chiamate HTTP reali del frontend e le risposte Mockoon.
- Salvare configurazioni e risposte sintetiche in `mocks\` nel repository,
  separate dal codice applicativo e dagli asset pubblici.
- Usare Mockoon solo per lo sviluppo locale; mantenere i mock unitari separati.
- Non introdurre test Vitest che richiedano l'avvio di Mockoon.
- Avviare il server con una versione fissata di Mockoon CLI e documentare il
  comando per avvio e arresto.
- Controllare che URL, percorsi, metodi, richieste e risposte corrispondano
  alle chiamate usate dall'app.
- Non usare dati personali o credenziali reali. Non includere configurazioni
  o dati Mockoon nel pacchetto di produzione.
- Dopo il pilot, spostare gradualmente le risposte usate dal mock locale e
  rimuovere il vecchio percorso interno solo quando non serve piu.

### 5. Aumentare la copertura con Vitest

- Definire esplicitamente il perimetro della coverage prima di misurarlo.
  Escludere:
  - Tutti i test (unitari, di integrazione ed E2E), il loro setup, gli helper,
    i mock, le fixture e le configurazioni usate solo dai test.
  - Il codice generato in `src/api/generated/**` e gli eventuali sorgenti
    generati sotto `openApi/generated-*`.
  - I file senza logica applicativa eseguibile, come dichiarazioni di tipo,
    asset statici e file di soli dati, e gli strumenti di build e sviluppo.
- Mantenere nel perimetro la logica applicativa di wrapper API, servizi,
  utility e moduli misti. Non escludere un modulo solo perche non è ancora
  coperto o perche si trova in una cartella con file di soli tipi.
- Produrre una nuova misura iniziale dopo la correzione.
- Aggiungere test mirati prima di tutto per gli step critici ancora poco
  coperti, inclusi esiti positivi, errori e condizioni alternative.
- Impostare almeno l'80% globale sia per le righe sia per i rami. Non imporre
  la stessa soglia a ogni singolo file.

### 6. Attivare il controllo della copertura in SonarCloud

- Produrre il file di copertura LCOV con Vitest e verificare che SonarCloud
  lo legga correttamente.
- Allineare le esclusioni della coverage SonarCloud a quelle Vitest, senza
  disabilitare l'esecuzione dei test o l'analisi statica necessaria.
- Mostrare la copertura e impostare il controllo dell'80% sul progetto nel
  suo insieme, oltre alle soglie globali gia applicate da Vitest.
- Verificare che un risultato sotto soglia renda il controllo non superato.
- Controllare che le misure pubblicate non siano vuote e corrispondano ai file
  applicativi previsti.

## Verifiche finali

- Gli unit test mantengono i mock e il comportamento attuali dopo la
  suddivisione dei file.
- `test-utils.tsx` e stato suddiviso senza cambiare i risultati dei test.
- L'app si avvia localmente usando Mockoon e le chiamate HTTP raggiungono il
  server locale, senza dipendere dai backend reali.
- I test Playwright restano nei controlli delle PR, usano DEV e non
  cancellano risorse che non appartengono alla suite.
- Vitest controlla almeno l'80% globale di righe e rami; SonarCloud mostra e
  controlla la copertura globale richiesta.
- Verificare che report Vitest/LCOV e coverage SonarCloud misurino solo il
  perimetro applicativo definito sopra e che i file applicativi non testati
  contino nella nuova baseline.
- Prima dei test o del controllo TypeScript, eseguire `yarn generate`.
- Eseguire i controlli appropriati alle modifiche: test mirati,
  `yarn test:coverage`, `yarn tsc --noEmit` e `yarn lint`.

## Nota sulla riduzione dei file

Spostare i dati in `mocks\` non riduce necessariamente il numero totale di
righe versionate. Il risultato cercato e avere file piu piccoli e comprensibili,
mock locali separati dai mock unitari e meno logica di simulazione dentro
`src\`.
