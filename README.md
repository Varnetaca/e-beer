# E-BEER

Un progetto di BeerHub, podcast italiano sulla birra artigianale.

La birra della community: ci si registra con l'account Google, ogni modifica costa dei tappi, che si guadagnano invitando amici, e la ricetta diventa il mix delle idee di tutti.

App: https://varnetaca.github.io/e-beer/

`db.js` parla con Firebase. `firestore.rules` è la copia delle regole di sicurezza: quelle attive stanno nella console Firebase.

L'app è in italiano e inglese: ogni testo in `index.html` è scritto come `TR('italiano','inglese')`, oppure con `data-en` nell'HTML. Il link `?lang=en` la apre in inglese.
