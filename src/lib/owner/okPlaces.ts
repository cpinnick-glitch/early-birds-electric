// Every incorporated city and town in Oklahoma, "Name|County" (first county is the main one).
// Source: List of municipalities in Oklahoma (Wikipedia), fetched Dec 2026.
const RAW = `Oklahoma City|Oklahoma
Tulsa|Tulsa
Norman|Cleveland
Broken Arrow|Tulsa
Edmond|Oklahoma
Lawton|Comanche
Moore|Cleveland
Midwest City|Oklahoma
Enid|Garfield
Stillwater|Payne
Owasso|Tulsa
Bartlesville|Washington
Muskogee|Muskogee
Shawnee|Pottawatomie
Bixby|Tulsa
Jenks|Tulsa
Yukon|Canadian
Ardmore|Carter
Ponca City|Kay
Mustang|Canadian
Sapulpa|Creek
Duncan|Stephens
Del City|Oklahoma
Durant|Bryan
Claremore|Rogers
Bethany|Oklahoma
Sand Springs|Tulsa
El Reno|Canadian
Altus|Jackson
McAlester|Pittsburg
Tahlequah|Cherokee
Chickasha|Grady
Ada|Pontotoc
Newcastle|McClain
Glenpool|Tulsa
Miami|Ottawa
Guymon|Texas
Choctaw|Oklahoma
Weatherford|Custer
Woodward|Woodward
Guthrie|Logan
Elk City|Beckham
Okmulgee|Okmulgee
Coweta|Wagoner
Warr Acres|Oklahoma
Blanchard|McClain
Collinsville|Tulsa
Pryor Creek|Mayes
The Village|Oklahoma
Poteau|LeFlore
Piedmont|Canadian
Skiatook|Tulsa
Sallisaw|Sequoyah
Tuttle|Grady
Cushing|Payne
Wagoner|Wagoner
Clinton|Custer
Noble|Cleveland
Catoosa|Rogers
Grove|Delaware
Seminole|Seminole
Idabel|McCurtain
Purcell|McClain
Harrah|Oklahoma
Tecumseh|Pottawatomie
Pauls Valley|Garvin
Blackwell|Kay
Holdenville|Hughes
Verdigris|Rogers
Henryetta|Okmulgee
Anadarko|Caddo
Vinita|Craig
Lone Grove|Carter
Kingfisher|Kingfisher
Hugo|Choctaw
Alva|Woods
Hinton|Caddo
Sulphur|Murray
Sayre|Beckham
Pocola|LeFlore
McLoud|Pottawatomie
Marlow|Stephens
Perry|Noble
Slaughterville|Cleveland
Bristow|Creek
Broken Bow|McCurtain
Madill|Marshall
Roland|Sequoyah
Spencer|Oklahoma
Stilwell|Adair
Nichols Hills|Oklahoma
Fort Gibson|Muskogee
Elgin|Comanche
Nowata|Nowata
Goldsby|McClain
Dewey|Washington
Mannford|Creek
Muldrow|Sequoyah
Frederick|Tillman
Hobart|Kiowa
Perkins|Payne
Hominy|Osage
Bethel Acres|Pottawatomie
Cleveland|Pawnee
Jones|Oklahoma
Cache|Comanche
Calera|Bryan
Checotah|McIntosh
Tishomingo|Johnston
Okemah|Okfuskee
Heavener|LeFlore
Wewoka|Seminole
Tonkawa|Kay
Chandler|Lincoln
Atoka|Atoka
Pawhuska|Osage
Lindsay|Garvin
Marietta|Love
Eufaula|McIntosh
Stroud|Lincoln
Davis|Murray
Stigler|Haskell
New Cordell|Washita
Mangum|Greer
Fairview|Major
Watonga|Blaine
Drumright|Creek
Jay|Delaware
Prague|Lincoln
Walters|Cotton
Healdton|Carter
Nicoma Park|Oklahoma
Wilburton|Latimer
Kiefer|Creek
Commerce|Ottawa
Newkirk|Kay
Hennessey|Kingfisher
Spiro|LeFlore
Antlers|Pushmataha
Pink|Pottawatomie
Chouteau|Mayes
Union City|Canadian
Krebs|Pittsburg
Lexington|Cleveland
Chelsea|Rogers
Pawnee|Pawnee
Wynnewood|Garvin
Burns Flat|Washita
Inola|Rogers
Hartshorne|Pittsburg
Arkoma|LeFlore
Waurika|Jefferson
Hooker|Texas
Haskell|Muskogee
Coalgate|Coal
Langston|Logan
Luther|Oklahoma
Hollis|Harmon
Granite|Greer
Warner|Muskogee
Minco|Grady
Helena|Alfalfa
Kingston|Marshall
Cherokee|Alfalfa
Wilson|Carter
Stratford|Garvin
Westville|Adair
Byng|Pontotoc
Locust Grove|Mayes
Comanche|Stephens
Crescent|Logan
Vian|Sequoyah
Carnegie|Caddo
Dickson|Carter
Oologah|Rogers
Morris|Okmulgee
Waukomis|Garfield
Panama|LeFlore
Beaver|Beaver
Fletcher|Comanche
Konawa|Seminole
Sperry|Tulsa
Central High|Stephens
Snyder|Kiowa
Laverne|Harper
Okarche|Canadian
Shattuck|Ellis
Beggs|Okmulgee
Geronimo|Comanche
Thomas|Custer
Mooreland|Woodward
Wetumka|Hughes
Fairland|Ottawa
Salina|Mayes
Colbert|Bryan
Fairfax|Osage
Maysville|McClain
Boley|Okfuskee
Boise City|Cimarron
Caddo|Bryan
Yale|Payne
West Siloam Springs|Delaware
Wister|LeFlore
Okeene|Blaine
Kellyville|Creek
Forest Park|Oklahoma
Meeker|Lincoln
Rush Springs|Grady
Buffalo|Harper
Apache|Caddo
North Enid|Garfield
Shady Point|LeFlore
Gore|Sequoyah
Bray|Stephens
Geary|Canadian
Dibble|McClain
Mounds|Creek
Erick|Beckham
Barnsdall|Osage
Cashion|Kingfisher
Talihina|LeFlore
Goodwell|Texas
Oakland|Marshall
Medford|Grant
Hydro|Caddo
Pond Creek|Grant
Oilton|Creek
Grandfield|Tillman
Ringling|Jefferson
Maud|Pottawatomie
Davenport|Lincoln
Quinton|Pittsburg
Temple|Cotton
Texhoma|Texas
Tipton|Tillman
Quapaw|Ottawa
Ninnekah|Grady
Seiling|Dewey
Weleetka|Okfuskee
Valliant|McCurtain
Cyril|Caddo
Allen|Pontotoc
Washington|McClain
Dewar|Okmulgee
Sentinel|Washita
Colcord|Delaware
Kansas|Delaware
Afton|Ottawa
Elmore City|Garvin
Rock Island|LeFlore
Adair|Mayes
Cheyenne|Roger Mills
Empire City|Stephens
Mannsville|Johnston
Tyrone|Texas
Garber|Garfield
Copan|Washington
Mountain View|Kiowa
Morrison|Noble
Wellston|Lincoln
Blair|Jackson
Springer|Carter
Waynoka|Woods
Haileyville|Pittsburg
South Coffeyville|Nowata
Wayne|McClain
Ryan|Jefferson
Sterling|Comanche
Arapaho|Custer
Cole|McClain
Valley Brook|Oklahoma
Porter|Wagoner
Howe|LeFlore
Welch|Craig
Langley|Mayes
Roff|Pontotoc
Savanna|Pittsburg
Bokchito|Bryan
Earlsboro|Pottawatomie
Porum|Muskogee
Kiowa|Pittsburg
Wright City|McCurtain
Paoli|Garvin
Corn|Washita
Okay|Wagoner
Vici|Dewey
Boswell|Choctaw
Velma|Stephens
Billings|Noble
Carney|Lincoln
Clayton|Pushmataha
Winchester|Okmulgee
Ramona|Washington
Red Oak|Latimer
Lahoma|Garfield
Glencoe|Payne
Ketchum|Craig
Verden|Grady
Alex|Grady
Calumet|Canadian
Fort Cobb|Caddo
Wyandotte|Ottawa
Fort Towson|Choctaw
Hulbert|Cherokee
Canute|Washita
Arnett|Ellis
Medicine Park|Comanche
Covington|Garfield
Johnson|Pottawatomie
Ravia|Johnston
Hammon|Roger Mills
Drummond|Garfield
Olustee|Jackson
Westport|Pawnee
Amber|Grady
Canton|Blaine
Forgan|Beaver
Keota|Haskell
Foyil|Rogers
Ochelata|Washington
Binger|Caddo
Cedar Valley|Logan
Bernice|Delaware
Schulter|Okmulgee
Stringtown|Atoka
Achille|Bryan
Tushka|Atoka
Paden|Okfuskee
Cement|Caddo
Stonewall|Pontotoc
Depew|Creek
Dill City|Washita
Gage|Ellis
Dover|Kingfisher
Thackerville|Love
Chattanooga|Comanche
Bokoshe|LeFlore
Silo|Bryan
East Duke|Jackson
Ringwood|Major
Prue|Osage
Tryon|Lincoln
Leedey|Dewey
Wapanucka|Johnston
Wynona|Osage
Whitefield|Haskell
Asher|Pottawatomie
Custer City|Custer
McCurtain|Haskell
Carmen|Alfalfa
Lone Wolf|Kiowa
Spavinaw|Mayes
Ripley|Payne
Bowlegs|Seminole
Fort Coffee|LeFlore
Bridge Creek|Grady
Oktaha|Muskogee
Katie|Garvin
Tribbey|Pottawatomie
Webbers Falls|Muskogee
Coyle|Logan
Sportsmen Acres|Mayes
Sawyer|Choctaw
Vera|Washington
Tupelo|Coal
Cameron|LeFlore
Shidler|Osage
Dustin|Hughes
Kaw City|Kay
Optima|Texas
Agra|Lincoln
Bennington|Bryan
Fort Supply|Woodward
Fanshawe|LeFlore
Eldorado|Jackson
Mountain Park|Kiowa
Wanette|Pottawatomie
Calvin|Hughes
Wakita|Grant
Avant|Osage
Fargo|Ellis
Crowder|Pittsburg
Randlett|Cotton
North Miami|Ottawa
Jennings|Pawnee
Lamont|Grant
Mill Creek|Johnston
Eakly|Caddo
Kinta|Haskell
Haworth|McCurtain
Lenapah|Nowata
Lehigh|Coal
Rattan|Pushmataha
Terral|Jefferson
Cleo Springs|Major
Gracemont|Caddo
Watts|Adair
Taloga|Dewey
Delaware|Nowata
Indiahoma|Comanche
Ralston|Pawnee
Braggs|Muskogee
Oaks|Delaware
Talala|Rogers
Keyes|Cimarron
Gans|Sequoyah
Goltry|Alfalfa
Francis|Pontotoc
Milburn|Johnston
Roosevelt|Kiowa
Foster|Garvin
Red Rock|Noble
Kremlin|Garfield
Bluejacket|Craig
Mead|Bryan
Davidson|Tillman
Cromwell|Seminole
Mulhall|Logan
Disney|Mayes
Soper|Choctaw
Marshall|Logan
Alderson|Pittsburg
Millerton|McCurtain
Butler|Custer
Byars|McClain
Hardesty|Texas
Breckenridge|Garfield
Jet|Alfalfa
Meno|Major
Caney|Atoka
Pocasset|Grady
Stuart|Hughes
Dougherty|Murray
Ames|Major
Fitzhugh|Pontotoc
Nash|Grant
Marble City|Sequoyah
Bessie|Washita
Camargo|Dewey
Marland|Noble
Longdale|Blaine
Carter|Beckham
Freedom|Woods
Pittsburg|Pittsburg
Garvin|McCurtain
Osage|Osage
Warwick|Lincoln
Arcadia|Oklahoma
Big Cabin|Craig
Taft|Muskogee
Aline|Alfalfa
Castle|Okfuskee
Manitou|Tillman
Boynton|Muskogee
Cimarron City|Logan
Etowah|Cleveland
Braman|Kay
Gotebo|Kiowa
Kenefic|Bryan
Martha|Jackson
Gene Autry|Carter
Liberty|Tulsa
LeFlore|LeFlore
Tamaha|Haskell
Woodlawn Park|Oklahoma
Spaulding|Hughes
Slick|Creek
Indianola|Pittsburg
Canadian|Pittsburg
Hunter|Garfield
Cowlington|LeFlore
Orlando|Logan
Bearden|Okfuskee
Grayson|Okmulgee
Kemp|Bryan
Reydon|Roger Mills
Fairmont|Garfield
Peoria|Ottawa
Sharon|Woodward
Lawrence Creek|Creek
Phillips|Coal
Rocky|Washita
St. Louis|Pottawatomie
Carlton Landing|Pittsburg
Burbank|Osage
Norge|Grady
Lamar|Hughes
Sparks|Lincoln
Armstrong|Bryan
Bromide|Johnston
Burlington|Alfalfa
Tatums|Carter
Willow|Greer
Greenfield|Blaine
Cornish|Jefferson
Faxon|Comanche
Hallett|Pawnee
Summit|Muskogee
Tullahassee|Wagoner
Council Hill|Muskogee
Dacoma|Woods
Colony|Washita
Lookeba|Caddo
Hastings|Jefferson
Pensacola|Mayes
Rentiesville|McIntosh
Loco|Stephens
Hanna|McIntosh
Smithville|McCurtain
Foss|Washita
Sweetwater|Beckham
Redbird|Wagoner
Bridgeport|Caddo
Hitchcock|Blaine
Wann|Nowata
Wainwright|Muskogee
Gould|Harmon
Kendrick|Lincoln
Devol|Cotton
Gerty|Hughes
Horntown|Hughes
Addington|Jefferson
Manchester|Grant
New Alluwe|Nowata
Carrier|Garfield
Lake Aluma|Oklahoma
Centrahoma|Coal
Kildare|Kay
Hoffman|Okfuskee
Atwood|Hughes
Bradley|Grady
Terlton|Pawnee
Hickory|Murray
Grand Lake Towne|Mayes
Leon|Love
Lone Chimney|Pawnee
Sasakwa|Seminole
Deer Creek|Grant
Brooksville|Pottawatomie
Fair Oaks|Rogers
Headrick|Jackson
Hillsdale|Garfield
Blackburn|Pawnee
Loyal|Kingfisher
Oakwood|Dewey
Paradise Hill|Sequoyah
Maramec|Pawnee
Rosedale|McClain
Hendrix|Bryan
Lima|Seminole
Skedee|Pawnee
Strang|Mayes
Ratliff City|Carter
Elmer|Jackson
Erin Springs|Garvin
Hitchita|McIntosh
Albion|Pushmataha
Mutual|Woodward
Webb City|Osage
IXL|Okfuskee
Gate|Beaver
Douglas|Garfield
Smith Village|Oklahoma
Yeager|Hughes
Rosston|Harper
Oak Grove|Pawnee
Vernon|McIntosh
New Woodville|Marshall
Byron|Alfalfa
Texola|Beckham
Amorita|Alfalfa
Hollister|Tillman
Clearview|Okfuskee
Grainola|Osage
Moffett|Sequoyah
Ashland|Pittsburg
May|Harper
Strong City|Roger Mills
Putnam|Dewey
Fallis|Lincoln
Friendship|Jackson
Macomb|Pottawatomie
Sugden|Jefferson
Valley Park|Rogers
Stidham|McIntosh
Renfrow|Grant
Foraker|Osage
Meridian|Logan
Loveland|Tillman
Jefferson|Grant
Lambert|Alfalfa
Knowles|Beaver
Cooperton|Kiowa
Lotsee|Tulsa
Capron|Woods
Hoot Owl|Mayes
Mule Barn|Pawnee`;

export type Place = { name: string; county: string };

export const OK_PLACES: Place[] = RAW.split("\n").map((l) => {
  const [name, county] = l.split("|");
  return { name, county };
});

export const OK_COUNTIES: string[] = Array.from(new Set(OK_PLACES.map((p) => p.county))).sort();
