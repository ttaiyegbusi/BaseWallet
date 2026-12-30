import type { Guide, GuideCode } from "../types";

/**
 * Sample suggestions. The places are real, but the stays are made up and so are
 * their prices. Replace this file when the real AI plans the trips.
 */
export const GUIDES: Record<GuideCode, Guide> = {
  RAK: {
    welcome: "Souks, riads and mint tea on a rooftop.",
    picture: "/destinations/marrakech.webp",
    pictureAlt: "Drawing of a minaret, city walls and a pool in Marrakech",
    stays: [
      {
        name: "Riad in the medina",
        note: "Courtyard rooms a short walk from Jemaa el-Fnaa",
        perNight: 145_000,
      },
      {
        name: "Garden hotel in Hivernage",
        note: "A pool and quiet streets near the old town",
        perNight: 210_000,
      },
      {
        name: "Guesthouse in Gueliz",
        note: "Simple rooms in the new town, close to cafés",
        perNight: 85_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Bahia Palace",
          note: "Painted ceilings and tiled courtyards. Go early, before the groups.",
          like: "culture",
        },
        {
          name: "Jardin Majorelle",
          note: "Cobalt blue walls and a garden full of cacti. Book a time first.",
          like: "nature",
        },
        {
          name: "Ourika Valley",
          note: "A half day in the Atlas Mountains, with a walk to the waterfalls.",
          like: "nature",
        },
        {
          name: "Ben Youssef Madrasa",
          note: "An old college with carved cedar and one of the finest courtyards in the city.",
          like: "culture",
        },
        {
          name: "Moroccan cooking class",
          note: "Shop for spices, then cook a tagine and eat it for lunch.",
          like: "food",
        },
      ],
      afternoon: [
        {
          name: "Souks of the medina",
          note: "Leather, lamps and rugs. Agree on a price before you buy.",
          like: "shopping",
        },
        {
          name: "Saadian Tombs and the Kasbah",
          note: "Marble tombs that were walled up for centuries, then coffee nearby.",
          like: "culture",
        },
        {
          name: "Traditional hammam",
          note: "Steam, black soap and a scrub to rest your legs.",
          like: "relaxing",
        },
        {
          name: "Le Jardin Secret",
          note: "A restored palace garden, hidden behind the busiest lanes.",
          like: "nature",
        },
        {
          name: "Sidi Ghanem design shops",
          note: "Ceramics, candles and textiles from local makers.",
          like: "shopping",
        },
      ],
      evening: [
        {
          name: "Dinner at Jemaa el-Fnaa",
          note: "Food stalls, music and storytellers on the main square.",
          like: "food",
        },
        {
          name: "Sunset in the Agafay desert",
          note: "Rocky desert under an hour away, with dinner in a camp.",
          like: "nature",
        },
        {
          name: "Rooftop dinner in the medina",
          note: "Tagine and mint tea with a view of the Koutoubia minaret.",
          like: "food",
        },
        {
          name: "Koutoubia gardens at dusk",
          note: "An easy walk between palms and roses as the lights come on.",
          like: "relaxing",
        },
        {
          name: "Live Gnawa music",
          note: "Hypnotic rhythms in a café in the old town.",
          like: "culture",
        },
      ],
    },
  },
  CMN: {
    welcome: "Ocean air, white streets and very good seafood.",
    picture: "/destinations/casablanca.webp",
    pictureAlt: "Drawing of a mosque with a tall minaret by the sea",
    stays: [
      {
        name: "Hotel in the Art Deco centre",
        note: "Close to the tram and the central market",
        perNight: 120_000,
      },
      {
        name: "Seaside hotel on the Corniche",
        note: "Rooms facing the Atlantic in Ain Diab",
        perNight: 205_000,
      },
      {
        name: "Apartment in Maârif",
        note: "A kitchen of your own near shops and cafés",
        perNight: 90_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Hassan II Mosque",
          note: "One of the largest mosques in the world, right on the ocean. Join a guided visit.",
          like: "culture",
        },
        {
          name: "Central Market",
          note: "Pick your fish and have it cooked at the stalls next door.",
          like: "food",
        },
        {
          name: "Day out in Rabat",
          note: "Take the train to the capital for its kasbah and Hassan Tower.",
          like: "culture",
        },
        {
          name: "Arab League Park",
          note: "Long rows of palms beside the white Sacré-Cœur church.",
          like: "nature",
        },
        {
          name: "Surf lesson at Ain Diab",
          note: "Gentle waves for a first try.",
          like: "nature",
        },
      ],
      afternoon: [
        {
          name: "Quartier Habous",
          note: "Olives, pastries and crafts under quiet stone arches.",
          like: "shopping",
        },
        {
          name: "Art Deco walk",
          note: "Grand 1930s fronts around Mohammed V Boulevard.",
          like: "culture",
        },
        {
          name: "Beach time at Ain Diab",
          note: "A wide sandy beach with cafés along it.",
          like: "relaxing",
        },
        {
          name: "Old Medina",
          note: "Small lanes and everyday shopping by the port.",
          like: "shopping",
        },
        {
          name: "Villa des Arts",
          note: "Moroccan art in a 1930s villa with a garden.",
          like: "culture",
        },
      ],
      evening: [
        {
          name: "Sunset on the Corniche",
          note: "Walk by the sea, then choose a terrace for dinner.",
          like: "relaxing",
        },
        {
          name: "Seafood by the port",
          note: "Grilled fish and oysters from the coast.",
          like: "food",
        },
        {
          name: "Moroccan dinner in Habous",
          note: "Pastilla or couscous, with mint tea to finish.",
          like: "food",
        },
        {
          name: "Morocco Mall",
          note: "Late shopping and an aquarium by the ocean.",
          like: "shopping",
        },
        {
          name: "Live jazz in the centre",
          note: "A calm last evening out.",
          like: "culture",
        },
      ],
    },
  },
  LHR: {
    welcome: "Museums, markets and a park around every corner.",
    picture: "/destinations/london.webp",
    pictureAlt: "Drawing of Big Ben and Tower Bridge by the Thames",
    stays: [
      {
        name: "Hotel on the South Bank",
        note: "Walk to the river, the theatres and Westminster",
        perNight: 390_000,
      },
      {
        name: "Townhouse in Bloomsbury",
        note: "A quiet street near the British Museum",
        perNight: 310_000,
      },
      {
        name: "Budget rooms in Shoreditch",
        note: "Small and clean, close to food and nightlife",
        perNight: 195_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Westminster and Big Ben",
          note: "See Parliament and the Abbey, then walk through St James's Park.",
          like: "culture",
        },
        {
          name: "Tower of London",
          note: "Nine centuries of history and the Crown Jewels.",
          like: "culture",
        },
        {
          name: "Borough Market",
          note: "Bread, cheese and hot lunches from all over the world.",
          like: "food",
        },
        {
          name: "Kew Gardens",
          note: "Glasshouses and tree-top paths by the river.",
          like: "nature",
        },
        {
          name: "Hyde Park",
          note: "A slow walk around the Serpentine.",
          like: "relaxing",
        },
      ],
      afternoon: [
        {
          name: "British Museum",
          note: "Choose two or three rooms. It is far too big for one visit.",
          like: "culture",
        },
        {
          name: "Covent Garden and Soho",
          note: "Street performers, small shops and plenty of coffee.",
          like: "shopping",
        },
        {
          name: "Tate Modern and the South Bank",
          note: "Modern art, then a walk along the Thames.",
          like: "culture",
        },
        {
          name: "Oxford Street and Carnaby",
          note: "Big shops first, then smaller ones behind them.",
          like: "shopping",
        },
        {
          name: "Greenwich",
          note: "Go by riverboat and climb the hill for the view.",
          like: "nature",
        },
      ],
      evening: [
        {
          name: "West End show",
          note: "A musical or a play. Book early for the best seats.",
          like: "culture",
        },
        {
          name: "Dinner in Peckham",
          note: "Jollof, suya and more in a lively part of south London.",
          like: "food",
        },
        {
          name: "Sunset at Primrose Hill",
          note: "A simple picnic with the whole skyline in front of you.",
          like: "relaxing",
        },
        {
          name: "Curry on Brick Lane",
          note: "Dinner among street art and vintage shops.",
          like: "food",
        },
        {
          name: "Tower Bridge by night",
          note: "Walk across when it is lit up.",
          like: "culture",
        },
      ],
    },
  },
  DXB: {
    welcome: "Tall towers, warm sea and the desert close by.",
    picture: "/destinations/dubai.webp",
    pictureAlt: "Drawing of a sail-shaped hotel, towers and a boat in Dubai",
    stays: [
      {
        name: "Hotel in Downtown Dubai",
        note: "Walk to the Burj Khalifa and the fountains",
        perNight: 320_000,
      },
      {
        name: "Beach hotel at JBR",
        note: "On the sand, with restaurants outside the door",
        perNight: 365_000,
      },
      {
        name: "Rooms in Al Seef",
        note: "By the Creek, near the old markets",
        perNight: 170_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Burj Khalifa",
          note: "See the city from the tallest building in the world. Mornings are clearer.",
          like: "culture",
        },
        {
          name: "Al Fahidi old quarter",
          note: "Wind towers and small museums, then an abra boat over the Creek.",
          like: "culture",
        },
        {
          name: "Kite Beach",
          note: "Soft sand, warm water and good coffee stands.",
          like: "relaxing",
        },
        {
          name: "Hatta mountains",
          note: "A drive to a blue lake between rocky hills, with kayaks to hire.",
          like: "nature",
        },
        {
          name: "Emirati breakfast",
          note: "Try balaleet, dates and karak tea in the old town.",
          like: "food",
        },
      ],
      afternoon: [
        {
          name: "Dubai Mall",
          note: "Shops, an aquarium and somewhere cool in the heat.",
          like: "shopping",
        },
        {
          name: "Gold and Spice Souks",
          note: "Bright windows and sacks of saffron in Deira.",
          like: "shopping",
        },
        {
          name: "Museum of the Future",
          note: "A ring-shaped building with ideas about life to come.",
          like: "culture",
        },
        {
          name: "Dubai Marina walk",
          note: "Follow the water between the towers.",
          like: "relaxing",
        },
        {
          name: "Ras Al Khor",
          note: "Watch flamingos with the skyline behind them.",
          like: "nature",
        },
      ],
      evening: [
        {
          name: "Dubai Fountain",
          note: "The water show, then dinner by the lake.",
          like: "relaxing",
        },
        {
          name: "Desert drive and dinner",
          note: "Dunes at sunset and a grill under the stars.",
          like: "nature",
        },
        {
          name: "Dhow dinner on the Creek",
          note: "Eat on a wooden boat as the old city goes by.",
          like: "food",
        },
        {
          name: "Street food in Deira",
          note: "Shawarma, biryani and fresh juice.",
          like: "food",
        },
        {
          name: "Souk Madinat Jumeirah",
          note: "Small shops and canals with a view of the Burj Al Arab.",
          like: "shopping",
        },
      ],
    },
  },
  ACC: {
    welcome: "Beaches, highlife and the great jollof debate.",
    picture: "/destinations/accra.webp",
    pictureAlt: "Drawing of fishing boats and a lighthouse on a beach in Accra",
    stays: [
      {
        name: "Boutique hotel in Osu",
        note: "Near restaurants, bars and Oxford Street",
        perNight: 135_000,
      },
      {
        name: "Beach hotel in Labadi",
        note: "Gardens and a pool next to the sea",
        perNight: 240_000,
      },
      {
        name: "Guesthouse in East Legon",
        note: "A calm area with good cafés",
        perNight: 80_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Kwame Nkrumah Memorial Park",
          note: "The story of Ghana's first president and independence.",
          like: "culture",
        },
        {
          name: "Jamestown walk",
          note: "The lighthouse, fishing harbour and murals with a local guide.",
          like: "culture",
        },
        {
          name: "Shai Hills",
          note: "Baboons, caves and wide views about an hour away.",
          like: "nature",
        },
        {
          name: "Aburi Botanical Gardens",
          note: "Cool air and tall trees in the hills.",
          like: "nature",
        },
        {
          name: "Waakye breakfast",
          note: "Rice and beans with all the extras, from a busy street stand.",
          like: "food",
        },
      ],
      afternoon: [
        {
          name: "Makola Market",
          note: "Fabric, beads and everything else. Bring small notes.",
          like: "shopping",
        },
        {
          name: "Arts Centre crafts",
          note: "Kente, carvings and drums. Bargaining is expected.",
          like: "shopping",
        },
        {
          name: "Labadi Beach",
          note: "Sand, music and grilled food by the water.",
          like: "relaxing",
        },
        {
          name: "W.E.B. Du Bois Centre",
          note: "The home and library of the writer and activist.",
          like: "culture",
        },
        {
          name: "Galleries in Accra",
          note: "New work by Ghanaian artists.",
          like: "culture",
        },
      ],
      evening: [
        {
          name: "Dinner in Osu",
          note: "Try the jollof, then decide which country wins.",
          like: "food",
        },
        {
          name: "Live highlife",
          note: "A band and a dance floor.",
          like: "culture",
        },
        {
          name: "Kelewele and grilled tilapia",
          note: "Spicy plantain and fish with banku.",
          like: "food",
        },
        {
          name: "Sunset by the sea",
          note: "A quiet drink on the coast.",
          like: "relaxing",
        },
        {
          name: "Rooftop in Airport City",
          note: "City lights before you head home.",
          like: "relaxing",
        },
      ],
    },
  },
  NBO: {
    welcome: "Lions in the morning and nyama choma at night.",
    picture: "/destinations/nairobi.webp",
    pictureAlt: "Drawing of a giraffe and acacia trees in front of Nairobi",
    stays: [
      {
        name: "Garden lodge in Karen",
        note: "Green and quiet, near the Giraffe Centre",
        perNight: 230_000,
      },
      {
        name: "Hotel in Westlands",
        note: "Close to restaurants and malls",
        perNight: 165_000,
      },
      {
        name: "Guesthouse in Kilimani",
        note: "Simple rooms in the middle of town",
        perNight: 75_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Nairobi National Park",
          note: "A game drive with the skyline behind the animals. Go at sunrise.",
          like: "nature",
        },
        {
          name: "Sheldrick elephant nursery",
          note: "See orphaned elephants at feeding time. Book first.",
          like: "nature",
        },
        {
          name: "Nairobi National Museum",
          note: "Early humans, birds and Kenyan art.",
          like: "culture",
        },
        {
          name: "Lake Naivasha",
          note: "A day in the Rift Valley with a boat trip past hippos.",
          like: "nature",
        },
        {
          name: "Coffee farm visit",
          note: "Follow the beans from the tree to the cup.",
          like: "food",
        },
      ],
      afternoon: [
        {
          name: "Giraffe Centre",
          note: "Feed the giraffes from a raised platform.",
          like: "nature",
        },
        {
          name: "Karen Blixen Museum",
          note: "The farmhouse from Out of Africa, below the Ngong Hills.",
          like: "culture",
        },
        {
          name: "Maasai Market",
          note: "Beads, baskets and fabric. It moves around, so check where it is.",
          like: "shopping",
        },
        {
          name: "Karura Forest",
          note: "Shaded paths, a waterfall and caves inside the city.",
          like: "relaxing",
        },
        {
          name: "Kazuri Beads",
          note: "See ceramic beads made by hand, then visit the shop.",
          like: "shopping",
        },
      ],
      evening: [
        {
          name: "Nyama choma dinner",
          note: "Grilled meat with ugali and kachumbari.",
          like: "food",
        },
        {
          name: "Dinner in Westlands",
          note: "Kenyan, Indian and Ethiopian food in one area.",
          like: "food",
        },
        {
          name: "Sunset at the Ngong Hills",
          note: "Wind turbines and wide Rift Valley views.",
          like: "nature",
        },
        {
          name: "Swahili dinner",
          note: "Coconut fish, pilau and chapati from the coast.",
          like: "food",
        },
        {
          name: "Live music night",
          note: "Benga and Afropop with a local crowd.",
          like: "culture",
        },
      ],
    },
  },
  ZNZ: {
    welcome: "White sand, spice farms and Stone Town.",
    picture: "/destinations/zanzibar.webp",
    pictureAlt: "Drawing of a sailing dhow and a white palace in Zanzibar",
    stays: [
      {
        name: "Old house in Stone Town",
        note: "Carved doors and a rooftop near the seafront",
        perNight: 125_000,
      },
      {
        name: "Beach bungalow in Nungwi",
        note: "Good for swimming at any time of day",
        perNight: 220_000,
      },
      {
        name: "Small lodge in Paje",
        note: "Palms, hammocks and a long white beach",
        perNight: 150_000,
      },
    ],
    activities: {
      morning: [
        {
          name: "Stone Town walk",
          note: "Carved doors, narrow lanes and the Old Fort.",
          like: "culture",
        },
        {
          name: "Spice farm tour",
          note: "Smell cloves and vanilla, then taste the fruit.",
          like: "food",
        },
        {
          name: "Snorkelling off Mnemba",
          note: "Clear water and bright fish by boat.",
          like: "nature",
        },
        {
          name: "Jozani Forest",
          note: "Red colobus monkeys that live only on this island.",
          like: "nature",
        },
        {
          name: "Prison Island",
          note: "Giant tortoises, a short boat ride from town.",
          like: "nature",
        },
      ],
      afternoon: [
        {
          name: "Nungwi Beach",
          note: "Swim and do very little.",
          like: "relaxing",
        },
        {
          name: "Darajani Market",
          note: "Spices, fruit and fabric in the middle of town.",
          like: "shopping",
        },
        {
          name: "Old Slave Market memorial",
          note: "A moving visit to an important part of the island's past.",
          like: "culture",
        },
        {
          name: "Paje Beach",
          note: "Watch the kitesurfers or try a lesson.",
          like: "relaxing",
        },
        {
          name: "Craft shops on Gizenga Street",
          note: "Kangas, carvings and Tingatinga paintings.",
          like: "shopping",
        },
      ],
      evening: [
        {
          name: "Forodhani night market",
          note: "Zanzibar pizza and grilled seafood on the waterfront.",
          like: "food",
        },
        {
          name: "Sunset dhow trip",
          note: "Sail along the coast as the sky changes.",
          like: "relaxing",
        },
        {
          name: "Rooftop Swahili dinner",
          note: "Coconut curry above the roofs of Stone Town.",
          like: "food",
        },
        {
          name: "Taarab music",
          note: "The sound of the Swahili coast, live.",
          like: "culture",
        },
        {
          name: "Dinner on the beach",
          note: "Grilled fish with your feet in the sand.",
          like: "food",
        },
      ],
    },
  },
};

export const isGuideCode = (code: string): code is GuideCode =>
  Object.hasOwn(GUIDES, code);
