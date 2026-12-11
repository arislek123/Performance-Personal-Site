# Nereon Dynamics

Έτοιμο πακέτο στατικής ιστοσελίδας. Δεν απαιτεί npm install, backend, database ή API keys.

## Ανέβασμα στο GitHub Pages

1. Αποσυμπίεσε το ZIP και ανέβασε τα περιεχόμενά του στο root του repository, στο branch `main`. Ανέβασε και τον φάκελο `.github`. Μην ανεβάσεις το ίδιο το ZIP.
2. Στο GitHub άνοιξε `Settings → Pages → Build and deployment → Source → GitHub Actions`.
3. Άνοιξε `Actions → Publish Nereon Dynamics → Run workflow` αν δεν έχει ήδη ξεκινήσει. Μετά από κάθε push στο main εκτελείται αυτόματα.
4. Ενεργοποίησε `Enforce HTTPS` στις ρυθμίσεις Pages, όταν γίνει διαθέσιμο.

Το workflow ανιχνεύει το τελικό URL από το GitHub. Γράφει αυτόματα τα canonical links, Open Graph URLs, structured data και `sitemap.xml`, ακόμη και αν το site βρίσκεται κάτω από `/repository/` ή χρησιμοποιεί custom domain.

Ο browser διαβάζει απευθείας τις τρεις HTML σελίδες. Το βασικό κείμενο και τα links παραμένουν διαθέσιμα χωρίς JavaScript. Τα διαγράμματα απαιτούν JavaScript.

## Εμφάνιση στη Google

Μετά το πρώτο δημόσιο ανέβασμα:

1. Πρόσθεσε το δημόσιο URL στο https://search.google.com/search-console/ και επαλήθευσε την ιδιοκτησία. Για GitHub Pages χρησιμοποίησε URL prefix και την HTML verification file που θα σου δώσει η Google. Για δικό σου domain μπορείς να χρησιμοποιήσεις DNS verification.
2. Πρόσθεσε το `sitemap.xml` στην ενότητα Sitemaps. Αν χρησιμοποιείς repository path, το sitemap βρίσκεται μέσα σε αυτό το path.
3. Κάνε URL inspection στην αρχική σελίδα και επίλεξε Request indexing.

Η Google αποφασίζει αν και πότε θα ευρετηριάσει τις σελίδες. Δεν υπάρχει εγγύηση κατάταξης ή άμεσης εμφάνισης. Το ιδιωτικό ChatGPT preview δεν είναι η δημόσια εγκατάσταση.

## Άλλο hosting ή νέο domain

Με Node.js 20 ή νεότερο, από τον φάκελο που περιέχει τα αρχεία:

```sh
node tools/prepare-site.mjs --input=. --output=_site --url=https://YOUR-DOMAIN/
```

Αν το site θα βρίσκεται σε υποφάκελο, βάλε όλο το τελικό base URL. Ανέβασε μόνο τα περιεχόμενα του `_site`. Η παραπάνω εντολή δεν εγκαθιστά πακέτα και δεν κάνει δικτυακές κλήσεις. Μην ανεβάζεις τον αρχικό φάκελο μαζί με τα tools σε απλό hosting.

Χωρίς τελικό URL, το πακέτο δεν περιέχει ψεύτικα canonical URLs ή άκυρο sitemap. Τα συμπληρώνει το workflow ή η παραπάνω εντολή. Όταν αλλάξεις domain, εκτέλεσε ξανά το workflow και ρύθμισε redirects από το παλιό domain στον πάροχο.

## Προστασίες και όρια

Υπάρχουν CSP μέσα στα HTML, SRI για JS/CSS, referrer policy και ασφαλή εξωτερικά links. Δεν υπάρχουν inline executable scripts, eval, εξωτερικά runtime scripts, trackers, cookies εφαρμογής, login ή φόρμα υποβολής. Το JSON-LD είναι μη εκτελέσιμα structured data. Τα inline styles επιτρέπονται για τα scroll animations.

Το `_headers` προσθέτει πλήρες CSP, προστασία ενσωμάτωσης σε iframe, nosniff, Permissions Policy και HSTS σε host που το υποστηρίζει, όπως Cloudflare Pages. Το GitHub Pages δεν εφαρμόζει το `_headers`. Εκεί λειτουργούν οι προστασίες του HTML, αλλά για πρόσθετα HTTP headers χρειάζεται άλλος πάροχος ή reverse proxy. Μην θεωρήσεις ότι η παρουσία του αρχείου σημαίνει ότι εφαρμόστηκε από τον server.

Οι GitHub Actions είναι pinned σε συγκεκριμένα commit SHA και έχουν περιορισμένα permissions. Το Dependabot προτείνει ενημερώσεις. Τα εργαλεία και το README δεν συμπεριλαμβάνονται στο δημοσιευμένο artifact του workflow.

Το πακέτο δεν περιλαμβάνει credentials, git history, δοκιμές, αρχικές φωτογραφίες ή δεδομένα πελατών. Τα διαγράμματα είναι ενδεικτικά. Η διεύθυνση email που εμφανίζεται είναι `info@nereondynamics.com`. Το mailbox πρέπει να ρυθμιστεί ξεχωριστά, αφού αποκτήσεις και ρυθμίσεις το domain.

Πριν το launch, έλεγξε το δημόσιο site σε πραγματικό browser και κινητό, την παράδοση email, το HTTPS και τα HTTP headers. Ο έλεγχος εδώ καλύπτει τον κώδικα και τις αυτοματοποιημένες δοκιμές, όχι penetration test ή έλεγχο ενός server που δεν έχει ακόμη επιλεγεί. Ενεργοποίησε 2FA στο GitHub και στον λογαριασμό του domain. Ο πάροχος hosting ενδέχεται να τηρεί access logs. Αν προστεθούν analytics, φόρμες ή άλλες υπηρεσίες, χρειάζεται νέος έλεγχος ασφάλειας και ιδιωτικότητας.

## Επίσημη τεκμηρίωση

https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap

https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls

https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP

https://developers.cloudflare.com/pages/configuration/headers/
