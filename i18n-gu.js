/* =========================================================
   VIDHIKA — Complete Bilingual Translation Engine (EN ↔ GU)
   When user switches to ગુજ, EVERY visible label, button,
   placeholder, table, dropdown, pillar, route, tour, plan,
   FAQ, review, tracker, footer & modal turns natural Gujarati.
   When user switches to EN, 100% original English restores.
   ========================================================= */

(function (global) {
  const PAGE_TITLES = {
    en: "VIDHIKA — Motor Insurance & Official Taxi Service",
    gu: "VIDHIKA — મોટર વીમો અને સત્તાવાર ટેક્સી સેવા",
  };

  // Exact text dictionary: English source string -> Natural Gujarati translation
  const EXACT = {
    // Header & Nav
    "Services": "સેવા",
    "Rates": "ભાવ",
    "Tours": "ટૂર",
    "Insurance": "વીમો",
    "Track": "ટ્રેક",
    "Contact": "સંપર્ક",
    "Book / Quote": "બુકિંગ / કોટ",

    // Hero
    "Two Services, One Trusted Name": "બે સેવાઓ, એક વિશ્વસનીય નામ",
    "Motor Insurance & Taxi Service, Made Simple.": "વાહન વીમો અને ટેક્સી સેવા, સરળ અને વિશ્વસનીય.",
    "Trusted car, bike & commercial taxi insurance advisory paired with our clean Swift Dzire & Ertiga AC taxis for airport rides, outstation trips & tours.":
      "કાર, બાઇક અને કોમર્શિયલ ટેક્સી વીમા માટે સાચી સલાહ — અને અમારી સ્વચ્છ AC Swift Dzire અને Ertiga ગાડીઓ સાથે એરપોર્ટ, આઉટસ્ટેશન અને ટૂર સેવા.",
    "Book Taxi Now": "ટેક્સી બુક કરો",
    "Get Insurance Quote": "વીમા કોટ મેળવો",
    "One Way": "વન વે",
    "Round Trip": "રાઉન્ડ ટ્રીપ",
    "Direct Booking": "સીધો સંપર્ક",
    "Call Now": "કૉલ કરો",

    // Booking Dock
    "Book a Taxi": "ટેક્સી બુકિંગ",
    "Insurance Quote": "વીમા કોટ",
    "Trip Type": "ટ્રીપનો પ્રકાર",
    "Vehicle": "ગાડી",
    "Pickup Location": "પિકઅપ સ્થળ",
    "Drop / Destination": "ડ્રોપ / ગંતવ્ય સ્થળ",
    "Pickup Date": "પિકઅપ તારીખ",
    "Pickup Time": "પિકઅપ સમય",
    "Distance (km)": "અંતર (km)",
    "Trip Days": "ટ્રીપના દિવસો",
    "Your Name": "તમારું નામ",
    "Mobile / WhatsApp": "મોબાઇલ / WhatsApp",
    "Promo Code (optional · try VIDHIKA10)": "પ્રોમો કોડ (વૈકલ્પિક · VIDHIKA10)",
    "Apply": "લાગુ કરો",
    "Est. Fare": "અંદાજિત ભાડું",
    "🌙 Night Charge (+₹2/km extra)": "🌙 નાઇટ ચાર્જ (+₹2/km વધારાના)",
    "Toll, parking, waiting & driver allowance extra.": "ટોલ, પાર્કિંગ, વેઇટિંગ અને ડ્રાઇવર ભથ્થું અલગથી.",
    "Confirm Booking Inquiry →": "બુકિંગ ઇન્ક્વાયરી મોકલો →",
    "Final fare confirmed based on booking details & applicable KM rate.": "અંતિમ ભાડું બુકિંગ વિગતો અને લાગુ KM દર મુજબ નક્કી થશે.",
    "Insurance Type": "વીમાનો પ્રકાર",
    "Policy Status": "પોલિસીની સ્થિતિ",
    "Vehicle No.": "વાહન નંબર",
    "Full Name": "પૂરું નામ",
    "We compare top motor insurers for the right cover at fair pricing.": "અમે ટોચની વીમા કંપનીઓની તુલના કરીને યોગ્ય કવર અને સારો ભાવ આપીએ છીએ.",
    "Get Best Quote →": "શ્રેષ્ઠ કોટ મેળવો →",

    // Select Options — Insurance
    "Car Insurance (New / Renewal)": "કાર વીમો (નવી / રિન્યુઅલ)",
    "Commercial Taxi / Cab Policy": "કોમર્શિયલ ટેક્સી / કેબ પોલિસી",
    "Bike / Two-Wheeler Insurance": "બાઇક / ટુ-વ્હીલર વીમો",
    "Claim Assistance / Support": "ક્લેમ સહાય / સપોર્ટ",
    "Policy Renewal": "પોલિસી રિન્યુઅલ",
    "New Policy": "નવી પોલિસી",
    "Expired Policy": "એક્સપાયર થયેલી પોલિસી",
    "Local (8 Hr / 80 km)": "લોકલ (8 કલાક / 80 km)",

    // Services / Pillars Section
    "Everything You Need to Drive Protected": "સુરક્ષિત મુસાફરી અને વીમા માટે બધું એક જ જગ્યાએ",
    "Direct, personal service from Pragnesh Sodhaparmar for both motor insurance and clean AC taxi travel.":
      "વાહન વીમા અને સ્વચ્છ AC ટેક્સી મુસાફરી બંને માટે Pragnesh Sodhaparmar ની સીધી અને વિશ્વસનીય સેવા.",
    "🛡️ VIDHIKA Insurance": "🛡️ VIDHIKA વીમા સેવા",
    "Smart Insurance Advisory": "સ્માર્ટ વીમા સલાહ",
    "Honest comparisons with zero confusing jargon. We stay with you during policy renewals, add-ons, and claims.":
      "સરળ ભાષામાં સાચી તુલના. પોલિસી રિન્યુઅલ, એડ-ઓન અને ક્લેમ સમયે અમે હંમેશા તમારી સાથે છીએ.",
    "Private Car, Bike & Commercial Taxi Cover": "પ્રાઇવેટ કાર, બાઇક અને કોમર્શિયલ ટેક્સી કવર",
    "Zero-Dep, Engine & Roadside Assistance Add-ons": "ઝીરો-ડેપ, એન્જિન અને રોડસાઇડ આસિસ્ટન્સ એડ-ઓન",
    "Third-Party, Comprehensive & Expired Policy Renewal": "થર્ડ-પાર્ટી, કોમ્પ્રિહેન્સિવ અને એક્સપાયર પોલિસી રિન્યુઅલ",
    "Direct Claim & Renewal Reminder Support": "સીધો ક્લેમ અને રિન્યુઅલ રિમાઇન્ડર સપોર્ટ",
    "Compare Plans": "પ્લાન સરખાવો",
    "Request Quote": "કોટ મેળવો",

    "🚕 VIDHIKA Tour & Travel": "🚕 VIDHIKA ટૂર & ટ્રાવેલ",
    "Taxi Service & Holiday Tours": "ટેક્સી સેવા અને હોલિડે ટૂર",
    "Safe, comfortable & reliable AC cab service for city rides, airport drops/pickups, and family outstation tours.":
      "શહેરની રાઇડ, એરપોર્ટ ડ્રોપ/પિકઅપ અને ફેમિલી આઉટસ્ટેશન ટૂર માટે સુરક્ષિત અને આરામદાયક AC કેબ સેવા.",
    "Swift Dzire (4+1): ₹20/km One Way · ₹18/km Round Trip": "Swift Dzire (4+1): ₹20/km વન વે · ₹18/km રાઉન્ડ ટ્રીપ",
    "Ertiga MPV (6+1): ₹22/km One Way · ₹20/km Round Trip": "Ertiga MPV (6+1): ₹22/km વન વે · ₹20/km રાઉન્ડ ટ્રીપ",
    "Airport Drop ₹35/₹37 · Pickup ₹45/₹47 (per km)": "એરપોર્ટ ડ્રોપ ₹35/₹37 · પિકઅપ ₹45/₹47 (પ્રતિ km)",
    "Gujarat Darshan & Rajasthan Holiday Packages": "ગુજરાત દર્શન અને રાજસ્થાન હોલિડે પેકેજ",
    "View Packages": "પેકેજ જુઓ",
    "Book a Cab": "કેબ બુક કરો",

    // Official Rate Card
    "Official Rate Card": "સત્તાવાર ભાવ પત્રક",
    "Transparent Per-KM Taxi Rates": "સ્પષ્ટ અને પારદર્શક પ્રતિ-KM ટેક્સી ભાવ",
    "No hidden surprises — clear rates for one-way, round-trip & airport transfers.":
      "કોઈ છુપા ચાર્જ નહીં — વન-વે, રાઉન્ડ-ટ્રીપ અને એરપોર્ટ માટે સીધા સ્પષ્ટ ભાવ.",
    "VIDHIKA TOUR & TRAVEL — Official Taxi Rate Card": "VIDHIKA ટૂર & ટ્રાવેલ — સત્તાવાર ટેક્સી ભાવ પત્રક",
    "Airport Drop": "એરપોર્ટ ડ્રોપ",
    "Airport Pickup": "એરપોર્ટ પિકઅપ",
    "Night Charge:": "નાઇટ ચાર્જ:",
    "Toll:": "ટોલ:",
    "Extra": "અલગથી",
    "Parking:": "પાર્કિંગ:",
    "Waiting:": "વેઇટિંગ:",
    "Extra, if applicable": "લાગુ પડે તો અલગથી",
    "Driver Allowance:": "ડ્રાઇવર ભથ્થું:",
    "Extra for applicable outstation trips": "આઉટસ્ટેશન ટ્રીપ માટે અલગથી",
    "Final fare will be calculated based on confirmed booking details, applicable KM rate and additional charges.":
      "અંતિમ ભાડું બુકિંગ વિગતો, લાગુ KM દર અને વધારાના ચાર્જ મુજબ ગણાશે.",
    "📌 Final fare will be calculated based on confirmed booking details, applicable KM rate and additional charges.":
      "📌 અંતિમ ભાડું બુકિંગ વિગતો, લાગુ KM દર અને વધારાના ચાર્જ મુજબ ગણાશે.",
    "✓ Selected": "✓ પસંદ કરેલ",
    "Tap to select →": "પસંદ કરો →",

    // Fleet Cards
    "Own AC Sedan · 4+1": "પોતાની AC સિડાન · 4+1",
    "Own AC MPV · 6+1": "પોતાની AC MPV · 6+1",
    "Clean Pearl-White AC Sedan": "સ્વચ્છ પર્લ-વ્હાઇટ AC સિડાન",
    "Spacious 7-Seater Family AC MPV": "વિશાળ 7-સીટર ફેમિલી AC MPV",
    "One Way / km": "વન વે / km",
    "Airport Drop / Pick": "એરપોર્ટ ડ્રોપ / પિકઅપ",
    "Seating": "બેઠક ક્ષમતા",
    "Luggage & Fuel": "સામાન અને ફ્યુઅલ",
    "4 Passengers": "4 મુસાફરો",
    "6–7 Passengers": "6–7 મુસાફરો",
    "2–3 Bags": "2–3 બેગ",
    "4–5 Bags": "4–5 બેગ",
    "Book Swift Dzire": "Swift Dzire બુક કરો",
    "Book Ertiga MPV": "Ertiga MPV બુક કરો",

    // Routes Table
    "Popular Outstation Route Estimates": "લોકપ્રિય આઉટસ્ટેશન રૂટના અંદાજિત ભાવ",
    "Route": "રૂટ",
    "Distance": "અંતર",
    "One Way (Est.)": "વન વે (અંદાજ)",
    "Round Trip / Way (Est.)": "રાઉન્ડ ટ્રીપ / સાઈડ",
    "Quick Book": "ઝડપી બુકિંગ",
    "Book →": "બુક કરો →",
    "Ahmedabad ↔ Surat": "અમદાવાદ ↔ સુરત",
    "Ahmedabad ↔ Vadodara": "અમદાવાદ ↔ વડોદરા",
    "Ahmedabad ↔ Rajkot": "અમદાવાદ ↔ રાજકોટ",
    "Statue of Unity": "સ્ટેચ્યુ ઓફ યુનિટી",
    "Somnath & Dwarka": "સોમનાથ અને દ્વારકા",
    "Ahmedabad ↔ Udaipur": "અમદાવાદ ↔ ઉદયપુર",
    "Ahmedabad ↔ Mount Abu": "અમદાવાદ ↔ માઉન્ટ આબુ",
    "Ahmedabad": "અમદાવાદ",
    "Surat": "સુરત",
    "Vadodara": "વડોદરા",
    "Rajkot": "રાજકોટ",
    "Somnath / Dwarka": "સોમનાથ / દ્વારકા",
    "Udaipur": "ઉદયપુર",
    "Mount Abu": "માઉન્ટ આબુ",

    // Tours Section
    "Holiday & Pilgrimage": "હોલિડે અને યાત્રાધામ",
    "Popular Multi-Day Tour Packages": "લોકપ્રિય ટૂર પેકેજ",
    "Dwarka & Somnath Darshan": "દ્વારકા અને સોમનાથ દર્શન",
    "Statue of Unity Day Trip": "સ્ટેચ્યુ ઓફ યુનિટી વન-ડે ટ્રીપ",
    "Udaipur & Mount Abu": "ઉદયપુર અને માઉન્ટ આબુ",
    "3 Days / 2 Nights": "3 દિવસ / 2 રાત",
    "1 Day Return": "1 દિવસ રિટર્ન",
    "Dwarka → Porbandar → Somnath": "દ્વારકા → પોરબંદર → સોમનાથ",
    "Pickup → Ekta Nagar → Return": "પિકઅપ → એકતા નગર → રિટર્ન",
    "Mount Abu → Udaipur Lakes": "માઉન્ટ આબુ → ઉદયપુર લેક",
    "Temple darshan, beach visit, clean AC cab, flexible pickup time.": "મંદિર દર્શન, દરિયાકિનારો, સ્વચ્છ AC કેબ અને અનુકૂળ પિકઅપ સમય.",
    "Morning pickup, viewing gallery drop, evening light show wait.": "સવારે પિકઅપ, વ્યુઇંગ ગેલેરી ડ્રોપ અને સાંજે લાઇટ શો સુધી રાહ.",
    "Hill station sightseeing, lake palaces, polite highway driver.": "હિલ સ્ટેશન દર્શન, લેક પેલેસ અને વિનમ્ર હાઇવે ડ્રાઇવર.",
    "Starts from": "શરૂઆતનો ભાવ",
    "Inquire →": "પૂછપરછ કરો →",

    // Insurance Section
    "Motor Insurance Solutions": "વાહન વીમા સેવાઓ",
    "Protection Tailored to Every Vehicle": "દરેક વાહન માટે યોગ્ય વીમા સુરક્ષા",
    "Car, bike & commercial taxi policies, fast renewals, and direct claim guidance.":
      "કાર, બાઇક અને કોમર્શિયલ ટેક્સી પોલિસી, ઝડપી રિન્યુઅલ અને સીધો ક્લેમ સપોર્ટ.",
    "All Policies": "બધી પોલિસી",
    "Motor & Taxi": "વાહન અને ટેક્સી",
    "Renewals & Claims": "રિન્યુઅલ અને ક્લેમ",
    "Car & Bike Insurance": "કાર અને બાઇક વીમો",
    "Third-party, comprehensive, and zero-depreciation cover with quick expired-policy inspection help.":
      "થર્ડ-પાર્ટી, કોમ્પ્રિહેન્સિવ અને ઝીરો-ડેપ કવર — એક્સપાયર પોલિસીના ઝડપી ઇન્સ્પેક્શન સાથે.",
    "Commercial Taxi Cover": "કોમર્શિયલ ટેક્સી કવર",
    "Specialized passenger-carrying insurance tailored for yellow-board taxi & cab owners.":
      "યલો-બોર્ડ ટેક્સી અને કેબ માલિકો માટે ખાસ પેસેન્જર વાહન વીમા પોલિસી.",
    "Fast Renewal Reminder": "ઝડપી રિન્યુઅલ રિમાઇન્ડર",
    "Share your old policy or expiry date and we send renewal options before it lapses.":
      "જૂની પોલિસી કે એક્સપાયરી તારીખ મોકલો — પોલિસી પૂરી થાય એ પહેલાં અમે યાદ અપાવીશું.",
    "Claim Support Desk": "ક્લેમ સપોર્ટ ડેસ્ક",
    "Step-by-step guidance for cashless garage claims, surveyor follow-up & paperwork.":
      "કેશલેસ ગેરેજ ક્લેમ, સર્વેયર ફોલો-અપ અને કાગળિયામાં સંપૂર્ણ માર્ગદર્શન.",
    "Get Quote →": "કોટ મેળવો →",
    "Set Alert →": "રિમાઇન્ડર મૂકો →",
    "Talk to Us →": "વાત કરો →",

    // Policy Comparison Table
    "Quick Motor Policy Comparison": "વાહન પોલિસીની સરળ તુલના",
    "Understand what's covered before renewing your car or taxi policy.": "કાર કે ટેક્સી પોલિસી રિન્યુ કરતાં પહેલાં શું કવર થાય છે તે સમજો.",
    "Coverage Benefit": "કવરેજ લાભ",
    "Third-Party": "થર્ડ-પાર્ટી",
    "Comprehensive": "કોમ્પ્રિહેન્સિવ",
    "Zero-Dep": "ઝીરો-ડેપ",
    "Legal / 3rd-Party Injury": "કાયદાકીય / થર્ડ-પાર્ટી નુકસાન",
    "Own Car Accident Damage": "પોતાની કારને અકસ્માત નુકસાન",
    "Theft / Flood / Fire": "ચોરી / પૂર / આગ",
    "100% Plastic/Glass Parts": "100% પ્લાસ્ટિક/કાચ પાર્ટ્સ",
    "Ideal For": "કોના માટે શ્રેષ્ઠ",
    "✓ Yes": "✓ હા",
    "✗ No": "✗ ના",
    "Partial": "અંશતઃ",
    "✓ Full": "✓ પૂરું",
    "Old Cars": "જૂની કાર",
    "Daily Use": "રોજિંદા વપરાશ",
    "New / Cab": "નવી / કેબ",

    // Renewal Alert Form
    "Set Renewal Alert": "રિન્યુઅલ રિમાઇન્ડર સેટ કરો",
    "Save your policy expiry date and we'll remind you before it lapses.": "પોલિસીની એક્સપાયરી તારીખ સેવ કરો — પૂરી થાય એ પહેલાં અમે યાદ અપાવીશું.",
    "WhatsApp Number": "WhatsApp નંબર",
    "Expiry Date": "એક્સપાયરી તારીખ",
    "Save Renewal Reminder": "રિમાઇન્ડર સેવ કરો",

    // Policy Copy Request
    "Manual Verification · Private": "મેન્યુઅલ ચકાસણી · સુરક્ષિત",
    "Request Your Policy Copy": "તમારી પોલિસી કોપી મંગાવો",
    "For your privacy and security, policy PDFs are not downloaded directly on the website. Submit a quick request below — we will verify your details and send your official policy copy directly on WhatsApp.":
      "તમારી ગોપનીયતા અને સુરક્ષા માટે વેબસાઇટ પરથી પોલિસી PDF સીધી ડાઉનલોડ થતી નથી. નીચે વિગતો મોકલો — ચકાસણી બાદ અમે તમારી સત્તાવાર પોલિસી કોપી સીધી WhatsApp પર મોકલીશું.",
    "Your Full Name": "તમારું પૂરું નામ",
    "Registered Mobile Number": "રજીસ્ટર્ડ મોબાઇલ નંબર",
    "Vehicle No. or Policy ID": "વાહન નં. અથવા પોલિસી ID",
    "Date of Birth (Optional)": "જન્મ તારીખ (વૈકલ્પિક)",
    "Note (Optional)": "નોંધ (વૈકલ્પિક)",
    "Submit Policy Copy Request →": "પોલિસી કોપી રિક્વેસ્ટ મોકલો →",

    // Live Tracker
    "Instant Status Check": "તાત્કાલિક સ્ટેટસ ચેક",
    "Track Your Booking or Quote": "તમારું બુકિંગ કે કોટ ટ્રેક કરો",
    "Enter your Reference ID (e.g. LD-1003) or mobile number to see live status and assigned driver details.":
      "તમારો Reference ID (દા.ત. LD-1003) અથવા મોબાઇલ નંબર નાખીને સ્ટેટસ અને ડ્રાઇવરની વિગતો જુઓ.",
    "Check Status": "સ્ટેટસ જુઓ",

    // Why Us
    "Why Choose VIDHIKA": "VIDHIKA કેમ પસંદ કરવું",
    "Own Clean AC Cab": "પોતાની સ્વચ્છ AC કેબ",
    "Direct accountability for cleanliness, AC cooling, maintenance & timely arrival.": "સ્વચ્છતા, AC કૂલિંગ, મેન્ટેનન્સ અને સમયસર આવવાની સીધી જવાબદારી.",
    "Official Clear Rates": "સત્તાવાર અને સ્પષ્ટ ભાવ",
    "One Way ₹20/km, Round Trip ₹18/km, Airport Drop ₹35/km & Pickup ₹45/km.": "વન વે ₹20/km, રાઉન્ડ ટ્રીપ ₹18/km, એરપોર્ટ ડ્રોપ ₹35/km અને પિકઅપ ₹45/km.",
    "Direct Contact": "સીધો સંપર્ક",
    "Deal directly with Pragnesh Sodhaparmar for both insurance renewals and cab bookings.": "વીમા રિન્યુઅલ અને ટેક્સી બુકિંગ બંને માટે સીધી Pragnesh Sodhaparmar સાથે વાત કરો.",
    "Real Claim Support": "સાચો ક્લેમ સપોર્ટ",
    "Personal guidance through cashless garages, surveyors, and renewal savings.": "કેશલેસ ગેરેજ, સર્વેયર અને રિન્યુઅલ બચતમાં વ્યક્તિગત માર્ગદર્શન.",

    // Reviews
    "Customer Stories": "ગ્રાહકોના અનુભવ",
    "Trusted by Families & Daily Travelers": "પરિવારો અને નિયમિત મુસાફરોનો વિશ્વાસ",
    "Car Insurance Client": "કાર વીમા ગ્રાહક",
    "Family Tour Client": "ફેમિલી ટૂર ગ્રાહક",
    "Airport Transfer Client": "એરપોર્ટ ટ્રાન્સફર ગ્રાહક",
    "Renewed my car zero-dep policy through VIDHIKA. Clear explanation, best rate comparison and prompt support from Pragnesh.":
      "VIDHIKA દ્વારા મારી કારની ઝીરો-ડેપ પોલિસી રિન્યુ કરાવી. સ્પષ્ટ સમજણ, શ્રેષ્ઠ ભાવ તુલના અને Pragnesh તરફથી ઝડપી સપોર્ટ.",
    "Booked their Swift Dzire for our family trip. Spotless car, polite driving, and honest billing!":
      "અમારી ફેમિલી ટ્રીપ માટે Swift Dzire બુક કરી હતી. એકદમ સ્વચ્છ ગાડી, વિનમ્ર ડ્રાઇવિંગ અને સાચું બિલિંગ!",
    "Always punctual for early morning airport drops. One reliable name for both taxi service and motor insurance.":
      "વહેલી સવારે એરપોર્ટ ડ્રોપ માટે હંમેશા સમયસર. ટેક્સી સેવા અને વાહન વીમા બંને માટે એક વિશ્વસનીય નામ.",

    // FAQs
    "Helpful Answers": "ઉપયોગી જવાબો",
    "Frequently Asked Questions": "વારંવાર પૂછાતા પ્રશ્નો",
    "What are VIDHIKA's official per-km taxi rates?": "VIDHIKA ના સત્તાવાર પ્રતિ-km ટેક્સી ભાવ શું છે?",
    "One Way: ₹20/km · Round Trip: ₹18/km · Airport Drop: ₹35/km · Airport Pickup: ₹45/km. Night Charge: applicable rate + ₹2/km extra. Ertiga MPV: +₹2/km.":
      "વન વે: ₹20/km · રાઉન્ડ ટ્રીપ: ₹18/km · એરપોર્ટ ડ્રોપ: ₹35/km · એરપોર્ટ પિકઅપ: ₹45/km. નાઇટ ચાર્જ: લાગુ ભાવ + ₹2/km વધારાના. Ertiga MPV: +₹2/km.",
    "Are toll, parking, waiting & driver allowance included?": "શું ટોલ, પાર્કિંગ, વેઇટિંગ અને ડ્રાઇવર ભથ્થું સામેલ છે?",
    "Toll, parking, waiting charges (if applicable), and driver allowance (for applicable outstation trips) are extra. Final fare is calculated based on confirmed booking details, applicable KM rate and additional charges.":
      "ટોલ, પાર્કિંગ, વેઇટિંગ ચાર્જ અને ડ્રાઇવર ભથ્થું (આઉટસ્ટેશન ટ્રીપ માટે) અલગથી રહેશે. અંતિમ ભાડું બુકિંગ વિગતો અને લાગુ KM દર મુજબ ગણાશે.",
    "How can I book a cab or inquire about motor insurance?": "હું કેબ બુક અથવા વાહન વીમાની પૂછપરછ કેવી રીતે કરું?",
    "Submit the quick form on this website or call/WhatsApp Pragnesh Sodhaparmar directly at +91 7990776975.":
      "આ website પરનું ફોર્મ ભરો અથવા સીધા Pragnesh Sodhaparmar ને +91 7990776975 પર કૉલ/WhatsApp કરો.",
    "Can I renew an expired car, bike or commercial taxi insurance policy?": "શું એક્સપાયર થયેલી કાર, બાઇક કે ટેક્સી વીમા પોલિસી રિન્યુ થાય?",
    "Yes! Share your RC book or previous policy photo on WhatsApp. We arrange quick video inspection and send multiple insurer comparisons.":
      "હા! WhatsApp પર RC બુક કે જૂની પોલિસીનો photo મોકલો. અમે ઝડપી વીડિયો ઇન્સ્પેક્શન કરાવીને વિવિધ કંપનીના ભાવ આપીએ છીએ.",
    "Do you help during accident or motor insurance claims?": "શું અકસ્માત કે વીમા ક્લેમ સમયે મદદ મળે છે?",
    "Yes. Call or WhatsApp Pragnesh Sodhaparmar (+91 7990776975) directly for claim filing, cashless garage coordination, and surveyor follow-ups.":
      "હા! ક્લેમ ફાઇલિંગ, કેશલેસ ગેરેજ કોઓર્ડિનેશન અને સર્વેયર ફોલો-અપ માટે સીધા Pragnesh Sodhaparmar (+91 7990776975) નો સંપર્ક કરો.",

    // Contact Section
    "Booking & Enquiry": "બુકિંગ અને પૂછપરછ",
    "Call or WhatsApp directly for taxi availability, holiday packages, or motor insurance renewal quotes.":
      "ટેક્સીની ઉપલબ્ધતા, હોલિડે પેકેજ અથવા વાહન વીમા રિન્યુઅલ કોટ માટે સીધો કૉલ કે WhatsApp કરો.",
    "Founder · Booking & Insurance Advisory": "સ્થાપક · બુકિંગ અને વીમા સલાહ",
    "Email": "ઇમેઇલ",
    "Office Location": "ઓફિસનું સરનામું",
    "Send a Quick Message": "ઝડપી સંદેશ મોકલો",
    "We reply quickly on phone or WhatsApp.": "અમે ફોન અથવા WhatsApp પર ઝડપથી જવાબ આપીએ છીએ.",
    "Phone Number": "ફોન નંબર",
    "Service Needed": "જરૂરી સેવા",
    "Message": "સંદેશ / વિગતો",
    "Send Inquiry": "પૂછપરછ મોકલો",
    "Taxi Booking / Outstation": "ટેક્સી બુકિંગ / આઉટસ્ટેશન",
    "Airport Drop / Pickup": "એરપોર્ટ ડ્રોપ / પિકઅપ",
    "Tour Package Inquiry": "ટૂર પેકેજ પૂછપરછ",
    "Motor / Taxi Insurance": "વાહન / ટેક્સી વીમો",
    "Policy Renewal Reminder": "પોલિસી રિન્યુઅલ રિમાઇન્ડર",
    "Claim Assistance": "ક્લેમ સહાય",

    // Footer
    "Two Services, One Trusted Name — સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર": "બે સેવાઓ, એક વિશ્વસનીય નામ — સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર",
    "Tour & Travel": "ટૂર & ટ્રાવેલ",
    "Car & Bike Cover": "કાર અને બાઇક કવર",
    "Commercial Taxi Policy": "કોમર્શિયલ ટેક્સી પોલિસી",
    "Renewal Reminder": "રિન્યુઅલ રિમાઇન્ડર",
    "Swift Dzire Sedan": "Swift Dzire સિડાન",
    "Ertiga 7-Seater MPV": "Ertiga 7-સીટર MPV",
    "Holiday Packages": "હોલિડે પેકેજ",
    "Track Booking Status": "બુકિંગ સ્ટેટસ ટ્રેક કરો",
    "Admin Console →": "એડમિન પેનલ →",
    "Privacy Policy": "ગોપનીયતા નીતિ (Privacy Policy)",
    "Terms & Conditions": "નિયમો અને શરતો (Terms)",
    "Terms": "નિયમો",
    "Open in Google Maps ↗": "Google Maps માં ખોલો ↗",
    "Follow on Instagram ↗": "Instagram પર ફોલો કરો ↗",
    "Instagram (@vidhika_tour) ↗": "Instagram (@vidhika_tour) ↗",
    "Google Maps Location ↗": "Google Maps લોકેશન ↗",
    "Instagram": "Instagram",
    "© 2026 VIDHIKA Insurance | Tour & Travel. All rights reserved.": "© 2026 VIDHIKA વીમો | ટૂર & ટ્રાવેલ. સર્વ હક સુરક્ષિત.",

    // Mobile Bottom Bar
    "Call": "કૉલ",
    "Taxi": "ટેક્સી",

    // Confirmation Modal
    "Saved": "સેવ થયું",
    "Inquiry Saved!": "પૂછપરછ સેવ થઈ ગઈ!",
    "Use your Reference ID to track live status anytime, print your slip, or send directly on WhatsApp.":
      "તમારા Reference ID થી ગમે ત્યારે સ્ટેટસ જુઓ, સ્લિપ પ્રિન્ટ કરો અથવા સીધું WhatsApp પર મોકલો.",
    "Copy": "કોપી",
    "Print Slip": "સ્લિપ પ્રિન્ટ કરો",
    "WhatsApp": "WhatsApp",
  };

  // Placeholders mapping: element id -> Gujarati placeholder
  const PLACEHOLDERS_GU = {
    pickupCity: "દા.ત. અમદાવાદ",
    dropCity: "દા.ત. સુરત / એરપોર્ટ",
    taxiName: "પૂરું નામ",
    taxiPhone: "દા.ત. 98XXX XXXXX",
    promoInput: "કૂપન કોડ નાખો",
    vehicleOrAge: "દા.ત. GJ-01-XX-1234",
    insName: "તમારું નામ",
    insPhone: "દા.ત. 98XXX XXXXX",
    eaName: "પૂરું નામ",
    eaPhone: "દા.ત. 98XXX XXXXX",
    eaVehicle: "GJ-01-XX-1234",
    prName: "પૂરું નામ",
    prPhone: "10 અંકનો મોબાઇલ નંબર",
    prVehicle: "દા.ત. GJ-01-KL-4521 અથવા POL-201",
    prNote: "દા.ત. ગયા વર્ષની PDF / ઝીરો-ડેપ કોપી જોઈએ છે",
    trackQuery: "Ref ID (LD-1003) અથવા ફોન નંબર નાખો...",
    cName: "પૂરું નામ",
    cPhone: "દા.ત. 98XXX XXXXX",
    cMsg: "રૂટ, તારીખ અથવા વાહન/પોલિસીની વિગતો...",
  };

  const origPlaceholders = new Map();

  function trDynamic(text, lang) {
    const s = String(text || "");
    if (lang !== "gu") return s;
    const t = s.trim();
    if (EXACT[t]) return EXACT[t];

    // Pattern-based dynamic strings
    let m;
    // Strip surrounding curly quotes on review blockquotes and re-wrap
    if (/^“.*”$/.test(t)) {
      const inner = t.slice(1, -1).trim();
      if (EXACT[inner]) return `“${EXACT[inner]}”`;
    }
    // Split text nodes inside Policy Copy Request & Live Tracker & Footer
    const EXTRA = {
      "For your privacy and security, policy PDFs are": "તમારી ગોપનીયતા અને સુરક્ષા માટે પોલિસી PDF",
      "not downloaded directly": "સીધી ડાઉનલોડ થતી નથી",
      "on the website. Submit a quick request below — we will verify your details and send your official policy copy directly on":
        "website પરથી. નીચે વિગતો મોકલો — ચકાસણી બાદ અમે તમારી સત્તાવાર પોલિસી કોપી સીધી મોકલીશું",
      "WhatsApp & Call:": "WhatsApp અને કૉલ:",
      "Enter your Reference ID (e.g.": "તમારો Reference ID (દા.ત.",
      ") or mobile number to see live status and assigned driver details.":
        ") અથવા મોબાઇલ નંબર નાખીને લાઇવ સ્ટેટસ અને ડ્રાઇવરની વિગતો જુઓ.",
      "I agree to the": "હું સંમત છું:",
      "and": "અને",
      "for handling my enquiry.": "મારી પૂછપરછ માટે.",
      "For your privacy, bookings are kept private on our Admin desk. Call or WhatsApp":
        "તમારી ગોપનીયતા માટે બુકિંગ વિગતો અમારા Admin ડેસ્ક પર ખાનગી રાખવામાં આવે છે. કૉલ અથવા WhatsApp કરો:",
      "with your Reference ID for live updates.": "તમારા Reference ID સાથે લાઇવ અપડેટ માટે.",
      "Gujarat, India": "ગુજરાત, ભારત",
      "Driver:": "ડ્રાઇવર:",
      "🧑‍✈️ Driver:": "🧑‍✈️ ડ્રાઇવર:",
      "Swipe →": "સ્વાઇપ કરો →",
      "Skip to main content": "મુખ્ય સામગ્રી પર જાઓ",
      "Menu": "મેનૂ",
      "Car Insurance": "કાર વીમો",
      "Bike Insurance": "બાઇક વીમો",
      "Commercial Taxi Policy": "કોમર્શિયલ ટેક્સી પોલિસી",
      "Claim Assistance": "ક્લેમ સહાય",
      "Invalid or expired promo code.": "પ્રોમો કોડ ખોટો અથવા પૂરો થઈ ગયો છે.",
      "Two Services, One Trusted Name — સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર": "બે સેવાઓ, એક વિશ્વસનીય નામ — સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર",
      "Two Services, One Trusted Name —": "બે સેવાઓ, એક વિશ્વસનીય નામ —",
      "Two Services, One Trusted Name": "બે સેવાઓ, એક વિશ્વસનીય નામ",
      "2–3 Bags · CNG / Petrol": "2–3 બેગ · CNG / પેટ્રોલ",
      "4–5 Bags · CNG / Petrol": "4–5 બેગ · CNG / પેટ્રોલ",
    };
    if (EXTRA[t]) return EXTRA[t];

    if ((m = t.match(/^✓\s*Copied\s+(.+)$/))) return `✓ કૉપિ થયું: ${m[1]}`;
    if ((m = t.match(/^Copied\s+(.+)$/))) return `કૉપિ થયું: ${m[1]}`;
    if ((m = t.match(/^Applied\s+(\S+)\s+\((\d+% off)\)!$/))) return `${m[1]} લાગુ થયું (${m[2].replace("off", "છૂટ")})!`;
    if ((m = t.match(/^Applied\s+(\S+)\s+\((₹\d+ off)\)!$/))) return `${m[1]} લાગુ થયું (${m[2].replace("off", "છૂટ")})!`;
    if ((m = t.match(/^(\d+)d\s*×\s*(\d+)\s*km\/d\s*\((\d+)\s*km\)\s*·\s*₹(\d+)\/km$/))) {
      return `${m[1]} દિવસ × ${m[2]} km/દિવસ (${m[3]} km) · ₹${m[4]}/km`;
    }
    if ((m = t.match(/^Talk Directly to (.+)$/))) return `સીધા ${m[1]} સાથે વાત કરો`;
    if ((m = t.match(/^Book (.+)$/))) return `${m[1]} બુક કરો`;
    if ((m = t.match(/^(.+?) · (\d+(?:–\d+)?) Passengers$/))) return `${m[1]} · ${m[2]} મુસાફરો`;
    if ((m = t.match(/^(\d+(?:–\d+)?) Bags · (.+)$/))) return `${m[1]} બેગ · ${m[2].replace("Petrol", "પેટ્રોલ").replace("Diesel", "ડીઝલ")}`;
    if ((m = t.match(/^Showing (.+?) estimates \(One Way ₹(\d+)\/km · Round Trip ₹(\d+)\/km, exact 2× KM\)\. Tap Book to pre-fill the calculator\.$/))) {
      return `${m[1]} ના અંદાજિત ભાવ (વન વે ₹${m[2]}/km · રાઉન્ડ ટ્રીપ ₹${m[3]}/km, exact 2× KM). બુક કરો દબાવતા ફોર્મ ભરાઈ જશે.`;
    }
    if ((m = t.match(/^Showing (.+?) estimates \(One Way ₹(\d+)\/km · Round Trip ₹(\d+)\/km, min (\d+) km\/day\)\. Tap Book to pre-fill the calculator\.$/))) {
      return `${m[1]} ના અંદાજિત ભાવ (વન વે ₹${m[2]}/km · રાઉન્ડ ટ્રીપ ₹${m[3]}/km, ઓછામાં ઓછા ${m[4]} km/દિવસ). બુક કરો દબાવતા ફોર્મ ભરાઈ જશે.`;
    }
    if ((m = t.match(/^Showing (.+?) estimates \(₹(\d+)\/km One Way · ₹(\d+)\/km Round Trip\)\. Tap Book to pre-fill the calculator\.$/))) {
      return `${m[1]} ના અંદાજિત ભાવ (વન વે ₹${m[2]}/km · રાઉન્ડ ટ્રીપ ₹${m[3]}/km). બુક કરો દબાવતા ફોર્મ ભરાઈ જશે.`;
    }
    if (t === "One-Way Distance (km)") return "વન-વે અંતર (km)";
    if (t === "Round Trip (Est.)") return "રાઉન્ડ ટ્રીપ (અંદાજિત)";
    if (t === "Round Trip (min 300 km)") return "રાઉન્ડ ટ્રીપ (ઓછામાં ઓછા 300 km)";
    if (t === "Enter distance (km) to calculate fare.") return "ભાડું જાણવા માટે અંતર (km) નાખો.";
    if (t === "Please enter valid distance (1–4000 km).") return "કૃપા કરીને સાચું અંતર નાખો (1–4000 km).";
    if ((m = t.match(/^Showing (.+?) estimates \(Round Trip ₹(\d+)\/km · \+₹(\d+)\/km over base\)\. Customize stops anytime\.$/))) {
      return `${m[1]} ના અંદાજિત ભાવ (રાઉન્ડ ટ્રીપ ₹${m[2]}/km · +₹${m[3]}/km). સ્ટોપ ગમે ત્યારે બદલી શકો છો.`;
    }
    if ((m = t.match(/^Showing (.+?) estimates \(Round Trip ₹(\d+)\/km\)\. Switch to Ertiga MPV below for 6–7 seater estimates\.$/))) {
      return `${m[1]} ના અંદાજિત ભાવ (રાઉન્ડ ટ્રીપ ₹${m[2]}/km). 6–7 સીટર માટે નીચે Ertiga MPV પસંદ કરો.`;
    }
    if ((m = t.match(/^per km · (.+)$/))) return `પ્રતિ km · ${m[1]}`;
    if ((m = t.match(/^₹(\d+)\/km One Way · ₹(\d+)\/km Round Trip$/))) return `₹${m[1]}/km વન વે · ₹${m[2]}/km રાઉન્ડ ટ્રીપ`;
    if ((m = t.match(/^(.+?) · One Way ₹(\d+) · Round ₹(\d+)$/))) {
      return `${EXACT[m[1]] || m[1]} · વન વે ₹${m[2]} · રાઉન્ડ ₹${m[3]}`;
    }
    if ((m = t.match(/^(.+?) · Round Trip ₹(\d+)\/km$/))) {
      return `${EXACT[m[1]] || m[1]} · રાઉન્ડ ટ્રીપ ₹${m[2]}/km`;
    }
    if ((m = t.match(/^(.+?) · ₹(\d+) \/ ₹(\d+) \/ ₹(\d+) \/ ₹(\d+)$/))) {
      return `${EXACT[m[1]] || m[1]} · ₹${m[2]} / ₹${m[3]} / ₹${m[4]} / ₹${m[5]}`;
    }
    if ((m = t.match(/^One Way \(₹(\d+)\/km\)$/))) return `વન વે (₹${m[1]}/km)`;
    if ((m = t.match(/^Round Trip \(₹(\d+)\/km\)$/))) return `રાઉન્ડ ટ્રીપ (₹${m[1]}/km)`;
    if ((m = t.match(/^Multi-Day Tour \(₹(\d+)\/km\)$/))) return `મલ્ટી-ડે ટૂર (₹${m[1]}/km)`;
    if ((m = t.match(/^Airport Drop \(₹(\d+)\/km\)$/))) return `એરપોર્ટ ડ્રોપ (₹${m[1]}/km)`;
    if ((m = t.match(/^Airport Pickup \(₹(\d+)\/km\)$/))) return `એરપોર્ટ પિકઅપ (₹${m[1]}/km)`;
    if ((m = t.match(/^Applicable rate \+ ₹(\d+)\/km extra$/))) return `લાગુ ભાવ + ₹${m[1]}/km વધારાના`;
    if ((m = t.match(/^\((24\/7 Booking & Enquiry)\)$/))) return `(24/7 બુકિંગ અને પૂછપરછ)`;
    if ((m = t.match(/^WhatsApp & Call: (.+?) · (.+)$/))) return `WhatsApp અને કૉલ: ${m[1]} · ${m[2]}`;
    if ((m = t.match(/^🧑‍✈️\s*Driver:\s*(.+)$/))) return `🧑‍✈️ ડ્રાઇવર: ${m[1]}`;
    if ((m = t.match(/^Driver: (.+)$/))) return `ડ્રાઇવર: ${m[1]}`;
    if ((m = t.match(/^Local package · toll, parking & waiting extra\.$/))) return `લોકલ પેકેજ · ટોલ, પાર્કિંગ અને વેઇટિંગ અલગથી.`;
    if (/(toll & parking extra|toll, parking|driver allowance extra|allowance\/toll extra|billing km|min \d+ km|max \d+ km|incl\. night|Promo\s+\S+:)/i.test(t)) {
      return t
        .replace(/One Way:/g, "વન વે:")
        .replace(/Round Trip:/g, "રાઉન્ડ ટ્રીપ:")
        .replace(/Multi-Day:/g, "મલ્ટી-ડે:")
        .replace(/Multi-Day Tour:/g, "મલ્ટી-ડે ટૂર:")
        .replace(/Airport Drop:/g, "એરપોર્ટ ડ્રોપ:")
        .replace(/Airport Pickup:/g, "એરપોર્ટ પિકઅપ:")
        .replace(/Local package/g, "લોકલ પેકેજ")
        .replace(/\(incl\. night \+₹([\d,]+)\)/gi, "(નાઇટ +₹$1 સાથે)")
        .replace(/\(max (\d+) km\)/gi, "(વધુમાં વધુ $1 km)")
        .replace(/for (\d+)d\b/gi, "$1 દિવસ માટે")
        .replace(/Promo\s+(\S+):\s*-₹([\d,]+)\./g, "પ્રોમો $1: -₹$2.")
        .replace(/allowance\/toll extra\./gi, "ભથ્થું અને ટોલ અલગથી.")
        .replace(/toll, parking, waiting & driver allowance extra\./gi, "ટોલ, પાર્કિંગ, વેઇટિંગ અને ડ્રાઇવર ભથ્થું અલગથી.")
        .replace(/toll, parking & waiting extra\./gi, "ટોલ, પાર્કિંગ અને વેઇટિંગ અલગથી.")
        .replace(/toll & parking extra\./gi, "ટોલ અને પાર્કિંગ અલગથી.")
        .replace(/driver allowance/gi, "ડ્રાઇવર ભથ્થું")
        .replace(/extra/gi, "અલગથી")
        .replace(/(\d+)d\b/g, "$1 દિવસ")
        .replace(/days?/gi, "દિવસ")
        .replace(/min /gi, "ઓછામાં ઓછા ")
        .replace(/km\/d\b/g, "km/દિવસ")
        .replace(/km\/day/gi, "km/દિવસ");
    }
    if ((m = t.match(/^(\d+)\s*km\s*min$/i))) return `ઓછામાં ઓછા ${m[1]} km`;
    if ((m = t.match(/^(\d+) km$/))) return `${m[1]} km`;
    return s;
  }

  function translateTextNodes(root, lang) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "INPUT" || tag === "TEXTAREA") {
          return NodeFilter.FILTER_REJECT;
        }
        // Skip lang switcher buttons so EN / ગુજ labels never alter
        if (parent.closest(".lang-toggle")) return NodeFilter.FILTER_REJECT;
        // Skip brand slogan & explicit data-i18n hero/fleet fields managed by settings
        if (parent.matches('[data-i18n="heroTagline"],[data-i18n="heroTitle"],[data-i18n="heroDesc"],[data-i18n="fleetTitle"]')) return NodeFilter.FILTER_REJECT;
        if (parent.closest("#policy-request p")) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    nodes.forEach((node) => {
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      const hasGu = /[\u0A80-\u0AFF]/.test(trimmed);
      const knownMixed = Boolean(EXACT[trimmed] || /Two Services, One Trusted Name/.test(trimmed));
      if (!node.__enOrig && (!hasGu || knownMixed)) {
        node.__enOrig = raw;
      }
      if (!node.__enOrig) return;
      const source = node.__enOrig;
      const srcTrim = source.trim();
      if (lang === "en") {
        if (node.nodeValue !== source) node.nodeValue = source;
        return;
      }
      const lead = source.match(/^\s*/)[0];
      const trail = source.match(/\s*$/)[0];
      const gu = trDynamic(srcTrim, "gu");
      if (gu !== srcTrim) {
        node.nodeValue = `${lead}${gu}${trail}`;
      }
    });
  }

  function translatePlaceholders(lang) {
    Object.entries(PLACEHOLDERS_GU).forEach(([id, guText]) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (!origPlaceholders.has(id)) origPlaceholders.set(id, el.getAttribute("placeholder") || "");
      el.setAttribute("placeholder", lang === "gu" ? guText : origPlaceholders.get(id));
    });
  }

  const POLICY_NOTE_GU =
    "તમારી ગોપનીયતા અને સુરક્ષા માટે વેબસાઇટ પરથી પોલિસી PDF <strong>સીધી ડાઉનલોડ થતી નથી</strong>. નીચે વિગતો મોકલો — ચકાસણી બાદ અમે તમારી સત્તાવાર પોલિસી કોપી સીધી <strong>WhatsApp</strong> પર મોકલીશું.";
  let origPolicyNoteHtml = null;

  function apply(lang) {
    const mode = lang === "gu" ? "gu" : "en";
    document.documentElement.lang = mode;
    document.title = PAGE_TITLES[mode];
    translateTextNodes(document.body, mode);
    translatePlaceholders(mode);
    const policyNote = document.querySelector("#policy-request p");
    if (policyNote) {
      if (origPolicyNoteHtml === null) origPolicyNoteHtml = policyNote.innerHTML;
      policyNote.innerHTML = mode === "gu" ? POLICY_NOTE_GU : origPolicyNoteHtml;
    }
    const mobBtn = document.getElementById("mobileMenuBtn");
    if (mobBtn) mobBtn.setAttribute("aria-label", mode === "gu" ? "મેનૂ" : "Menu");
    if (global.VidhikaTheme && typeof global.VidhikaTheme.syncLabels === "function") {
      global.VidhikaTheme.syncLabels(mode);
    }
  }

  global.VidhikaI18n = {
    EXACT,
    tr: (str, lang) => trDynamic(str, lang || document.documentElement.lang || "en"),
    apply,
  };
})(window);
