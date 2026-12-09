/* ═══════════════════════════════════════════════════════════
   THE LEGENDS MUSEUM — legends.js
   All museum content lives here. To add or edit a legend, change
   this file only: the hallway, plaques and viewer build themselves.

   Fields
   • name / years / field      shown on the plaque and in the viewer
   • tagline                   short description on the plaque (keep ≤ 70 characters)
   • legacy                    one-line legacy on the plaque (keep ≤ 45 characters)
   • image                     path to a photo (optional — an elegant illustrated
                               portrait is shown until the photo exists)
   • credit                    photo credit (optional, shown in the viewer)
   • palette                   two colours for the illustrated placeholder
   • bio / achievements / facts   shown in the viewer

   Photos: save them in assets/legends/ using the file names below. Use images
   you have the right to use (for example Wikimedia Commons, and keep the
   credit line). Around 600 × 800 px, under 150 KB each, works best.
   ═══════════════════════════════════════════════════════════ */
window.LEGENDS = [
  {
    id: 'mandela',
    name: 'Nelson Mandela',
    years: '1918 – 2013',
    field: 'History · Leadership',
    tagline: 'Freedom fighter and South Africa’s first democratic president.',
    legacy: 'Forgiveness as the foundation of a nation.',
    image: 'assets/legends/mandela.jpg',
    credit: '',
    palette: ['#6b5632', '#1c150d'],
    initials: 'NM',
    bio: [
      'Rolihlahla Mandela was born on 18 July 1918 in Mvezo, in what is now South Africa’s Eastern Cape. He trained as a lawyer, joined the African National Congress in 1944 and became one of the leading figures in the resistance to apartheid.',
      'After the Rivonia Trial in 1964 he was sentenced to life imprisonment and spent 27 years behind bars, much of it on Robben Island. Released on 11 February 1990, he helped negotiate the end of apartheid and in 1994 became the country’s first democratically elected president, serving until 1999.'
    ],
    achievements: [
      'Awarded the Nobel Peace Prize in 1993, shared with F. W. de Klerk',
      'Elected president in South Africa’s first democratic election, 1994',
      'Led a government that set up the Truth and Reconciliation Commission in 1995',
      'Saw the country’s new constitution signed into law in 1996'
    ],
    facts: [
      'A teacher gave him the English name “Nelson” on his first day of school.',
      'He wore a Springbok rugby jersey when he handed the 1995 Rugby World Cup to captain François Pienaar.',
      'The United Nations marks 18 July, his birthday, as Nelson Mandela International Day.'
    ]
  },
  {
    id: 'makeba',
    name: 'Miriam Makeba',
    years: '1932 – 2008',
    field: 'Music · Activism',
    tagline: '“Mama Africa”, the voice that carried a nation into exile.',
    legacy: 'Song as a weapon against apartheid.',
    image: 'assets/legends/makeba.jpg',
    credit: '',
    palette: ['#7a3d2b', '#1d0f0b'],
    initials: 'MM',
    bio: [
      'Born in Johannesburg on 4 March 1932, Zenzile Miriam Makeba rose to fame with South African groups before reaching audiences around the world. Her voice, rooted in the sounds of southern Africa and blended with jazz, earned her the name “Mama Africa”.',
      'After appearing in the anti-apartheid film Come Back, Africa in 1959, she was unable to return home when South Africa revoked her passport in 1960. She spent more than three decades in exile, told the United Nations about apartheid in 1963, and finally came home in 1990 after Nelson Mandela’s release.'
    ],
    achievements: [
      'Shared a Grammy Award in 1966 for An Evening with Belafonte/Makeba, with Harry Belafonte',
      'Took African music to a global audience with songs like “Pata Pata” and “The Click Song”',
      'Addressed the United Nations on apartheid in 1963',
      'Won the Polar Music Prize in 2001'
    ],
    facts: [
      '“Pata Pata” was first recorded in the 1950s and became a worldwide hit in 1967.',
      'She was named a Goodwill Ambassador by the UN Food and Agriculture Organization in 1999.',
      'She died in 2008, shortly after performing at a concert in Italy in support of the writer Roberto Saviano.'
    ]
  },
  {
    id: 'ali',
    name: 'Muhammad Ali',
    years: '1942 – 2016',
    field: 'Sport · Activism',
    tagline: 'Three-time heavyweight champion who stood by his principles.',
    legacy: 'Greatness inside and outside the ring.',
    image: 'assets/legends/ali.jpg',
    credit: '',
    palette: ['#7b2d2d', '#1b0c0c'],
    initials: 'MA',
    bio: [
      'Born Cassius Marcellus Clay Jr. in Louisville, Kentucky, on 17 January 1942, he won Olympic gold as a light-heavyweight in Rome in 1960 and stunned the boxing world by beating Sonny Liston for the heavyweight title in 1964. Soon afterwards he announced his conversion to Islam and took the name Muhammad Ali.',
      'In 1967 he refused induction into the U.S. Army, citing his religious beliefs. He was stripped of his title and barred from boxing for years, until the Supreme Court overturned his conviction in 1971. He won the title back by beating George Foreman in Kinshasa in 1974, and won it a third time in 1978, the first man to do so.'
    ],
    achievements: [
      'Olympic light-heavyweight gold medallist, Rome 1960',
      'World heavyweight champion three times (1964, 1974 and 1978)',
      'Won the “Rumble in the Jungle” (1974) and the “Thrilla in Manila” (1975)',
      'Awarded the Presidential Medal of Freedom in 2005'
    ],
    facts: [
      'He lit the Olympic cauldron at the 1996 Games in Atlanta.',
      'His line “Float like a butterfly, sting like a bee” is among the most quoted in sport.',
      'He was diagnosed with Parkinson’s syndrome in 1984 and remained a public figure for decades.'
    ]
  },
  {
    id: 'pele',
    name: 'Pelé',
    years: '1940 – 2022',
    field: 'Sport · Football',
    tagline: 'The King of Football and a three-time World Cup winner.',
    legacy: 'He made the world fall in love with the game.',
    image: 'assets/legends/pele.jpg',
    credit: '',
    palette: ['#2f6a3f', '#0c1a10'],
    initials: 'P',
    bio: [
      'Edson Arantes do Nascimento was born on 23 October 1940 in Três Corações, Brazil, and became “Pelé” to the world. He joined Santos as a teenager and was a World Cup winner at just 17, scoring twice in the 1958 final against Sweden.',
      'He won the World Cup again in 1962 and 1970, the only player to win it three times, and scored 77 goals in 92 matches for Brazil. After retiring in 1977 he became a global ambassador for the sport.'
    ],
    achievements: [
      'Three-time World Cup winner (1958, 1962 and 1970)',
      '77 goals in 92 appearances for Brazil',
      'Led Santos to the Copa Libertadores and the Intercontinental Cup in 1962 and 1963',
      'Named Athlete of the Century by the International Olympic Committee in 1999'
    ],
    facts: [
      'His career total, counting friendly matches, is often quoted at more than 1,200 goals.',
      'He ended his playing career in the United States with the New York Cosmos.',
      'At 17 he became the youngest scorer in a World Cup final.'
    ]
  },
  {
    id: 'davinci',
    name: 'Leonardo da Vinci',
    years: '1452 – 1519',
    field: 'Art · Science',
    tagline: 'Painter, inventor and the original Renaissance mind.',
    legacy: 'Curiosity without limits.',
    image: 'assets/legends/davinci.jpg',
    credit: '',
    palette: ['#6a5a2e', '#16120a'],
    initials: 'LV',
    bio: [
      'Leonardo di ser Piero da Vinci was born on 15 April 1452 near the town of Vinci in Tuscany. Trained in the Florentine workshop of Andrea del Verrocchio, he worked for patrons in Florence, Milan and later France.',
      'He is remembered for the Mona Lisa and The Last Supper, but his notebooks are filled with studies of anatomy, flight, water, engineering and light. He died at Amboise, France, on 2 May 1519, where King Francis I had invited him to live.'
    ],
    achievements: [
      'Painted the Mona Lisa, now in the Louvre in Paris',
      'Painted The Last Supper in the refectory of Santa Maria delle Grazie, Milan',
      'Drew the Vitruvian Man, a study of ideal human proportion',
      'Left thousands of pages of notes and sketches on science and invention'
    ],
    facts: [
      'He wrote much of his notebooks in mirror writing, from right to left.',
      'He studied the human body through dissection, producing some of the most accurate anatomical drawings of his time.',
      'He kept the Mona Lisa with him for years; it ended up in the French royal collection.'
    ]
  },
  {
    id: 'kahlo',
    name: 'Frida Kahlo',
    years: '1907 – 1954',
    field: 'Art · Culture',
    tagline: 'Painter who turned pain and identity into iconic self-portraits.',
    legacy: 'Courage worn on the canvas.',
    image: 'assets/legends/kahlo.jpg',
    credit: '',
    palette: ['#2f6b61', '#0b1b18'],
    initials: 'FK',
    bio: [
      'Born on 6 July 1907 in Coyoacán, Mexico City, Frida Kahlo had polio as a child and, at 18, was badly injured in a bus accident that left her in pain for the rest of her life. She began to paint while recovering.',
      'Her vivid, symbolic paintings, many of them self-portraits, explore identity, the body, love and Mexican culture. She married the muralist Diego Rivera in 1929. Her only solo exhibition in Mexico during her lifetime opened in 1953, a year before she died at her family home, the Casa Azul.'
    ],
    achievements: [
      'The Louvre bought her painting The Frame in 1939',
      'Painted The Two Fridas (1939) and The Broken Column (1944), now icons of modern art',
      'Her home, the Casa Azul, is now a museum in Mexico City',
      'Inspired generations of artists with her blend of folk art, symbolism and personal history'
    ],
    facts: [
      'She often gave 1910, the year of the Mexican Revolution, as her birth year, though she was born in 1907.',
      'She is often quoted as saying she painted herself because she was the subject she knew best.',
      'Many of her paintings are self-portraits, filled with plants, animals and symbols.'
    ]
  },
  {
    id: 'marley',
    name: 'Bob Marley',
    years: '1945 – 1981',
    field: 'Music · Culture',
    tagline: 'Reggae’s global voice for unity, resistance and hope.',
    legacy: 'One love, carried far beyond Jamaica.',
    image: 'assets/legends/marley.jpg',
    credit: '',
    palette: ['#5e6a1f', '#141808'],
    initials: 'BM',
    bio: [
      'Robert Nesta Marley was born on 6 February 1945 in Nine Mile, Jamaica. In the 1960s he formed The Wailers, and through the 1970s his songs of love, struggle and unity carried reggae from Kingston to every continent.',
      'In 1976 he survived a shooting at his home and performed days later at the Smile Jamaica concert. In 1978 he brought Jamaica’s rival political leaders on stage together at the One Love Peace Concert. He died of cancer on 11 May 1981, aged 36.'
    ],
    achievements: [
      'Albums including Catch a Fire, Exodus and Uprising',
      'Exodus was named Album of the Century by TIME magazine in 1999',
      'Received a Grammy Lifetime Achievement Award in 2001',
      'Awarded Jamaica’s Order of Merit in 1981'
    ],
    facts: [
      'He performed at Zimbabwe’s independence celebrations in April 1980.',
      'At the 1978 One Love Peace Concert he joined the hands of Michael Manley and Edward Seaga on stage.',
      'Songs such as “Redemption Song” and “Three Little Birds” are still sung around the world.'
    ]
  },
  {
    id: 'einstein',
    name: 'Albert Einstein',
    years: '1879 – 1955',
    field: 'Science · Ideas',
    tagline: 'Physicist whose ideas reshaped our view of the universe.',
    legacy: 'Imagination as a scientific tool.',
    image: 'assets/legends/einstein.jpg',
    credit: '',
    palette: ['#3f4f78', '#0d111c'],
    initials: 'AE',
    bio: [
      'Albert Einstein was born on 14 March 1879 in Ulm, Germany. In 1905, while working at the patent office in Bern, he published four groundbreaking papers that transformed physics, including his special theory of relativity and the equation E = mc².',
      'He completed the general theory of relativity in 1915 and won the 1921 Nobel Prize in Physics for his explanation of the photoelectric effect. He left Germany in 1933, settled in Princeton, New Jersey, and spent his later years working for peace and scientific cooperation.'
    ],
    achievements: [
      'Nobel Prize in Physics, 1921',
      'Special relativity (1905) and general relativity (1915)',
      'Predicted that gravity bends light, confirmed during the solar eclipse of 1919',
      'Named TIME’s Person of the Century in 1999'
    ],
    facts: [
      'He was offered the presidency of Israel in 1952 and declined.',
      'He played the violin throughout his life.',
      'His 1905 output is often called his “miracle year”, or annus mirabilis.'
    ]
  },
  {
    id: 'angelou',
    name: 'Maya Angelou',
    years: '1928 – 2014',
    field: 'Literature · Civil Rights',
    tagline: 'Poet, memoirist and one of the great voices of her century.',
    legacy: 'Rising, again and again, through words.',
    image: 'assets/legends/angelou.jpg',
    credit: '',
    palette: ['#7a5a2a', '#1a1208'],
    initials: 'MA',
    bio: [
      'Born Marguerite Johnson on 4 April 1928 in St. Louis, Missouri, Maya Angelou lived many lives: dancer, singer, journalist, teacher and activist, working alongside Martin Luther King Jr. and Malcolm X.',
      'Her 1969 memoir I Know Why the Caged Bird Sings made her a literary voice for millions and was the first of seven autobiographies. In 1993 she recited her poem “On the Pulse of Morning” at President Bill Clinton’s inauguration. She died on 28 May 2014.'
    ],
    achievements: [
      'Presidential Medal of Freedom (2010) and National Medal of Arts (2000)',
      'Three Grammy Awards for her spoken-word recordings',
      'Author of seven autobiographies and many books of poetry and essays',
      'The first poet to read at a presidential inauguration since Robert Frost in 1961'
    ],
    facts: [
      'She spoke several languages, including French, Spanish and Italian.',
      'She is reported to have been the first Black woman to work as a San Francisco cable car conductor.',
      '“Still I Rise” is among the most widely quoted poems of the twentieth century.'
    ]
  },
  {
    id: 'mozart',
    name: 'Wolfgang Amadeus Mozart',
    years: '1756 – 1791',
    field: 'Music · Classical',
    tagline: 'Child prodigy who composed some of the most loved music ever.',
    legacy: 'Melody that still feels effortless.',
    image: 'assets/legends/mozart.jpg',
    credit: '',
    palette: ['#6a2f4a', '#190b12'],
    initials: 'WM',
    bio: [
      'Born in Salzburg on 27 January 1756, Wolfgang Amadeus Mozart was playing and composing as a young child, and toured the royal courts of Europe from the age of six alongside his sister Nannerl.',
      'He settled in Vienna in 1781 and produced symphonies, concertos, chamber music and operas of extraordinary beauty, including The Marriage of Figaro, Don Giovanni and The Magic Flute. He died on 5 December 1791, aged 35, leaving his Requiem unfinished.'
    ],
    achievements: [
      'Composed more than 600 works in a life of just 35 years',
      'Operas including The Marriage of Figaro, Don Giovanni and The Magic Flute',
      'Symphonies such as No. 40 and No. 41 “Jupiter”, and 27 piano concertos',
      'Helped define the Classical style in Western music'
    ],
    facts: [
      'His works are catalogued with “K” numbers, after Ludwig von Köchel, who published the first catalogue in 1862.',
      'His Requiem was completed after his death by his student Franz Xaver Süssmayr.',
      'As a six-year-old he performed for Empress Maria Theresa in Vienna.'
    ]
  },
  {
    id: 'serena',
    name: 'Serena Williams',
    years: 'Born 1981',
    field: 'Sport · Tennis',
    tagline: '23 Grand Slam singles titles and a new standard for power.',
    legacy: 'She changed what is possible in tennis.',
    image: 'assets/legends/serena.jpg',
    credit: '',
    palette: ['#6a2f6b', '#170a17'],
    initials: 'SW',
    bio: [
      'Born on 26 September 1981 in Saginaw, Michigan, and raised in Compton, California, Serena Williams was coached from childhood by her father, Richard, alongside her sister Venus. She turned professional in 1995.',
      'Over a career of more than two decades she won 23 Grand Slam singles titles, the most by any player in the Open Era, plus four Olympic gold medals. She stepped away from professional tennis after the 2022 US Open.'
    ],
    achievements: [
      '23 Grand Slam singles titles, the most in the Open Era',
      'Four Olympic gold medals: doubles in 2000, 2008 and 2012, and singles in 2012',
      '14 Grand Slam doubles titles with her sister Venus',
      'Held the world No. 1 ranking for hundreds of weeks'
    ],
    facts: [
      'She won the 2017 Australian Open while about eight weeks pregnant.',
      'Holding all four major titles at once in 2002–03 became known as the “Serena Slam”.',
      'She and Venus grew up playing on public courts in Compton.'
    ]
  },
  {
    id: 'mlk',
    name: 'Martin Luther King Jr.',
    years: '1929 – 1968',
    field: 'History · Civil Rights',
    tagline: 'Minister who led the civil rights movement with nonviolence.',
    legacy: 'A dream that still sets the agenda.',
    image: 'assets/legends/mlk.jpg',
    credit: '',
    palette: ['#4a5a6b', '#0e1319'],
    initials: 'MK',
    bio: [
      'Born in Atlanta on 15 January 1929, Martin Luther King Jr. became a Baptist minister and, in 1955, rose to national prominence as a leader of the Montgomery Bus Boycott. Inspired by Gandhi and Christian ideas of justice, he committed the civil rights movement to nonviolent protest.',
      'On 28 August 1963 he delivered his “I Have a Dream” speech at the March on Washington. His campaigns helped lead to the Civil Rights Act of 1964 and the Voting Rights Act of 1965. He was assassinated in Memphis on 4 April 1968.'
    ],
    achievements: [
      'Nobel Peace Prize in 1964, at 35 the youngest recipient at that time',
      'Delivered “I Have a Dream” to a crowd of more than 200,000 people',
      'Wrote “Letter from Birmingham Jail” in 1963',
      'Posthumously awarded the Presidential Medal of Freedom (1977) and the Congressional Gold Medal (2003)'
    ],
    facts: [
      'He was only 26 when he led the Montgomery Bus Boycott.',
      'He earned a doctorate in systematic theology from Boston University in 1955.',
      'A U.S. federal holiday honours him on the third Monday of January, first observed in 1986.'
    ]
  }
];