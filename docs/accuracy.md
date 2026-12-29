# What was checked, and how far to trust it

Checked in December 2026 by comparing each claim with published references found by web search. Most were read as search extracts, not full pages, and many are encyclopedias or forums. **No printed atlas was consulted.** Unit coordinates are placed by hand from the towns named in the sources.

## Reliable
- Scene page positions, places and summaries: read against the chapter.
- Dates of the main events, and who held each country.
- Border regions in `data/regions.json`: 235 towns fall on the expected side of the lines. Sources name the side for some of them; the rest test consistency only.

## Approximate
- Army markers: right town or district, not an exact headquarters.
- July 3, 1941 front: weakest from Riga to Rezekne and from Pinsk to Rovno.
- Panzer groups on May 22, 1941: assembly areas. Most tanks came forward in June.
- Army Groups North, Centre and South took those names around the invasion. The map uses them from May 22.
- Petsamo's line, and the southern edge of Cyrenaica.

## Play view
- **The armies and The fleets** play one area at a time, so dates restart when a new part begins. Within a part they run forward. The order of parts is ours, not Shirer's.
- **Armies** glide between the dated points in `data/forces.json`. Dates and points were checked as above; the path and speed between them are drawn, not sourced. Run `node scripts/check-moves.mjs` to list paths that cross water.
- The front line starts on July 3, 1941. Before that, only the armies advance.
- **People** follow the chapter page by page. Outside knowledge is marked in a note: Buchanan Castle, Mytchett, Ditchley Park, Hitler's whereabouts on June 21, 1941. The three British places were confirmed by search extracts ([Imperial War Museum](https://blogs.iwm.org.uk/partnerships/2021/05/part-two-rudolf-hess-mission-peace-guest-post-linda-parker), [Langworth on Ditchley](https://richardlangworth.com/hess-flight-1941)). Sources disagree on the day of Lord Simon's visit; the page keeps Shirer's June 10. No source was found for Schulenburg spending his September 1940 leave in Berlin; Shirer says only Germany.
- Stalin's "suspects a British plot" has no exact day in the book.

## Front lines after July 3, 1941 (chapters 24 and 25)
- **November 15 to February 18: traced from maps 3, 4, 7 and 13 of Ziemke and Bauer, [*Moscow to Stalingrad*](https://www.ibiblio.org/hyperwar/USA/USA-EF-Decision/) (US Army, public domain).** Their dated lines between the Volga above Kalinin and Rostov were placed by the towns marked on each map, which land about 2 km (at most 9 km) from their true positions. The lines drawn by hand before that were typically 6 to 13 km off, and 51 km at worst.
- The remaining lines are drawn by hand through towns with known dates: all of July to October, the front north of Ostashkov, and the south in 1942. They were compared by eye with the book's maps 2 and 5, not traced. Expect larger errors.
- Lines for November 21 and 28 and December 1 blend the traced lines before and after.
- Between dated lines the front slides evenly. That movement is drawn, not sourced.
- Pockets (Tallinn, the Estonian islands, Odessa, Kiev, Oranienbaum, Vyazma, Bryansk, Sevastopol, Demyansk) are rough ovals in the right area.
- The Finnish front has three dated lines.

## Chapters 24 and 25
- Army and fleet markers after July 1941 show the right area, not a headquarters. Most were placed from general knowledge.
- Checked by search extracts: Orel, Rostov, Klin, Kalinin and Kaluga dates; command changes at Moscow; US landing in Iceland; Robin Moor and Reuben James positions; the carrier fleet's route and sailing date; the loss of Prince of Wales and Repulse.
- Approximate: where the Niblack, Greer and Kearny incidents took place.
- Hitler's flight to Mariupol, the fall of Kalinin, Tikhvin, Klin and Yelets, and the retreat from Rostov follow Ziemke and Bauer. The Feodosia landing's date (December 29) follows the [Kerch article](https://en.wikipedia.org/wiki/Battle_of_the_Kerch_Peninsula). Not checked: the exact days for Borovsk and Sukhinichi.
- Japanese-held China is drawn as one simplified area.

## Not verified
- Fourth and Ninth Army positions on July 3; First Panzer Group on May 22. Fourth Army took over Panzer Groups 2 and 3 about July 3 and passed its infantry to Second Army.
- Twelfth Army's arrival in Rumania and its June 1941 headquarters (sources conflict between Athens and Salonika).
- The Italian fleet's port after Matapan, and when Dietl's corps reached Kirkenes in June 1941.

## Simplified
- Hungary's gains from its neighbors, Bulgarian Thrace, and the Italian zones of Yugoslavia and Greece.
- The army list is a selection. It leaves out, among others, most air forces and the Syrian campaign.

## Where Shirer and later sources differ
The page shows these as notes: where the July 29, 1940 briefing took place, Hitler's whereabouts on June 21, 1941, the place of the Yugoslav surrender, the Tass statement's date, Directive No. 30's date, the Commissar speech, Belgrade's death toll, the Barbarossa delay, the Hendaye protocol and Napoleon's Niemen crossing. In chapters 24 and 25: the fall of Orel, how long Rostov was held, Khimki, when Zhukov took command, the date Marines reached Iceland, the Munich speech, the Reuben James death toll and the hour of the Pearl Harbor attack.

## Main sources
- Soviet-German line: [FRUS 1939, vol. 1, no. 501](https://history.state.gov/historicaldocuments/frus1939v01/d501)
- Vichy line: [village-by-village list](https://histoire-et-philatelie.fr/pages/001_france_assujettie/6000g_detail_ligne_demarcation.html)
- Balkans: [US Army study, HyperWar](https://www.ibiblio.org/hyperwar/ETO/East/Balkans/Campaigns/Campaigns-5.html), [Yugoslavia](https://en.wikipedia.org/wiki/Invasion_of_Yugoslavia), [Greece, Australian War Memorial](https://www.awm.gov.au/encyclopedia/greek_campaign)
- Africa: [Western Desert Force](https://en.wikipedia.org/wiki/Western_Desert_Force), [Siege of Tobruk](https://en.wikipedia.org/wiki/Siege_of_Tobruk), [Tenth Army](https://en.wikipedia.org/wiki/10th_Army_(Italy))
- July 1941: [Borisov](https://ru.wikipedia.org/wiki/Оборона_Борисова_(1941)), [Ostrov](https://victoryday.informpskov.ru/news/125203.html), [Pinsk](https://pinsk.gov.by/city/turizm-i-otdykh/istoricheskaya-spravka.php), [Rumanian front](https://www.worldwar2.ro/operatii/?article=5)
- Moscow, 1941: [Battle of Bryansk](https://en.wikipedia.org/wiki/Battle_of_Bryansk_(1941)), [4th Panzer Division](https://en.wikipedia.org/wiki/4th_Panzer_Division_(Wehrmacht)), [Battle of Rostov](https://en.wikipedia.org/wiki/Battle_of_Rostov_(1941))
- Atlantic, 1941: [Marines in Iceland, National Park Service](https://www.nps.gov/parkhistory/online_books/wapa/extContent/usmc/pcn-190-003118-00/sec1a.htm), [Reuben James, National Archives](https://www.archives.gov/exhibits/a_people_at_war/prelude_to_war/uss_reuben_james.html) and [uboat.net](https://uboat.net/allies/warships/ship/2341.html), [Robin Moor, U-69 war diary](https://www.uboatarchive.net/U-69/KTB69-3.htm)
