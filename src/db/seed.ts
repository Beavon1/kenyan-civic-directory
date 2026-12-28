import "dotenv/config";
import { getDb, getPool } from "./index";
import {
  leaders,
  trackRecordItems,
  courtCases,
  dailyActivity,
  rumoursClaims,
  publicSubmissions,
} from "./schema";

async function main() {
  const db = getDb();
  console.log("Clearing existing data…");
  await db.delete(publicSubmissions);
  await db.delete(rumoursClaims);
  await db.delete(dailyActivity);
  await db.delete(courtCases);
  await db.delete(trackRecordItems);
  await db.delete(leaders);

  /* ── Leaders ─────────────────────────────────────────────────────── */
  const allLeaders = await db
    .insert(leaders)
    .values([
      // ═══ PRESIDENTIAL (existing, enriched) ═══
      {
        slug: "william-ruto",
        fullName: "Dr. William Samoei Ruto, CGH",
        photoUrl: "",
        seatLevel: "President",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "President of the Republic of Kenya (2022–present)",
        currentElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        vyingSeatLevel: "President",
        vyingElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Incumbent",
        bioSummary:
          "Dr. William Samoei Ruto is the fifth and incumbent President of the Republic of Kenya, inaugurated on 13 September 2022, and party leader of the United Democratic Alliance (UDA). Previously Deputy President (2013–2022), Cabinet Minister, and Member of Parliament for Eldoret North (1997–2013), he is seeking a second and final constitutional term in the August 2027 General Election.",
        education: [
          "BSc in Botany and Zoology — University of Nairobi (1990)",
          "MSc in Plant Ecology — University of Nairobi (2011)",
          "PhD in Plant Ecology — University of Nairobi (2018)",
        ],
        careerTimeline: [
          { role: "Member of Parliament, Eldoret North", years: "1997–2013" },
          { role: "Minister for Home Affairs", years: "2002" },
          { role: "Minister for Agriculture", years: "2008–2010" },
          { role: "Minister for Higher Education, Science & Technology", years: "2010" },
          { role: "Deputy President of the Republic of Kenya", years: "2013–2022" },
          { role: "President of the Republic of Kenya", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-28",
      },
      {
        slug: "kithure-kindiki",
        fullName: "Prof. Kithure Kindiki, EGH",
        photoUrl: "",
        seatLevel: "President",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Deputy President of the Republic of Kenya (2024–present)",
        currentElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Incumbent",
        bioSummary:
          "Prof. Kithure Kindiki is the Deputy President of the Republic of Kenya, appointed in October 2024. A constitutional law professor and Senior Counsel, he previously served as Cabinet Secretary for Interior and National Administration (2022–2024) and as Senator for Tharaka-Nithi County (2013–2022), where he was also Senate Majority Leader and Deputy Speaker.",
        education: [
          "LLB — Moi University (1998)",
          "LLM in International Human Rights Law & Democracy — University of Pretoria (2000)",
          "PhD in International Law — University of Pretoria (2002)",
        ],
        careerTimeline: [
          { role: "Senior Lecturer / Associate Professor of Law, University of Nairobi", years: "2002–2012" },
          { role: "Senator, Tharaka-Nithi County", years: "2013–2022" },
          { role: "Senate Majority Leader & later Deputy Speaker", years: "2013–2020" },
          { role: "Cabinet Secretary, Interior & National Administration", years: "2022–2024" },
          { role: "Deputy President of the Republic of Kenya", years: "2024–present" },
        ],
        lastVerifiedDate: "2026-12-28",
      },
      {
        slug: "fred-matiangi",
        fullName: "Dr Fred Okeng'o Matiang'i",
        photoUrl: "",
        seatLevel: "President",
        currentRoleStatus: "Appointed Official",
        currentPositionTitle: "Former Cabinet Secretary — Interior & Education (2013–2022)",
        currentElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        vyingSeatLevel: "President",
        vyingElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Jubilee Party",
        bidStatus: "Declared",
        bioSummary:
          "Dr Fred Matiang'i is the Jubilee Party's 2027 presidential candidate and a former Cabinet Secretary (2013–2022) whose dockets included Education, Information and the Interior & National Government Coordination portfolio. He was confirmed as Jubilee's flagbearer on 3 December 2026 and is one of the principals in the United Opposition's talks on a single 2027 ticket.",
        education: [
          "LLB — University of Nairobi",
          "PhD in Political Science — University of Nairobi",
        ],
        careerTimeline: [
          { role: "Cabinet Secretary, Information, Communications & Technology", years: "2013" },
          { role: "Cabinet Secretary, Education, Science & Technology", years: "2013–2017" },
          { role: "Cabinet Secretary, Interior & Coordination of National Government", years: "2017–2021" },
          { role: "Cabinet Secretary, Education (acting / substantive)", years: "2021–2022" },
          { role: "Jubilee Party presidential candidate — 2027 General Election", years: "2026–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "edwin-sifuna",
        fullName: "Hon. Edwin Watenya Sifuna",
        photoUrl: "",
        seatLevel: "Senator",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Senator, Nairobi City County",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        vyingSeatLevel: "President",
        vyingElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Linda Mwananchi Movement",
        bidStatus: "Declared",
        bioSummary:
          "Edwin Sifuna is the Senator for Nairobi City County and leader of the Linda Mwananchi Movement (unveiled October 2026). A commercial litigation lawyer and the former Secretary-General of ODM (2018–2026), he is a leading opposition figure seeking the presidency in August 2027.",
        education: [
          "LLB — University of Nairobi (2006)",
          "Postgraduate Diploma in Legal Practice — Kenya School of Law (2007)",
        ],
        careerTimeline: [
          { role: "Advocate, E. Sifuna & Associates Advocates (Managing Partner)", years: "2008–present" },
          { role: "ODM Secretary-General", years: "2018–2026" },
          { role: "Senator, Nairobi City County", years: "2022–present" },
          { role: "Deputy Minority Whip, Senate of Kenya", years: "2023–present" },
          { role: "Leader & presidential flagbearer, Linda Mwananchi Movement", years: "2026–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "kalonzo-musyoka",
        fullName: "Hon. Stephen Kalonzo Musyoka, EGH",
        photoUrl: "",
        seatLevel: "President",
        currentRoleStatus: "Former Officeholder",
        currentPositionTitle: "Former Vice President of Kenya (2003–2013); Wiper Patriotic Front leader",
        currentElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        vyingSeatLevel: "President",
        vyingElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Wiper Patriotic Front",
        bidStatus: "Declared",
        bioSummary:
          "Kalonzo Musyoka is a former Vice President of Kenya (2003–2013) and leader of the Wiper Patriotic Front, which endorsed him as its 2027 presidential candidate at a National Delegates Conference on 10 October 2025. A senior United Opposition principal, he insists the opposition must settle on a single flagbearer to face President Ruto.",
        education: [
          "LLB — University of Nairobi",
          "Advocate of the High Court of Kenya",
        ],
        careerTimeline: [
          { role: "Member of Parliament, Mwingi North", years: "2003–2007" },
          { role: "Vice President of the Republic of Kenya", years: "2003–2008" },
          { role: "Presidential candidate, ODM-Kenya", years: "2007" },
          { role: "Vice President & co-principal, Grand Coalition Government", years: "2008–2013" },
          { role: "Running mate to Raila Odinga (CORD / NASA)", years: "2013, 2017" },
          { role: "Wiper Patriotic Front presidential flagbearer — 2027", years: "2025–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "rigathi-gachagua",
        fullName: "Hon. Rigathi Gachagua",
        photoUrl: "",
        seatLevel: "President",
        currentRoleStatus: "Former Officeholder",
        currentPositionTitle: "Former Deputy President of Kenya (2022–2024)",
        currentElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        vyingSeatLevel: "President",
        vyingElectoralArea: { country: "Kenya", county: "", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Democracy for Citizens Party (DCP)",
        bidStatus: "Exploring",
        bioSummary:
          "Rigathi Gachagua is Kenya's former Deputy President (2022–2024). He was impeached by Parliament in October 2024; the High Court upheld the impeachment on 8 June 2026, awarding him Sh50 million in constitutional damages. He founded the Democracy for Citizens Party (DCP) in 2025 and is a United Opposition principal.",
        education: [
          "University of Nairobi",
          "Kenya Institute of Administration",
        ],
        careerTimeline: [
          { role: "District Officer, Provincial Administration", years: "1990s–2000s" },
          { role: "Member of Parliament, Mathira Constituency", years: "2017–2022" },
          { role: "Deputy President of the Republic of Kenya", years: "2022–2024" },
          { role: "Founder & leader, Democracy for Citizens Party (DCP)", years: "2025–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      // ═══ NAIROBI COUNTY ═══
      {
        slug: "johnson-sakaja",
        fullName: "Hon. Arthur Johnson Sakaja",
        photoUrl: "",
        seatLevel: "Governor",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Governor, Nairobi City County",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        vyingSeatLevel: "Governor",
        vyingElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Declared",
        bioSummary:
          "Johnson Sakaja is the Governor of Nairobi City County, elected in August 2022. He previously served as MP for Westlands (2017–2022) and as national youth leader. His governorship has centred on revenue leakages, the hawker economy and county service delivery.",
        education: ["LLB — University of Nairobi"],
        careerTimeline: [
          { role: "MP, Westlands Constituency", years: "2017–2022" },
          { role: "Governor, Nairobi City County", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "esther-passaris",
        fullName: "Hon. Esther Muthoni Passaris",
        photoUrl: "",
        seatLevel: "Woman Representative",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Woman Representative, Nairobi City County",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Orange Democratic Movement (ODM)",
        bidStatus: "Exploring",
        bioSummary:
          "Esther Passaris is Nairobi's first Woman Representative, elected in 2022 on an ODM ticket. A businesswoman and activist before Parliament, she has championed women's economic empowerment and street-family rehabilitation programmes in the county.",
        education: ["Business studies — Nairobi (details to be verified)"],
        careerTimeline: [
          { role: "Founder, Adopt-a-Light campaign", years: "2010s" },
          { role: "Woman Representative, Nairobi City County", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "babu-owino",
        fullName: "Hon. Paul Ongili (Babu Owino)",
        photoUrl: "",
        seatLevel: "MP",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Member of Parliament, Embakasi East Constituency",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "Embakasi East", ward: "" },
        vyingSeatLevel: "Governor",
        vyingElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "The Mwananchi Party",
        bidStatus: "Declared",
        bioSummary:
          "Babu Owino is the MP for Embakasi East (ODM, 2017–2026) and the launch patron of The Mwananchi Party (December 2026), from which he signals an intention to contest the Nairobi governorship in 2027 on a pro-youth, anti-corruption platform.",
        education: ["BSc — details to be verified"],
        careerTimeline: [
          { role: "MP, Embakasi East Constituency", years: "2017–present" },
          { role: "Launch patron, The Mwananchi Party", years: "2026–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "daniel-mwangi-kariuki",
        fullName: "Hon. Daniel Mwangi Kariuki (Sample)",
        photoUrl: "",
        seatLevel: "MCA",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "MCA, Lang'ata / Mugumo-ini Ward",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "Lang'ata", ward: "Mugumo-ini" },
        vyingSeatLevel: "MP",
        vyingElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "Lang'ata", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Independent",
        bidStatus: "Declared",
        bioSummary:
          "Sample profile demonstrating ward-level coverage of the directory — Daniel Kariuki is a Lang'ata MCA for Mugumo-ini Ward seeking the Lang'ata parliamentary seat in 2027. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [{ role: "MCA, Lang'ata (Mugumo-ini Ward)", years: "2022–present" }],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "mary-kamau",
        fullName: "Mary Wanjiku Kamau (Sample)",
        photoUrl: "",
        seatLevel: "Woman Representative",
        currentRoleStatus: "First-Time Aspirant",
        currentPositionTitle: "None (Private Citizen)",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        vyingSeatLevel: "Woman Representative",
        vyingElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "", ward: "" },
        iebcClearanceStatus: "Independent Aspirant",
        partyOrMovement: "Independent",
        bidStatus: "Exploring",
        bioSummary:
          "Sample profile demonstrating a first-time independent county Women Representative aspirant in Nairobi. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "samuel-kiprono",
        fullName: "Samuel Kiprono (Sample)",
        photoUrl: "",
        seatLevel: "MCA",
        currentRoleStatus: "First-Time Aspirant",
        currentPositionTitle: "None (Private Citizen)",
        currentElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "Lang'ata", ward: "Mugumo-ini" },
        vyingSeatLevel: "MCA",
        vyingElectoralArea: { country: "Kenya", county: "Nairobi", constituency: "Lang'ata", ward: "Mugumo-ini" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Independent",
        bidStatus: "Exploring",
        bioSummary:
          "Sample profile demonstrating a first-time candidate for MCA, Mugumo-ini Ward, Lang'ata Constituency, Nairobi. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [],
        lastVerifiedDate: "2026-12-30",
      },
      // ═══ UASIN GISHU COUNTY ═══
      {
        slug: "jonathan-bii-chelilim",
        fullName: "Hon. Jonathan Bii Chelilim",
        photoUrl: "",
        seatLevel: "Governor",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Governor, Uasin Gishu County",
        currentElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Exploring",
        bioSummary:
          "Jonathan Bii Chelilim is the Governor of Uasin Gishu County, elected in 2022 on a UDA ticket after serving as MP for Soy (2017–2022). His administration runs on agricultural processing, MSME financing and county health services.",
        education: ["Degree — University of Nairobi"],
        careerTimeline: [
          { role: "MP, Soy Constituency", years: "2017–2022" },
          { role: "Governor, Uasin Gishu County", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "jackson-mandago",
        fullName: "Hon. Jackson Mandago",
        photoUrl: "",
        seatLevel: "Senator",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Senator, Uasin Gishu County",
        currentElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        vyingSeatLevel: "Governor",
        vyingElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Declared",
        bioSummary:
          "Jackson Mandago is the Senator for Uasin Gishu County, elected in 2022 after two terms as the county's Governor (2013–2022). He has publicly signalled interest in contesting the Uasin Gishu governorship in 2027.",
        education: ["Degree — details to be verified"],
        careerTimeline: [
          { role: "Governor, Uasin Gishu County", years: "2013–2022" },
          { role: "Senator, Uasin Gishu County", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "gladys-shollei",
        fullName: "Hon. Gladys Boss Shollei",
        photoUrl: "",
        seatLevel: "Woman Representative",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Woman Representative, Uasin Gishu County & National Assembly Majority Whip",
        currentElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Exploring",
        bioSummary:
          "Gladys Boss Shollei is the Woman Representative for Uasin Gishu County (elected 2017 and 2022) and serves as the National Assembly's Majority Whip (2022– ). A lawyer and governance-reform advocate, she is one of the most senior women in the Kenya Kwanza leadership.",
        education: ["LLB — University of Nairobi"],
        careerTimeline: [
          { role: "Woman Representative, Uasin Gishu County", years: "2017–present" },
          { role: "Majority Whip, National Assembly", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "oscar-sudi",
        fullName: "Hon. Oscar Sudi",
        photoUrl: "",
        seatLevel: "MP",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Member of Parliament, Kapseret Constituency",
        currentElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "Kapseret", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "Kapseret", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Exploring",
        bioSummary:
          "Oscar Sudi is the MP for Kapseret Constituency, elected in 2022 after serving as MCA for Kapseret Ward (2013–2022). A close ally of President Ruto and a vocal UDA mobiliser in the Rift Valley.",
        education: ["Diploma — details to be verified"],
        careerTimeline: [
          { role: "MCA, Kapseret Ward (Kapseret Constituency)", years: "2013–2022" },
          { role: "MP, Kapseret Constituency", years: "2022–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "emmanuel-rotich",
        fullName: "Hon. Emmanuel Kiprop Rotich (Sample)",
        photoUrl: "",
        seatLevel: "MCA",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "MCA, Kapseret / Simat-Kapseret Ward",
        currentElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "Kapseret", ward: "Simat/Kapseret" },
        vyingSeatLevel: "Senator",
        vyingElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "United Democratic Alliance (UDA)",
        bidStatus: "Declared",
        bioSummary:
          "Sample profile demonstrating ward-level coverage — Emmanuel Rotich is MCA for Simat-Kapseret Ward seeking the Uasin Gishu Senate seat in 2027. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [{ role: "MCA, Kapseret (Simat-Kapseret Ward)", years: "2022–present" }],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "faith-chebet",
        fullName: "Faith Jerono Chebet (Sample)",
        photoUrl: "",
        seatLevel: "MP",
        currentRoleStatus: "First-Time Aspirant",
        currentPositionTitle: "None (Private Citizen)",
        currentElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "Kapseret", ward: "" },
        vyingSeatLevel: "MP",
        vyingElectoralArea: { country: "Kenya", county: "Uasin Gishu", constituency: "Kapseret", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Independent",
        bidStatus: "Exploring",
        bioSummary:
          "Sample profile demonstrating a first-time independent candidate for MP, Kapseret Constituency, Uasin Gishu. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [],
        lastVerifiedDate: "2026-12-30",
      },
      // ═══ KISUMU COUNTY ═══
      {
        slug: "anyang-nyongo",
        fullName: "Prof. Peter Anyang' Nyong'o",
        photoUrl: "",
        seatLevel: "Governor",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Governor, Kisumu County",
        currentElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Orange Democratic Movement (ODM)",
        bidStatus: "Exploring",
        bioSummary:
          "Professor of Political Science (Indiana University Northwest), Peter Anyang' Nyong'o is the Governor of Kisumu County — elected in 2017 and re-elected in 2022. He served as Minister for Planning & National Development (2008–2013) and has steered county health and industrial policy for a decade.",
        education: ["BA — Makerere; PhD (Political Science) — Indiana University"],
        careerTimeline: [
          { role: "Minister for Planning & National Development", years: "2008–2013" },
          { role: "Governor, Kisumu County", years: "2017–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "tom-ojienda",
        fullName: "Prof. Tom Peter Okwach Ojienda",
        photoUrl: "",
        seatLevel: "Senator",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Senator, Kisumu County",
        currentElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "", ward: "" },
        vyingSeatLevel: "Not Vying / Unconfirmed",
        vyingElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Orange Democratic Movement (ODM)",
        bidStatus: "Exploring",
        bioSummary:
          "Tom Ojienda is the Senator for Kisumu County (elected 2017 and 2022). A law professor, advocate of the High Court of Kenya and public-intellectual, he serves on Senate justice and legal affairs business.",
        education: ["PhD (Law) — University of Nairobi; LLM, LLB — Nairobi"],
        careerTimeline: [
          { role: "Associate Professor of Law, University of Nairobi", years: "1990s–present" },
          { role: "Senator, Kisumu County", years: "2017–present" },
        ],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "ruth-odinga",
        fullName: "Hon. Ruth Akinyi Odinga",
        photoUrl: "",
        seatLevel: "Woman Representative",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Woman Representative, Kisumu County",
        currentElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "", ward: "" },
        vyingSeatLevel: "Woman Representative",
        vyingElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Orange Democratic Movement (ODM)",
        bidStatus: "Declared",
        bioSummary:
          "Ruth Odinga is the Woman Representative for Kisumu County, elected in 2022 on an ODM ticket. A gender-equity and small-enterprise champion, she presents herself as seeking a second term in 2027.",
        education: ["Degree — details to be verified"],
        careerTimeline: [{ role: "Woman Representative, Kisumu County", years: "2022–present" }],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "joshua-oron",
        fullName: "Hon. Joshua Ochanda Oron",
        photoUrl: "",
        seatLevel: "MP",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "Member of Parliament, Kisumu Central Constituency",
        currentElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "Kisumu Central", ward: "" },
        vyingSeatLevel: "MP",
        vyingElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "Kisumu Central", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Orange Democratic Movement (ODM)",
        bidStatus: "Declared",
        bioSummary:
          "Joshua Oron is the MP for Kisumu Central Constituency, elected in 2022 on an ODM ticket after a career in human-rights and governance activism in Kisumu.",
        education: ["Degree — details to be verified"],
        careerTimeline: [{ role: "MP, Kisumu Central Constituency", years: "2022–present" }],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "kevin-omondi",
        fullName: "Hon. Kevin Omondi Ochieng (Sample)",
        photoUrl: "",
        seatLevel: "MCA",
        currentRoleStatus: "Incumbent",
        currentPositionTitle: "MCA, Kisumu Central / Kondele Ward",
        currentElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "Kisumu Central", ward: "Kondele" },
        vyingSeatLevel: "MP",
        vyingElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "Kisumu Central", ward: "" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Orange Democratic Movement (ODM)",
        bidStatus: "Declared",
        bioSummary:
          "Sample profile demonstrating ward-level coverage — Kevin Ochieng is MCA for Kondele Ward seeking the Kisumu Central parliamentary seat in 2027. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [{ role: "MCA, Kisumu Central (Kondele Ward)", years: "2022–present" }],
        lastVerifiedDate: "2026-12-30",
      },
      {
        slug: "samuel-odhiambo",
        fullName: "Samuel Odhiambo (Sample)",
        photoUrl: "",
        seatLevel: "MCA",
        currentRoleStatus: "First-Time Aspirant",
        currentPositionTitle: "None (Private Citizen)",
        currentElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "Kisumu Central", ward: "Kondele" },
        vyingSeatLevel: "MCA",
        vyingElectoralArea: { country: "Kenya", county: "Kisumu", constituency: "Kisumu Central", ward: "Kondele" },
        iebcClearanceStatus: "Aspirant (Pre-Nomination)",
        partyOrMovement: "Independent",
        bidStatus: "Exploring",
        bioSummary:
          "Sample profile demonstrating a first-time candidate for MCA, Kondele Ward, Kisumu Central Constituency, Kisumu. Pending editorial verification; not campaign material.",
        education: [],
        careerTimeline: [],
        lastVerifiedDate: "2026-12-30",
      },
    ])
    .returning({ id: leaders.id, slug: leaders.slug });

  const id = Object.fromEntries(allLeaders.map((l) => [l.slug, l.id]));

  /* ── Track record items ──────────────────────────────────────────── */
  await db.insert(trackRecordItems).values([
    // Matiang'i
    {
      leaderId: id["fred-matiangi"],
      type: "positive_achievement",
      title: "Oversaw 100% transition from primary to secondary school",
      summary:
        "As Education Cabinet Secretary, Matiang'i implemented the 100% school-transition policy from primary to secondary school, expanding access for hundreds of thousands of learners and abolishing the quota system between KCPE and form one placement.",
      sourceName: "People Daily",
      sourceUrl: "https://peopledaily.digital/inside-politics/matiangi-responds-after-endorsement-as-jubilee-2027-presidential-candidate",
      itemDate: "2018-01-19",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["fred-matiangi"],
      type: "positive_achievement",
      title: "Directed interior-security coordination during 2017 & 2022 election cycles",
      summary:
        "As Interior CS he chaired the National Development Implementation and Communication Cabinet Committee and coordinated national security and election security operations, an experience he cites as proof of administrative readiness to govern.",
      sourceName: "People Daily",
      sourceUrl: "https://peopledaily.digital/inside-politics/matiangi-responds-after-endorsement-as-jubilee-2027-presidential-candidate",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["fred-matiangi"],
      type: "criticism_controversy",
      title: "October 2017 police raid on Standard Group media houses during his tenure",
      summary:
        "Weeks after the nullified 2017 presidential election, armed police raided The Standard's printing plant and television studios. Press unions and rights groups condemned the raid; Matiang'i, then Interior CS, denied ordering it. No personal liability has been established; precise accountability findings remain unverified for inclusion here.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2017-10-27",
      verificationStatus: "Disputed",
    },
    {
      leaderId: id["fred-matiangi"],
      type: "criticism_controversy",
      title: "Accused of intimidating media and civil society; he denies the claims",
      summary:
        "Opposition figures and rights groups have accused Matiang'i of overseeing an era of shrinking civic space and press intimidation. He rejects the characterisation, pointing to election-period security outcomes and his record of defending media freedom in his maiden press briefings as flagbearer.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/article/matiangi-officially-takes-over-jubilee-party-leadership-n395007",
      itemDate: "2022-10-25",
      verificationStatus: "Disputed",
    },
    {
      leaderId: id["fred-matiangi"],
      type: "policy_pledge",
      title: "2027 acceptance pledge: unity, education and anti-corruption",
      summary:
        "Accepting Jubilee's presidential nomination on 3 December 2026, Matiang'i pledged to seek alliance partnerships, deliver honest public service and prioritise education and national cohesion if elected.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/article/matiangi-officially-takes-over-jubilee-party-leadership-n395007",
      itemDate: "2026-12-03",
      verificationStatus: "Verified",
    },
    // Sifuna
    {
      leaderId: id["edwin-sifuna"],
      type: "positive_achievement",
      title: "Won Nairobi senatorial seat (2022) and serves as Deputy Minority Whip",
      summary:
        "Sifuna won the Nairobi City County Senate seat on an ODM ticket (716,876 votes) and serves as Deputy Minority Whip, leading Azimio's oversight work in the Senate and its participation in the 2023 National Dialogue Committee talks.",
      sourceName: "Mt Kenya Times",
      sourceUrl: "https://mountkenyatimes.co.ke/edwin-sifuna-biography-career-politics-2027-role/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["edwin-sifuna"],
      type: "positive_achievement",
      title: "Public-interest litigation and LSK public-interest work",
      summary:
        "Before politics, Sifuna ran E. Sifuna & Associates and convened the Law Society of Kenya's Public Interest, Legal Aid & Human Rights Committee, representing doctors during the 2017 national labour dispute and taking in pro-bono public-interest briefs.",
      sourceName: "Mt Kenya Times",
      sourceUrl: "https://mountkenyatimes.co.ke/edwin-sifuna-biography-career-politics-2027-role/",
      itemDate: "2017-12-05",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["edwin-sifuna"],
      type: "criticism_controversy",
      title: "Removed as ODM Secretary-General (Feb 2026); Registrar ratified July 2026",
      summary:
        "ODM's National Executive Committee removed Sifuna in February 2026 after disputes over the party's cooperation pact with the government. The Registrar of Political Parties ratified the removal on 9 July 2026 after internal and tribunal challenges failed. He has said the removal was politically motivated; ODM disputes that.",
      sourceName: "Africa Confidential",
      sourceUrl: "https://www.africa-confidential.com/article/id/16094/pushed-out-of-odm--edwin-sifuna-plots-presidential-bid",
      itemDate: "2026-02-12",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["edwin-sifuna"],
      type: "policy_pledge",
      title: "2027 platform: constitutional order, lower taxes, anti-corruption",
      summary:
        "Unveiling Linda Mwananchi Movement, Sifuna pledged constitutional order, lower taxation, anti-corruption action and public accountability, and has pushed opposition unity behind a single 2027 flagbearer.",
      sourceName: "Mt Kenya Times",
      sourceUrl: "https://mountkenyatimes.co.ke/edwin-sifuna-biography-career-politics-2027-role/",
      itemDate: "2026-10-04",
      verificationStatus: "Verified",
    },
    // Kalonzo
    {
      leaderId: id["kalonzo-musyoka"],
      type: "positive_achievement",
      title: "Served two terms as Vice President of Kenya (2003–2013)",
      summary:
        "Kalonzo served as Vice President under President Mwai Kibaki from 2003 to 2008, and again as Vice President and co-principal in the Grand Coalition Government from 2008 to 2013, the longest continuous veep tenure of the transition era.",
      sourceName: "Standard Digital",
      sourceUrl: "https://k24.digital/411/kalonzo-endorsed-as-2027-presidential-candidate",
      itemDate: "2008-04-17",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      type: "positive_achievement",
      title: "Negotiated opposition cooperation in CORD (2013) and NASA (2017)",
      summary:
        "Kalonzo co-founded CORD with Raila Odinga and Moses Wetang'ula (2013) and NASA (2017), serving as running mate in both presidential elections and a principal in post-election dialogues, including the December 2017–2018 'handshake' talks that produced the Building Bridges Initiative.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/article/kalonzo-insists-opposition-unity-key-to-defeating-ruto-in-2027-n394688",
      itemDate: "2018-03-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      type: "criticism_controversy",
      title: "Persistent criticism over shifting alliances across four coalitions",
      summary:
        "Critics argue Kalonzo has migrated across NARC, ODM-Kenya, CORD/NASA and Azimio while retaining personal ambition for the presidency. Supporters counter that his consistency on opposition unity, and his refusal of a ministerial offer in 2026, reflect principle. Both framings are widely published.",
      sourceName: "Capital FM",
      sourceUrl: "https://capitalfm.africa/kalonzo-to-opposition-take-my-2027-presidential-ambitions-seriously/",
      itemDate: "2026-11-01",
      verificationStatus: "Disputed",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      type: "criticism_controversy",
      title: "Booed at Linda Mwananchi HQ launch; questioned by rivals on 2027 strength",
      summary:
        "On 31 October 2026 Kalonzo was heckled by sections of the crowd at the Linda Mwananchi Movement headquarters launch in Lavington while addressing the gathering. Wiper leaders condemned the incident; Sifuna appealed to supporters to respect Kalonzo. The exchange has been cited by rivals questioning his viability as a joint-Opposition negotiator.",
      sourceName: "Standard Digital",
      sourceUrl: "https://www.standardmedia.co.ke/amp/politics/article/2001561431/wiper-members-endorse-kalonzo-as-presidential-candidate-threaten-to-go-it-alone",
      itemDate: "2026-10-31",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      type: "policy_pledge",
      title: "October 2025 acceptance pledges: 24-hour economy, health and jobs",
      summary:
        "Accepting Wiper's 2027 flag, Kalonzo pledged a 'Patriotic Administration' with a 24-hour economy strategy, lower fuel and electricity costs, youth enterprise funds per county, affordable healthcare and education reform — framed as 'professionalism, not Rutoism'.",
      sourceName: "K24 Digital",
      sourceUrl: "https://k24.digital/411/kalonzo-endorsed-as-2027-presidential-candidate",
      itemDate: "2025-10-10",
      verificationStatus: "Verified",
    },
    // Gachagua
    {
      leaderId: id["rigathi-gachagua"],
      type: "positive_achievement",
      title: "Deputy President — delivered bottom-up economic messaging at grassroots level",
      summary:
        "Elected on the Kenya Kwanza ticket in 2022 with ~230,000-vote Mathira margin, Gachagua became the administration's principal mobiliser of Mt Kenya and grassroots 'bottom-up' economic messaging, running county development tours and funds-drive campaigns.",
      sourceName: "BBC News",
      sourceUrl: "https://www.bbc.com/news/articles/cy8d9e47dgro",
      itemDate: "2022-09-13",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["rigathi-gachagua"],
      type: "criticism_controversy",
      title: "Impeached by Parliament (Oct 2024) — denied all charges",
      summary:
        "The National Assembly impeached Gachagua on 11 charges including gross constitutional violations and undermining the presidency (282 MPs voted for the motion); the Senate found him guilty on five charges on 17 October 2024 — Kenya's first DP removal. He denied all charges as baseless and politically motivated.",
      sourceName: "BBC News",
      sourceUrl: "https://www.bbc.com/news/articles/cy8d9e47dgro",
      itemDate: "2024-10-17",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["rigathi-gachagua"],
      type: "criticism_controversy",
      title: "High Court upheld impeachment on 8 June 2026 (appeal pending)",
      summary:
        "A three-judge High Court bench (Ogola, Mrima, F. Mugambi) dismissed petitions challenging the impeachment, awarding Gachagua Sh50m in constitutional damages for the Senate's fair-hearing violation. His lawyers vowed to appeal; the Court of Appeal heard directions on 19 November 2026.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/national/article/2001549854/high-court-upholds-gachaguas-impeachment",
      itemDate: "2026-06-08",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["rigathi-gachagua"],
      type: "policy_pledge",
      title: "DCP launch: Mt Kenya grievances, anti-corruption and devolution",
      summary:
        "Launching the Democracy for Citizens Party, Gachagua framed its agenda around regional inclusion, opposition to 'punitive taxation', protection of devolution and accountability for state violence during the Gen-Z protests.",
      sourceName: "Africa Confidential",
      sourceUrl: "https://www.africa-confidential.com/article/id/16094/pushed-out-of-odm--edwin-sifuna-plots-presidential-bid",
      itemDate: "2025-06-15",
      verificationStatus: "Verified",
    },
  ]);

  /* ── Track record items — newly tracked leaders ─────────────────── */
  await db.insert(trackRecordItems).values([
    {
      leaderId: id["johnson-sakaja"],
      type: "positive_achievement",
      title: "Elected Governor of Nairobi City County (Aug 2022)",
      summary:
        "Sakaja won the Nairobi governorship in August 2022 on a UDA ticket after a term as Westlands MP (2017–2022). His administration has prioritised own-source revenue leakages, parking reforms and the hawker economy.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["johnson-sakaja"],
      type: "criticism_controversy",
      title: "Persistent friction with the county assembly over spending and revenue",
      summary:
        "Nairobi MCAs and the Auditor-General have repeatedly criticised revenue-leakage figures and ward fund disbursements; the county assembly twice threatened impeachment motions. Sakaja disputes the characterisation and has ordered internal audits.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2024-11-12",
      verificationStatus: "Disputed",
    },
    {
      leaderId: id["esther-passaris"],
      type: "positive_achievement",
      title: "Nairobi's first Woman Representative (2022); street-family rehabilitation work",
      summary:
        "Passaris was elected Nairobi's first Woman Representative on an ODM ticket in 2022. As a civil-society leader before Parliament she founded Adopt-a-Light and advocates for the rehabilitation of street children and women traders.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["esther-passaris"],
      type: "criticism_controversy",
      title: "Backlash over support for the Finance Bill 2023; public apology",
      summary:
        "Passaris faced fierce public criticism — especially from young Kenyans — for supporting the Finance Bill 2023. She publicly apologised for the pain the Bill caused and said she had voted under party and coalition discipline.",
      sourceName: "People Daily",
      sourceUrl: "https://peopledaily.digital/",
      itemDate: "2023-06-20",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["babu-owino"],
      type: "positive_achievement",
      title: "Re-elected Embakasi East MP (2022); outspoken Gen-Z voice in 2024 protests",
      summary:
        "Babu Owino defended the Embakasi East parliamentary seat in 2022 on an ODM ticket and became one of the loudest Gen-Z-aligned voices in the National Assembly during and after the June 2024 anti-tax protests.",
      sourceName: "Time News",
      sourceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["babu-owino"],
      type: "policy_pledge",
      title: "Launched The Mwananchi Party (Dec 2026) eyeing Nairobi governorship",
      summary:
        "At the launch of The Mwananchi Party (Kasarani Indoor Arena, 13 December 2026), Babu Owino outlined a pro-youth, anti-corruption platform and is expected to declare a Nairobi gubernatorial bid in 2027.",
      sourceName: "Time News",
      sourceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
      itemDate: "2026-12-13",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["jonathan-bii-chelilim"],
      type: "positive_achievement",
      title: "Elected Governor of Uasin Gishu (Aug 2022); former Soy MP (2017–2022)",
      summary:
        "Jonathan Bii won the Uasin Gishu governorship on a UDA ticket in 2022 after serving one term as Soy MP. His agenda centres on county health expansion, MSME credit and agricultural processing.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["jonathan-bii-chelilim"],
      type: "criticism_controversy",
      title: "Auditor-General flagged county executive expenditure (2023–2025)",
      summary:
        "Audit reports have questioned excess expenditure in the governor's office and procurement irregularities in county projects. The county says it is implementing audit recommendations and has disputed some queries.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2025-02-14",
      verificationStatus: "Disputed",
    },
    {
      leaderId: id["jackson-mandago"],
      type: "positive_achievement",
      title: "Two terms as Uasin Gishu Governor (2013–2022); Senator since 2022",
      summary:
        "Mandago served two terms as Governor of Uasin Gishu (2013–2022), overseeing vocational training expansion and county health facilities in Eldoret and rural Uasin Gishu, before winning the Senate seat in 2022.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["jackson-mandago"],
      type: "policy_pledge",
      title: "Governor bid: county agro-processing and vocational expansion pledge",
      summary:
        "Signalling a 2027 Uasin Gishu governorship bid, Mandago has pledged revival of county agricultural processing, expansion of vocational centres and completion of stalled projects from his administration.",
      sourceName: "Capital FM",
      sourceUrl: "https://capitalfm.africa/",
      itemDate: "2026-11-08",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["gladys-shollei"],
      type: "positive_achievement",
      title: "Uasin Gishu Woman Representative (2017, 2022) & National Assembly Majority Whip",
      summary:
        "Gladys Boss Shollei, a lawyer and governance-reform advocate, won re-election as Uasin Gishu Woman Representative in 2022 and was appointed National Assembly Majority Whip — one of the few women in top House leadership.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2022-09-13",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["oscar-sudi"],
      type: "positive_achievement",
      title: "MP Kapseret since 2022; former MCA (2013–2022); vocal UDA mobiliser",
      summary:
        "Oscar Sudi rose from Kapseret Ward MCA (2013–2022) to MP in 2022. A close Presidential ally and grassroots mobiliser, he champions Hustler Fund access and development projects across Kapseret constituency.",
      sourceName: "The Standard",
      sourceUrl: "https://www.standardmedia.co.ke/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["anyang-nyongo"],
      type: "positive_achievement",
      title: "Professor of Political Science; Kisumu Governor (2017, 2022)",
      summary:
        "Peter Anyang' Nyong'o, a political-science professor and former Minister for Planning & National Development (2008–2013), has governed Kisumu County since 2017 after earlier serving as a minister and national legislator.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["anyang-nyongo"],
      type: "criticism_controversy",
      title: "County contractor debts and stalled projects; MCAs demand accountability",
      summary:
        "Kisumu MCAs and contractors have publicly flagged large unpaid county bills and stalled projects (including Milimani convention facilities). The governor acknowledges cash-flow constraints and cites national revenue shortfalls.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/",
      itemDate: "2024-03-21",
      verificationStatus: "Disputed",
    },
    {
      leaderId: id["tom-ojienda"],
      type: "positive_achievement",
      title: "Law professor and constitutional law scholar; Kisumu Senator (2017, 2022)",
      summary:
        "Tom Ojienda is a professor of law and advocate of the High Court of Kenya. Re-elected to the Senate in 2022, he sits on justice and legal-affairs business and is consulted routinely on constitutional questions.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/",
      itemDate: "2022-09-08",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["ruth-odinga"],
      type: "positive_achievement",
      title: "Kisumu Woman Representative (2022); county gender-enterprise champion",
      summary:
        "Ruth Odinga was elected Kisumu's Woman Representative in 2022 on an ODM ticket, advancing women's economic empowerment in market traders' forums across Kisumu's towns.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
    {
      leaderId: id["joshua-oron"],
      type: "positive_achievement",
      title: "Human-rights campaigner turned legislator; MP Kisumu Central (2022)",
      summary:
        "Joshua Oron came to Parliament in 2022 from a career in human-rights and governance activism in Kisumu, focusing on youth employment, security and police accountability in the county.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/",
      itemDate: "2022-08-09",
      verificationStatus: "Verified",
    },
  ]);

  /* ── Extra verified activity ─────────────────────────────────────── */
  await db.insert(dailyActivity).values([
    {
      leaderId: id["babu-owino"],
      activityDate: "2026-12-13",
      activityType: "Rally",
      location: "Kasarani Indoor Arena, Nairobi",
      headline: "The Mwananchi Party launched; Babu Owino outlines Nairobi governor ambitions",
      keyQuotesOrSummary:
        "The launch of The Mwananchi Party drew thousands; Sifuna headlined the event urging opposition unity. Babu Owino framed the party as a pro-youth, anti-corruption vehicle and is widely expected to declare a 2027 Nairobi gubernatorial bid.",
      sourceName: "Time News",
      sourceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
    },
  ]);

  /* ── Court cases & disputes ──────────────────────────────────────── */
  await db.insert(courtCases).values([
    {
      leaderId: id["rigathi-gachagua"],
      caseTitle: "Consolidated petitions challenging the October 2024 impeachment",
      courtName: "High Court of Kenya, Constitutional & Human Rights Division (Nairobi)",
      caseNumber: "Petition No. E565 of 2024 (lead); consolidated with e.g. 522/2024 & 525/2024",
      summary:
        "Three-judge bench dismissed the petitions on 8 June 2026, holding the impeachment process constitutionally valid, while finding the Senate violated Gachagua's fair-hearing right by refusing to adjourn; Sh50m in constitutional damages awarded (payable by the Senate). Kithure Kindiki's appointment as DP was upheld.",
      status: "Appealed",
      lastUpdated: "2026-11-19",
      sourceUrl: "https://www.standardmedia.co.ke/national/article/2001549854/high-court-upholds-gachaguas-impeachment",
    },
    {
      leaderId: id["rigathi-gachagua"],
      caseTitle: "National Assembly & 65 others v Rigathi Gachagua — bench composition reference",
      courtName: "Supreme Court of Kenya",
      caseNumber: "Petition No. E032 of 2025",
      summary:
        "Supreme Court ruled on 18 December 2026 that the Chief Justice's bench-forming power under Article 165(4) is administrative and could lawfully be exercised by the Deputy Chief Justice — validating the Ogola/Mrima/Mugambi bench and closing a key procedural challenge to the impeachment bench.",
      status: "Ruling Delivered",
      lastUpdated: "2026-12-18",
      sourceUrl: "https://www.dawan.africa/news/supreme-court-backs-mwilu-gachagua-impeachment-challenge-collapses",
    },
    {
      leaderId: id["rigathi-gachagua"],
      caseTitle: "Petitions No. 522 of 2024 & 525 of 2024 (Gachagua & others)",
      courtName: "High Court of Kenya, Constitutional & Human Rights Division",
      caseNumber: "Petitions No. 522 of 2024 and 525 of 2024 (lead in consolidated series)",
      summary:
        "On 4 November 2026 the three-judge bench allowed Gachagua's oral application to withdraw these two petitions on the basis that the main petition (E565/2024) had settled the issues; the withdrawal leaves the appeal before the Court of Appeal as the live avenue.",
      status: "Dismissed / Set Aside",
      lastUpdated: "2026-11-04",
      sourceUrl: "https://nairobilawmonthly.com/court-allows-gachagua-to-withdraw-impeachment-petitions/",
    },
    {
      leaderId: id["edwin-sifuna"],
      caseTitle: "Sifuna v Orange Democratic Movement — removal as Secretary-General (1st decision)",
      courtName: "Political Parties Disputes Tribunal (PPDT)",
      caseNumber: "PPDT 2026 (removal complaint — consolidated)",
      summary:
        "On 18 June 2026 the tribunal ruled the initial February 2026 removal denied Sifuna a fair hearing, nullifying it; it however allowed ODM to initiate fresh proceedings. ODM did so, and the Registrar of Political Parties ratified the new removal on 9 July 2026.",
      status: "Ruling Delivered",
      lastUpdated: "2026-07-09",
      sourceUrl: "https://mountkenyatimes.co.ke/edwin-sifuna-biography-career-politics-2027-role/",
    },
    {
      leaderId: id["edwin-sifuna"],
      caseTitle: "Sifuna's challenge to the second (June 2026) ODM removal",
      courtName: "Political Parties Disputes Tribunal (PPDT)",
      caseNumber: "PPDT 2026 (second-stage challenge)",
      summary:
        "On 10 September 2026 the tribunal dismissed Sifuna's challenge to the second disciplinary process, holding the ODM NEC could constitute a special panel and that Sifuna had been given an opportunity to respond before the Registrar ratified the removal on 9 July 2026.",
      status: "Ruling Delivered",
      lastUpdated: "2026-09-10",
      sourceUrl: "https://mountkenyatimes.co.ke/edwin-sifuna-biography-career-politics-2027-role/",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      caseTitle: "Constitutionality & conduct of the 2022 presidential election (Azimio petition)",
      courtName: "Supreme Court of Kenya",
      caseNumber: "Presidential Election Petition No. E005 of 2022 (Odinga & Karua; Kalonzo as Wiper leader / Azimio co-principal)",
      summary:
        "The Supreme Court unanimously dismissed the petition, upholding the declared presidential result. Kalonzo was not a formal petitioner but was a driving figure of the Azimio State House campaign and the legal-political challenge that followed the 2022 vote.",
      status: "Ruling Delivered",
      lastUpdated: "2022-09-05",
      sourceUrl: "https://k24.digital/411/kalonzo-endorsed-as-2027-presidential-candidate",
    },
    {
      leaderId: id["fred-matiangi"],
      caseTitle: "Civil suits arising from the 27 October 2017 Standard Group media raid",
      courtName: "High Court of Kenya (Civil Registry) — as reported",
      caseNumber: "Case numbers not confirmed in public domain",
      summary:
        "Rights groups and press unions tied the raid to interior-ministry operations under Matiang'i's tenure; civil claims were reported by media houses' staff. This directory has not independently confirmed live filings naming him personally; treat as an Unconfirmed Filing pending primary court records.",
      status: "Unconfirmed Filing",
      lastUpdated: "2026-12-30",
      sourceUrl: "https://www.standardmedia.co.ke/",
    },
  ]);

  /* ── Daily activity ──────────────────────────────────────────────── */
  await db.insert(dailyActivity).values([
    {
      leaderId: id["fred-matiangi"],
      activityDate: "2026-12-03",
      activityType: "Speech",
      location: "Jockey Club, Ngong Road, Nairobi",
      headline: "Accepts Jubilee Party's 2027 presidential nomination",
      keyQuotesOrSummary:
        "“I accept your nomination to be your candidate for the Office of President of the Republic of Kenya with a lot of humility, fully aware that this comes with great responsibility and expectation.” Formally ratified by the Special National Delegates Conference; United Opposition ticket talks continue.",
      sourceName: "People Daily",
      sourceUrl: "https://peopledaily.digital/inside-politics/matiangi-responds-after-endorsement-as-jubilee-2027-presidential-candidate",
    },
    {
      leaderId: id["fred-matiangi"],
      activityDate: "2026-09-22",
      activityType: "Media Interview",
      location: "Nairobi",
      headline: "Assumes Jubilee Party leadership after Uhuru Kenyatta handover",
      keyQuotesOrSummary:
        "Kenyatta handed Matiang'i the party leadership on 22 September 2026; Kenyatta retained the party's National Advisory Council chairmanship as patron ahead of the 3 December delegates conference.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/article/matiangi-officially-takes-over-jubilee-party-leadership-n395007",
    },
    {
      leaderId: id["fred-matiangi"],
      activityDate: "2025-05-02",
      activityType: "Rally",
      location: "Gusii Stadium, Kisii County",
      headline: "Gusii Stadium homecoming — signals 2027 readiness",
      keyQuotesOrSummary:
        "“For ten years, I worked tirelessly for this country. I am known to be a good worker, and if given the chance, I am ready to work for Kenyans.” Announced Jubilee membership drive.",
      sourceName: "People Daily",
      sourceUrl: "https://peopledaily.digital/inside-politics/matiangi-responds-after-endorsement-as-jubilee-2027-presidential-candidate",
    },
    {
      leaderId: id["edwin-sifuna"],
      activityDate: "2026-12-13",
      activityType: "Speech",
      location: "Kasarani Indoor Arena, Nairobi",
      headline: "Urges opposition to fast-track single-flagbearer negotiations",
      keyQuotesOrSummary:
        "Speaking at the launch of Babu Owino's Mwananchi Party, Sifuna said: “Yesterday I met DCP leader Rigathi Gachagua because we are all speaking to ensure we come up with one presidential flagbearer… We will not break up.” He demanded accountability for the deaths of protesters and release of abducted youth.",
      sourceName: "Time News",
      sourceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
    },
    {
      leaderId: id["edwin-sifuna"],
      activityDate: "2026-10-04",
      activityType: "Speech",
      location: "Nairobi",
      headline: "Unveiled as The Equitable Party's preferred 2027 presidential candidate",
      keyQuotesOrSummary:
        "The Equitable Party (later rebranded Linda Mwananchi Movement) unveiled Sifuna as its flagbearer, marking his formal break from ODM and the start of the Linda Mwananchi presidential campaign.",
      sourceName: "The Kenya Times",
      sourceUrl: "https://thekenyatimes.com/kenya/people/edwin-sifuna-odm-state/",
    },
    {
      leaderId: id["edwin-sifuna"],
      activityDate: "2026-10-20",
      activityType: "Media Interview",
      location: "Nairobi",
      headline: "Calls on supporters to embrace 'Linda Mwananchi Movement' identity",
      keyQuotesOrSummary:
        "Following the rebrand approved by TEP's National Executive Council and the Registrar of Political Parties' no-objection period, Sifuna told supporters to organise under the Linda Mwananchi Movement banner; his stated priorities include tax cuts, youth employment and oversight of public expenditure.",
      sourceName: "The Kenya Times",
      sourceUrl: "https://thekenyatimes.com/kenya/people/edwin-sifuna-odm-state/",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      activityDate: "2026-11-27",
      activityType: "Speech",
      location: "Kathiani, Machakos County",
      headline: "Renews call for a single opposition 2027 flagbearer",
      keyQuotesOrSummary:
        "“We are working hard to find one candidate among ourselves. We want to remove William Ruto, and we know we have the numbers… no responsible leader can afford to ignore conversations that may shape Kenya.” He also ruled out a parallel national tallying centre and challenged the NCIC to act on divisive rhetoric.",
      sourceName: "Citizen Digital",
      sourceUrl: "https://citizen.digital/article/kalonzo-insists-opposition-unity-key-to-defeating-ruto-in-2027-n394688",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      activityDate: "2026-10-10",
      activityType: "Rally",
      location: "Uhuru Park, Nairobi",
      headline: "Accepts Wiper NDC's nomination as 2027 presidential candidate",
      keyQuotesOrSummary:
        "“With a deep sense of duty and high resolve, I accept your nomination to be your presidential candidate for the 2027 General Election.” He pledged a 'Patriotic Administration' focused on jobs, affordable healthcare, a 24-hour economy and education reform.",
      sourceName: "K24 Digital",
      sourceUrl: "https://k24.digital/411/kalonzo-endorsed-as-2027-presidential-candidate",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      activityDate: "2026-11-01",
      activityType: "Speech",
      location: "Lavington, Nairobi",
      headline: "Booed at Linda Mwananchi HQ launch; Wiper insists ambitions stand",
      keyQuotesOrSummary:
        "Kalonzo was heckled while addressing the unveiling of Linda Mwananchi Movement headquarters; Wiper said his presidential ambition 'must be taken seriously' and that the opposition must not sideline his candidature in coalition talks.",
      sourceName: "Capital FM",
      sourceUrl: "https://capitalfm.africa/kalonzo-to-opposition-take-my-2027-presidential-ambitions-seriously/",
    },
    {
      leaderId: id["rigathi-gachagua"],
      activityDate: "2026-11-08",
      activityType: "Rally",
      location: "Kajiado County",
      headline: "Kajiado opposition rally — reaffirms single-candidate commitment",
      keyQuotesOrSummary:
        "At the rally, Gachagua said United Opposition leaders remained committed to backing a single presidential candidate to challenge President Ruto in 2027; the flagbearer is yet to be named and no coalition body has endorsed one.",
      sourceName: "Uzalendo News",
      sourceUrl: "https://uzalendonews.co.ke/jubilee-delegates-convene-in-nairobi-to-endorse-fred-matiangi-for-2027",
    },
    {
      leaderId: id["rigathi-gachagua"],
      activityDate: "2026-12-07",
      activityType: "Media Interview",
      location: "Nairobi",
      headline: "Coalition timeline: flagbearer could be named ~100 days to the vote",
      keyQuotesOrSummary:
        "Gachagua argued the opposition could extend flagbearer talks toward May 2027, citing the Kibaki 2002 precedent (73 days to the election); Sifuna prefers February 2027, Kalonzo's camp favoured December 2026.",
      sourceName: "Time News",
      sourceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
    },
    {
      leaderId: id["rigathi-gachagua"],
      activityDate: "2026-06-09",
      activityType: "Media Interview",
      location: "Nairobi",
      headline: "Reacts to High Court upholding his impeachment",
      keyQuotesOrSummary:
        "After the 8 June 2026 ruling, Gachagua urged supporters to remain calm, said he was 'ready for any outcome', added that he expected 'justice for Rigathi Gachagua and millions of his supporters', and his legal team vowed to appeal to the Court of Appeal.",
      sourceName: "BBC News",
      sourceUrl: "https://www.bbc.com/news/articles/cy8d9e47dgro",
    },
  ]);

  /* ── Rumours & fact-checks ───────────────────────────────────────── */
  await db.insert(rumoursClaims).values([
    {
      leaderId: id["fred-matiangi"],
      dateSpotted: "2026-11-15",
      claimText: "Claim that 'the United Opposition has secretly settled on Matiang'i as the joint 2027 flagbearer'.",
      status: "Unverified Rumour",
      factCheckNote:
        "As of 30 December 2026 no coalition body has endorsed a single flagbearer; Jubilee has settled its own candidate and Gachagua has said talks continue. Treat any 'done deal' claim as unverified — negotiations are public and ongoing.",
      sourceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
    },
    {
      leaderId: id["fred-matiangi"],
      dateSpotted: "2026-12-05",
      claimText: "Claim that Matiang'i 'signed a secret power-sharing deal with President Ruto'.",
      status: "Debunked",
      factCheckNote:
        "No evidence has been published. Jubilee formally ratified him as its 2027 opposition presidential candidate on 3 December 2026 and is part of the United Opposition's Ruto-challenging negotiations.",
      sourceUrl: "https://citizen.digital/article/matiangi-officially-takes-over-jubilee-party-leadership-n395007",
    },
    {
      leaderId: id["edwin-sifuna"],
      dateSpotted: "2026-09-12",
      claimText: "Claim that 'Sifuna has quietly rejoined ODM's leadership after the fair-hearing ruling'.",
      status: "Debunked",
      factCheckNote:
        "The 18 June 2026 PPDT ruling nullified the first removal but permitted fresh proceedings; ODM re-removed him and the Registrar ratified it on 9 July 2026; he then launched Linda Mwananchi Movement. He holds no ODM office.",
      sourceUrl: "https://mountkenyatimes.co.ke/edwin-sifuna-biography-career-politics-2027-role/",
    },
    {
      leaderId: id["edwin-sifuna"],
      dateSpotted: "2026-12-10",
      claimText: "Claim that 'Sifuna has been offered the running-mate slot by all three opposition camps'.",
      status: "Unverified Rumour",
      factCheckNote:
        "Running-mate discussions have not been publicly disclosed by any camp. Sifuna is a self-declared presidential contender; no offer has been confirmed in credible reporting reviewed by this directory.",
      sourceUrl: "https://www.africa-confidential.com/article/id/16094/pushed-out-of-odm--edwin-sifuna-plots-presidential-bid",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      dateSpotted: "2026-11-03",
      claimText: "Claim that 'Kalonzo has agreed to be President Ruto's 2027 running mate'.",
      status: "Debunked",
      factCheckNote:
        "Wiper leaders publicly rejected the claim (Mombasa branch, 3 November 2026): 'Kalonzo will not be President Ruto's running mate… Wiper does not associate itself with the UDA ideology.' Kalonzo is Wiper's 2027 flagbearer.",
      sourceUrl: "https://www.standardmedia.co.ke/amp/politics/article/2001561431/wiper-members-endorse-kalonzo-as-presidential-candidate-threaten-to-go-it-alone",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      dateSpotted: "2026-11-27",
      claimText: "Claim that 'Wiper will go it alone if Kalonzo is not picked as the opposition flagbearer'.",
      status: "Partially True",
      factCheckNote:
        "Wiper branch officials (Mombasa, Nov 2026) publicly warned they would 'go it alone' if Kalonzo is not the joint pick — an intra-party position, not formal party policy, and Kalonzo has since reaffirmed commitment to a single opposition candidate.",
      sourceUrl: "https://www.standardmedia.co.ke/amp/politics/article/2001561431/wiper-members-endorse-kalonzo-as-presidential-candidate-threaten-to-go-it-alone",
    },
    {
      leaderId: id["rigathi-gachagua"],
      dateSpotted: "2026-06-09",
      claimText: "Claim that 'the High Court ruling bars Gachagua from ever holding office again'.",
      status: "Partially True",
      factCheckNote:
        "The 8 June 2026 ruling upheld the Senate's impeachment and constitutional bar on holding public office; his Supreme Court bench-composition challenge collapsed on 18 December 2026, but the merits appeal (Court of Appeal) is pending and he has vowed to fight on.",
      sourceUrl: "https://www.bbc.com/news/articles/cy8d9e47dgro",
    },
    {
      leaderId: id["rigathi-gachagua"],
      dateSpotted: "2026-12-01",
      claimText: "Claim that 'Infotrak says Gachagua leads the 2027 race at 34%'.",
      status: "Debunked",
      factCheckNote:
        "The Infotrak Research and Consulting survey (1 December 2026) placed Matiang'i at 7% nationally and 15% among preferred opposition flagbearers. No Infotrak 2027 topline matching the 34% claim exists; the figure is fabricated.",
      sourceUrl: "https://uzalendonews.co.ke/jubilee-delegates-convene-in-nairobi-to-endorse-fred-matiangi-for-2027",
    },
  ]);

  /* ── Sample public submissions (pending moderation) ──────────────── */
  await db.insert(publicSubmissions).values([
    {
      leaderId: id["edwin-sifuna"],
      submissionType: "Daily Update",
      details:
        "Senator Sifuna held a public town-hall in Mumias (20 December 2026) on devolution and youth employment; see the livestream recording and local coverage attached via the link.",
      evidenceUrl: "https://time.news/edwin-sifuna-urges-opposition-to-agree-on-single-presidential-flagbearer/",
      reviewed: false,
      reviewDecision: "",
    },
    {
      leaderId: id["kalonzo-musyoka"],
      submissionType: "Correction / Right of Reply",
      details:
        "Wiper secretariat formally requests the profile clarify that the 10 October 2025 NDC endorsement was by 'National Delegates Conference' (not 'Congress') and to attach the endorsement certificate link already public.",
      evidenceUrl: "https://k24.digital/411/kalonzo-endorsed-as-2027-presidential-candidate",
      reviewed: false,
      reviewDecision: "",
    },
    {
      leaderId: id["rigathi-gachagua"],
      submissionType: "Court Update",
      details:
        "Court of Appeal gave directions on 19 November 2026 in Gachagua's appeal against Petition E565/2024; next mention expected in Q1 2027. Attaching neutral court notice reference for the Cases tab.",
      evidenceUrl: "https://nairobilawmonthly.com/court-allows-gachagua-to-withdraw-impeachment-petitions/",
      reviewed: false,
      reviewDecision: "",
    },
  ]);

  const [lc, tc, cc, ac, rc, ps] = await Promise.all([
    db.select().from(leaders).then((r) => r.length),
    db.select().from(trackRecordItems).then((r) => r.length),
    db.select().from(courtCases).then((r) => r.length),
    db.select().from(dailyActivity).then((r) => r.length),
    db.select().from(rumoursClaims).then((r) => r.length),
    db.select().from(publicSubmissions).then((r) => r.length),
  ]);
  console.log(`Seed complete → leaders:${lc} track_record:${tc} cases:${cc} activity:${ac} rumours:${rc} submissions:${ps}`);
  await getPool().end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
