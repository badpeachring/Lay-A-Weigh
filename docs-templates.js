(()=>{
  const ITEMS=[
    {id:'quest_new',name:'New Installation Client Questionnaire',sub:'Full 5-section commercial intake form (verbatim master)'},
    {id:'quest_retop',name:'Retop & Repair Client Questionnaire',sub:'Full 5-section retop & floor health intake form'},
    {id:'outreach',name:'Legacy Client Outreach Newsletter',sub:'Sydney Flooring Solutions -> The Bespoke Renewal intro'},
    {id:'warranty',name:'Commercial Limited Warranty',sub:'Full 2-Yr New Install / 1-Yr Retop commercial warranty'},
    {id:'welcome',name:'Welcome, Care & Compliance Manual',sub:'Complete keeper care, PSI cap, vinegar wash & 4-yr cycle'},
    {id:'atcost',name:'Extended At-Cost Service Addendum',sub:'Years 3-4 or Years 3-5 preferred 0%-markup protection'},
    {id:'preinstall',name:'Pre-Install Site Readiness Sign-Off',sub:'1-wk dry gate, CSP 3-5, power, forklift & 12-hr shift check'},
    {id:'spec',name:'System Technical Spec & Lifespan Sheet',sub:'55 Shore A, VRP-111, 31-37 deg bevels, lifespan table & bios'},
    {id:'spot',name:'Spot Repair & Diagnostic Audit Guide',sub:'Rebound test, acoustic sounding & prohibited chemicals'}
  ];

  function build(id,ctx={}){
    const client=ctx.client||'[Zoo / Facility Name]';
    const room=ctx.room||'[Barn / Enclosure]';
    const date=ctx.date||new Date().toISOString().slice(0,10);
    const isNew=ctx.isNew!==false;
    const psi=ctx.psi||'2,500';
    const atWin=ctx.atCost==='3yr'?'Years 3 through 5 (+3 Full Years post-warranty)':'Years 3 through 4 (bridging directly to the Year-4 Proactive Retop)';
    const warrTerm=isNew?'TWO (2) YEARS (New Full System Installation)':'ONE (1) YEAR (Structural / Proactive Retop System)';

    if(id==='quest_new'){
      return {
        title:`COMMERCIAL QUESTIONNAIRE: NEW SYSTEM INSTALLATION - ${client.toUpperCase()}`,
        body:`Hi ${client} Team,

To ensure our commercial proposal and mobilization timeline are mathematically accurate to your facility's layout and mechanical constraints, please reply to this email, copy the text block below, and insert your data directly into the blank spaces provided.

You can attach all requested layout photos, videos, and floor plan documents directly to this email reply.

1. PROJECT SCOPE & LOGISTICS
- Target Installation Area & Housed Species (e.g., Rhino Stall, Hippo Basin): ${room !== '[Barn / Enclosure]' ? room : '____________________'}
- Estimated Total Footprint (Square Footage): ____________________
- Prevailing Wage Requirement: Does this project fall under local or federal prevailing wage determinations? [ ] Yes / [ ] No
- Target Execution Window: When are you trying to have this work completed? ____________________

2. FIELD LOGISTICS & SUPPLY CHAIN
- Exact Freight Delivery Address (For supplier shipping quotes): ____________________
- Offloading Capabilities: Do you have a functional loading dock or a forklift available on-site to unload heavy material pallets? [ ] Yes / [ ] No
- Climate-Controlled / Shaded Storage: Is there a shaded or covered storage area available on-site to shield raw liquid chemical components prior to installation? [ ] Yes / [ ] No
- Tax Status: Is the facility registered as a tax-exempt entity? [ ] Yes / [ ] No

3. SITE POWER, VENTILATION & OPERATIONAL ACCESS
- On-Site Power Requirements: Does the facility have four dedicated 15 to 20 amp 120V circuits available on-site for our equipment? [ ] Yes / [ ] No
- Barn Air Flow & Ventilation: Is the barn capable of high-volume air flow and proper ventilation to accommodate the operation of a propane-powered grinder? [ ] Yes / [ ] No
- Equipment Clearance Dimensions: What are the exact clearance dimensions of the largest doorway or access gate our equipment must pass through?
  Width: ________ feet | Height: ________ feet
- Operational Shift Preference: Which deployment schedule best suits your facility's operational workflow?
  [ ] Day Shift Operation
  [ ] Night Shift Operation
- Footprint Access Metrics: Will our crew have immediate access to the entirety of the stated square footage simultaneously, or will the area need to be phased/divided due to operational constraints?
  [ ] Full, uninterrupted access to the entire square footage
  [ ] Phased access required (Please specify constraints): ____________________
- Daily Crew Access Window: What shift lengths can your facility support for our installation crew?
  [ ] Standard 8-Hour Shifts
  [ ] Flexible 12-Hour Shifts
  (Note: It is our preference to utilize 12-hour days when possible. Our installation process is governed by strict chemical reaction and curing windows; once specific application steps begin, our crew must reach exact termination points. Restricting the work window to 8 hours often forces us to stop operations significantly earlier in the day to avoid mid-step chemical lock, which directly extends the total calendar days on-site and increases overall project costs.)

4. SUBSTRATE CONCRETE CONDITION
- Estimated Slab Age: ____________________ (e.g., New/Under 28 days, mature 60+ days, 10+ years)
- Slab Surface Finish: ____________________ (e.g., Slick/Power-Troweled, Broom Finish, Peeling Paint/Coating)
- Substrate Moisture Metrics: Have you observed visible concrete sweating or structural dampness in this zone? [ ] Yes / [ ] No
- Pre-Arrival Curing Isolation: Can the animals be fully relocated and the slab kept completely dry with continuous fan air circulation for one full week prior to our arrival? [ ] Yes / [ ] No (Note: Answering No requires a technical shift to a dual-layer moisture-blocker primer matrix.)
- Concrete Profile Prep (CSP 3-5): Our structural specifications mandate a concrete surface profile of CSP 3 to CSP 5 achieved via mechanical grinding or shot blasting to ensure a permanent system bond. How would you prefer to handle this operational scope?
  [ ] The Bespoke Renewal, LLC will include the mechanical prep, grinding, and profiling directly in our commercial proposal.
  [ ] The Zoo assumes responsibility for sourcing and managing an independent contractor to deliver a verified, clean CSP 3-5 profile prior to our crew's arrival.

5. REQUIRED SITE VISUALS & DOCUMENTS
Please attach the following files directly to your email reply:
- Facility Floor Plan: If available, please provide a copy of the architectural floor plan or schematic layout for the barn/facility.
- High-Resolution Photos: Capture the overall slab footprint, close-ups of all drain perimeters, structural joints, door thresholds, and any uneven surface conditions.
- Video Walk-through: Provide a continuous video walk-through tracking the slope, structural layout, and macro environment of the habitat.

Once we receive this dataset and verify your visual attachments, we will compile a finalized, itemized commercial bid for your review. Thank you for your cooperation.

Best regards,
Seth McNab
COO, The Bespoke Renewal, LLC
(254) 265-5275 | TheBespokeRenewal@gmail.com`
      };
    }

    if(id==='quest_retop'){
      return {
        title:`COMMERCIAL QUESTIONNAIRE: FLOOR RETOP & REPAIR - ${client.toUpperCase()}`,
        body:`Hi ${client} Team,

To ensure our commercial proposal and mobilization timeline are mathematically accurate to your facility's layout and mechanical constraints, please reply to this email, copy the text block below, and insert your data directly into the blank spaces provided.

You can attach all requested layout photos, videos, and floor plan documents directly to this email reply.

1. PROJECT SCOPE & LOGISTICS
- Target Installation Area & Housed Species (e.g., Giraffe Habitat, Elephant Stall): ${room !== '[Barn / Enclosure]' ? room : '____________________'}
- Estimated Total Footprint (Square Footage): ____________________
- Prevailing Wage Requirement: Does this project fall under local or federal prevailing wage determinations? [ ] Yes / [ ] No
- Target Execution Window: When are you trying to have this work completed? ____________________

2. FIELD LOGISTICS & SUPPLY CHAIN
- Exact Freight Delivery Address (For supplier shipping quotes): ____________________
- Offloading Capabilities: Do you have a functional loading dock or a forklift available on-site to unload heavy material pallets? [ ] Yes / [ ] No
- Climate-Controlled / Shaded Storage: Is there a shaded or covered storage area available on-site to shield raw liquid chemical components prior to installation? [ ] Yes / [ ] No
- Tax Status: Is the facility registered as a tax-exempt entity? [ ] Yes / [ ] No

3. SITE POWER & OPERATIONAL ACCESS
- 110V Power Availability: Is standard 110V power available within 100 feet of the installation zone? [ ] Yes / [ ] No
- Operational Shift Preference: Which deployment schedule best suits your facility's operational workflow?
  [ ] Day Shift Operation
  [ ] Night Shift Operation
- Footprint Access Metrics: Will our crew have immediate access to the entirety of the stated square footage simultaneously, or will the area need to be phased/divided due to operational constraints?
  [ ] Full, uninterrupted access to the entire square footage
  [ ] Phased access required (Please specify constraints): ____________________
- Daily Crew Access Window: What shift lengths can your facility support for our installation crew?
  [ ] Standard 8-Hour Shifts
  [ ] Flexible 12-Hour Shifts
  (Note: It is our preference to utilize 12-hour days when possible. Our installation process is governed by strict chemical reaction and curing windows; once specific application steps begin, our crew must reach exact termination points. Restricting the work window to 8 hours often forces us to stop operations significantly earlier in the day to avoid mid-step chemical lock, which directly extends the total calendar days on-site and increases overall project costs.)

4. PRE-EXISTING RUBBER FLOOR HEALTH
- Current Floor Age: ____________________ years
- Sub-Surface Delamination: Are there active bubbles, soft spots, or signs of trapped fluid migration beneath the current rubber system? [ ] Yes / [ ] No
- Chronological Duration of Failure: If bubbles, blisters, or delamination are present, roughly how long has the condition persisted? ____________________
- Surface Wear Condition: Describe the current structural texture (e.g., smooth/eroded texture, high-traffic pitting, physical gouges from sharp objects/tools):
  ____________________
- Prior Repair Tracking: Has this floor only been repaired using our proprietary system materials, or have other outside products or compounds ever been applied to the floor?
  ____________________

5. REQUIRED SITE VISUALS & DOCUMENTS
Please attach the following files directly to your email reply:
- Facility Floor Plan: If available, please provide a copy of the architectural floor plan or schematic layout for the barn/facility.
- High-Resolution Photos: Capture the overall floor layout, close-ups of all drain perimeters, door thresholds, high-traffic wear areas, and any active bubbles or peeling sections.
- Video Walk-through: Provide a continuous video walk-through tracking the current layout, consistency, and macro environment of the habitat.

Once we receive this dataset and verify your visual attachments, we will compile a finalized, itemized commercial bid for your review. Thank you for your cooperation.

Best regards,
Seth McNab, COO
The Bespoke Renewal, LLC
(254) 265-5275 | TheBespokeRenewal@gmail.com`
      };
    }

    if(id==='outreach'){
      return {
        title:`CLIENT INTRODUCTION & INVENTORY AUDIT - ${client.toUpperCase()}`,
        body:`Date: ${date}
Dear ${client} Animal Care & Facilities Team,

I am writing to introduce our organization following a recent ownership transition. Sydney Flooring Solutions is now operating under our new corporate name, The Bespoke Renewal.

As the new owners, our goal is to continue the mission established by Joe Grubic: providing long-term structural relief for animals housed on hard concrete substrates through our premier Lay-A-Weigh(R) resilient flooring system. We are proud to honor Joe's dedication to animal welfare while continuing to support the more than 60 zoological and wildlife facilities across the country that have trusted our installations over the last few decades.

Our records indicate that ${client} has utilized our specialized flooring systems within its animal care environments. Because our archival files stretch back to 1998, and data management tracking has evolved over the last 10 to 15 years, we want to ensure we have an accurate inventory of the specific installations currently within your facility.

1. LONG-TERM CAPITAL PRESERVATION & DIAGNOSTIC TESTING
The longevity of our floors - many of which have been performing consistently in high-traffic barns for 10 to 15 years - highlights the durability of the system. However, within indoor holding environments, continuous exposure to ammonia from animal waste and heavy sanitizing chemicals causes natural aging over time. This ongoing chemical exposure gradually causes the wear layer to become more brittle and absorbent. Furthermore, for facilities housing larger animals, the mechanical friction from heavy feet and hooves will physically sand down the wear layer over years of continuous use.

To maximize the lifecycle of your existing infrastructure and manage the natural aging of the system, we recommend a proactive technical maintenance cycle tailored to your facility:
- The Value of a 4-Year Re-Top: Executing a scheduled re-top approximately every 4 years structurally rejuvenates the floor. Beyond preserving the non-porous density required for easy sanitization, a re-top completely refreshes the surface texture to maintain critical slip resistance and applies a fresh coat of protective aliphatic paint.
- Preventing Advanced Surface Wear: If a system is left unmaintained past the 8 to 12-year mark, the advanced surface degradation makes it significantly harder to successfully bond a new re-top. Proactive maintenance protects the core system during its operational life.
- Diagnostic Integrity Inspections: Regardless of use, elastomeric mats will naturally harden over a 20-year timeline due to chemical aging, a process that accelerates in habitats housing larger animals. To track the health of your installation, our site audits include specialized testing: rebound resilience testing to measure the remaining compression and cushion of the base mats, alongside acoustic hammer testing to map the structural integrity of the chemical bond across the entire subfloor.

2. SPECIES SUITABILITY & AZA COMPLIANCE
Our Lay-A-Weigh(R) systems are engineered to provide specialized joint support and substrate safety for almost any animal in your care. We are actively consulting with facilities to help them navigate the updated Association of Zoos and Aquariums (AZA) mandate regarding elephant care, which requires 24-hour access to a soft substrate.

While our floors are highly versatile, we prioritize long-term performance by identifying specific behavioral exclusions. Due to destructive mechanical behaviors, we do not recommend our standard systems for rooting species (such as swine), large clawed animals (such as exotic felids), or primates capable of targeted manual peeling. For virtually all other hoofstock, megafauna, avian exhibits, and general holdings, our systems provide the ideal balance of durability and animal welfare. We are fully available to provide detailed engineering estimates for any upcoming barn renovations or new habitats.

3. NEXT STEPS
Since organizational structures change over time, we want to ensure we are communicating with the correct department. Could you please let us know if you are the best point of contact to assist us in auditing your current flooring inventory and discussing our diagnostic maintenance testing? If this falls under a different capital facilities or operations manager, we would greatly appreciate it if you could point us in the right direction.

Thank you for your time, and we look forward to continuing our partnership with ${client}.

Best regards,
Seth McNab
COO, The Bespoke Renewal, LLC
(254) 265-5275 | TheBespokeRenewal@gmail.com`
      };
    }

    if(id==='warranty'){
      return {
        title:`LAY A WEIGH(R) LIMITED COMMERCIAL WARRANTY - ${client.toUpperCase()}`,
        body:`EFFECTIVE DATE: ${date}
FACILITY: ${client}
ENCLOSURE / AREA: ${room}
COVERAGE TIER: ${warrTerm}

1. COMMERCIAL COVERAGE SCOPE
The Bespoke Renewal, LLC (TBR) warrants the installed Lay A Weigh(R) engineered monolithic zoological flooring system against material formulation failure, premature wear-layer breakdown under normal husbandry use, and adhesive bond delamination from the prepared substrate for ${warrTerm} beginning on the date of substantial completion.

2. TECHNICAL SUBSTRATE & SYSTEM STANDARDS
This warranty applies to installations executed under TBR field protocol: mechanical concrete profiling to ICRI CSP 3-5, verified subfloor dryness (Tramex <= 4.5% / ASTM F1869 MVER compliance with VRP-111 moisture mitigation where required), monolithic encapsulation of 3/4″ non-vulcanized mats or hand-pack rubber matrix, 31-37 deg doorway bevel transitions, and dual-coat aliphatic wear sealers.

3. MANDATORY MAINTENANCE & OPERATING CONDITIONS
To preserve full warranty coverage, facility staff must observe the following husbandry and sanitation standards:
- Cure Hold Before Turnover: Maintain minimum 24 hours cure prior to light human foot traffic and 48 to 72 hours cure prior to full megafauna or hoofstock reintroduction.
- Pressure Washing Limit: Do not exceed ${psi} PSI using a 25 deg to 40 deg wide fan nozzle held at least 12 inches off the wear surface. Zero-degree, pinpoint, and rotary turbo nozzles are strictly prohibited.
- Sanitation Chemistry: Use water, squeegees, mild neutral veterinary detergents, enzymatic cleaners, or 10% vinegar descaling solutions to neutralize urine salts. Avoid unapproved industrial solvents or harsh caustics.
- Active Drainage: Floor and trench drains must remain clear so water and waste drain freely. Chronic standing water voids moisture-related adhesion coverage.
- Proactive Maintenance Cycle: Scheduled sacrificial wear-coat retopping every 4 to 6 years (3-4 years for heavy megafauna) preserves the monolithic waterproof seal and protects the 20-35 year elastomeric mat core.

4. EXPLICIT EXCLUSIONS
This warranty does not cover:
- Destructive mechanical behaviors from excluded species (rooting swine, large clawed exotic felids, or primates capable of targeted manual edge peeling) unless engineered under a separate written addendum.
- Mechanical gouging caused by steel skid-steer buckets, sharp forks, dragged metal pallets, or unpadded gate drops.
- Hydrostatic vapor pressure exceeding specified moisture barrier ratings, structural concrete slab cracking/heaving, or third-party alterations/coatings (including store-bought epoxy, silicone, or DRYLOK applied over Lay A Weigh(R)).

5. DIAGNOSTIC CLAIMS & REMEDIATION
Upon written notice with photos, TBR will conduct an inspection (including acoustic hammer sounding and rebound verification) and repair warranted adhesion or material defects at no charge for materials and labor during the active term.

Authorized by:
Jon S. Spann, CEO  |  Seth McNab, COO
The Bespoke Renewal, LLC  •  2115 Washington Ave, Waco, TX 76701
Phone: (254) 265-5275  |  Email: TheBespokeRenewal@gmail.com`
      };
    }

    if(id==='welcome'){
      return {
        title:`WELCOME, DAILY CARE & COMPLIANCE MANUAL - ${client.toUpperCase()}`,
        body:`DATE: ${date}
FACILITY: ${client}  |  ENCLOSURE / AREA: ${room}

Welcome to The Bespoke Renewal, LLC. Your new Lay A Weigh(R) resilient flooring system is engineered as a monolithic, watertight orthopedic foundation (55 Shore A durometer) designed to relieve joint impact, protect foot and hoof pads, insulate against cold concrete, and deliver calibrated wet traction.

1. POST-INSTALL CURE & RETURN-TO-SERVICE
- Light Keeper Foot Traffic: Minimum 24 hours after final aliphatic topcoat (ambient 55-85 deg F with continuous indirect air circulation).
- Full Animal Reintroduction: Minimum 48 to 72 hours cure prior to heavy hoofstock or megavertebrate loading.

2. DAILY WASHING & SANITATION PROTOCOL
- Routine Washdowns: Low-to-medium pressure rinse with squeegees and standard AZA-approved mild detergents or enzymatic veterinary cleaners.
- Urine Salt Descaling: Periodically apply a 10% white vinegar neutralization rinse to break down mineral and ammonia salt buildup without harming the aliphatic wear coat.
- Pressure Washer Cap: Never exceed ${psi} PSI. Always use a 25 deg to 40 deg fan nozzle kept at least 12 inches from the surface. Never use zero-degree or turbo spinning tips.
- Drain Maintenance: Keep drains clear daily to prevent chronic standing water.

3. MECHANICAL & ENRICHMENT HANDLING
- Equip skid-steers, tractors, and floor scrapers with rubber or polyurethane cutting edges.
- Do not drop sharp steel gates, scrape metal forks across thresholds, or drag sharp-edged enrichment directly across bare wear surfaces.

4. PROACTIVE LIFECYCLE & RETOP SCHEDULE
Unlike rolled rubber mats that trap urine in open seams, your Lay A Weigh(R) core base mat can perform for 20 to 35 years when the top sacrificial wear coat is refreshed on schedule:
- Heavy Megafauna (3,000-14,000+ lbs — Elephants, Rhinos, Hippos): Core 20-25 yrs | Retop every 3-4 yrs.
- Medium Hoofstock (1,000-3,000 lbs — Giraffes, Camels, Cattle, Tapirs): Core 25-30 yrs | Retop every 4-5 yrs.
- Light Traffic (Under 1,000 lbs — Zebras, Okapi, Penguins, Tortoises): Core 35 yrs | Retop every 5-6 yrs.

5. PROHIBITED FIELD PATCHES
Never apply hardware-store epoxy, silicone caulk, or DRYLOK onto a Lay A Weigh(R) floor. Incompatible chemistry prevents proper retop adhesion. If you spot a gouge or worn pivot zone, snap two photos with a tape measure and contact us early.

Support & Field Ops: Seth McNab, COO  |  (254) 265-5275  |  TheBespokeRenewal@gmail.com`
      };
    }

    if(id==='atcost'){
      return {
        title:`EXTENDED AT-COST SERVICE PROTECTION ADDENDUM - ${client.toUpperCase()}`,
        body:`EFFECTIVE DATE: ${date}
FACILITY: ${client}  |  ENCLOSURE / AREA: ${room}
PROTECTION WINDOW: ${atWin}

1. PURPOSE OF PREFERRED-CLIENT ADDENDUM
The Bespoke Renewal, LLC (TBR) stands behind long-term capital preservation for our zoological partners. Following expiration of your standard Limited Commercial Warranty, this Addendum activates Extended At-Cost Service Protection for ${atWin}.

2. AT-COST BILLING TERMS (0% COMMERCIAL MARKUP)
During this extended window, any localized surface remediation, bevel repair, or structural patch work outside normal wear will be billed strictly at TBR's verified direct hard costs (raw materials, freight, mobilization, lodging, and direct crew labor) with zero commercial profit markup.

3. ELIGIBILITY & COMPLIANCE REQUIREMENTS
Coverage under this Addendum requires:
- Documented adherence to the Welcome & Daily Compliance Manual (<= ${psi} PSI wash limit, 25-40 deg fan tip, active floor drainage, and approved cleaners).
- Exclusive use of genuine TBR / Lay A Weigh(R) chemistry for any repairs (no third-party epoxies or incompatible sealants).
- Prompt photo notification upon observing exposed granules, drain-edge lifting, or localized impact damage before fluid migration reaches the base mat.

4. YEAR-4 PROACTIVE RETOP BRIDGE
Completing a scheduled Year-4 wear-coat retop restores full monolithic waterproofing, refreshes species-calibrated slip resistance, and keeps the underlying 3/4″ elastomeric mat core performing for decades without a costly full tear-out.

Facility Representative: ___________________________   Date: ___________
TBR Authorized Officer: ___________________________   Date: ___________
The Bespoke Renewal, LLC  •  (254) 265-5275  •  TheBespokeRenewal@gmail.com`
      };
    }

    if(id==='preinstall'){
      return {
        title:`PRE-INSTALLATION SITE READINESS & BIOSECURITY SIGN-OFF - ${client.toUpperCase()}`,
        body:`DATE: ${date}
FACILITY: ${client}  |  ENCLOSURE / AREA: ${room}

To maintain predictable schedules, protect animal biosecurity, and prevent standby fees or mid-step chemical lock, please verify all readiness items prior to crew mobilization:

1. PRE-ARRIVAL ISOLATION & DRYING GATE
[ ] Animals fully relocated for the entire installation plus 48-72 hour post-coating cure window.
[ ] Slab thoroughly washed and isolated with continuous high-velocity fan air circulation for ONE (1) FULL WEEK prior to crew arrival.
[ ] Substrate moisture verified dry (Tramex <= 4.5% / ASTM F1869 MVER tested; dual-coat VRP-111 approved if slab cannot dry 7 days prior).
[ ] Concrete Surface Profile (ICRI CSP 3-5) responsibility confirmed (included in TBR bid or completed by verified zoo contractor).

2. POWER, VENTILATION & ACCESS LOGISTICS
[ ] Four (4) dedicated 15-20 amp 120V circuits available within 100 feet of the work zone.
[ ] High-volume barn airflow and ventilation confirmed if propane-powered planetary grinders are deployed.
[ ] Doorway and gate clearance dimensions verified for grinding and mixing gear.
[ ] Loading dock or forklift available on-site for 4'x6' mat pallets and 5-gal chemical pails.
[ ] Clean, dry, shaded or climate-controlled storage area reserved for liquid polyurethane/epoxy components.
[ ] On-site waste receptacle / dumpster provided by facility for crew disposal.

3. SHIFT SCHEDULE & ZERO-FOOTPRINT PROTOCOL
[ ] Daily crew shift window confirmed (Flexible 12-hour shifts preferred to hit chemical termination points without extending calendar days).
[ ] Ambient air and concrete slab temperature maintained between 55 deg F and 85 deg F.
[ ] TBR Zero-Footprint commitments active: 100% OSHA Table 1 HEPA silica dust containment, multi-pass magnetic FOD sweeps, and scheduling loud grinding around keeper feedings and animal rest cycles.

Facility Representative Signature: ___________________________   Date: ___________
Title / Department: ________________________________________`
      };
    }

    if(id==='spec'){
      return {
        title:`LAY A WEIGH(R) TECHNICAL SPECIFICATION & LIFESPAN GUIDE - ${client.toUpperCase()}`,
        body:`PROJECT: ${client} - ${room}
DATE: ${date}
CORPORATE HERITAGE: The Bespoke Renewal, LLC (carrying forward the 22-year founding legacy of Sydney Flooring Solutions & inventor Joe Grubic across 60+ zoological facilities nationwide).

1. SYSTEM ARCHITECTURE & MATERIAL MATRIX
- Mechanical Prep: Diamond grinding or scarification to ICRI CSP 3-5 under OSHA Table 1 HEPA dust containment.
- Moisture Defense: High-build epoxy moisture vapor barrier (Tufflex VRP-111: 1 coat up to 10 lb MVER, 2 coats up to 15 lb MVER; Tramex dry gate <= 4.5%).
- Orthopedic Core (Full System): 3/4″ Non-Vulcanized Engineered Rubber Mats (4'x6', supple 55 Shore A durometer) bedded into Structural Epoxy (#3 Kit) and full polyurethane Base Polymer Underbed matrix.
- Seamless Encapsulation & Bevels: Hand-troweled doorway bevel aprons (31 deg to 37 deg) terminating flush to thresholds and drains; flood-grouted seams with Rubber Base Compound.
- Calibrated Traction & Finish: Base Polymer Wear Layer broadcast with custom Fine (avian/penguin) or 2:1 Fine/Rough (megafauna/hoofstock) rubber granules + silica sand, sealed with dual coats of UV- and urine-resistant Aliphatic Colorcoat AL / Eco-Tuff with first-coat accelerator.

2. SYSTEM LIFESPAN & RETOP STANDARDS
- Heavy Impact / Large Mass (3,000-14,000+ lbs — Elephants, Rhinos, Hippos): Core Mat 20-25 Years | Retop every 3-4 Years.
- Medium Loading / High Pivot (1,000-3,000 lbs — Giraffes, Camels, Cattle, Tapirs): Core Mat 25-30 Years | Retop every 4-5 Years.
- Light Loading / High Traffic (Under 1,000 lbs — Zebras, Okapi, Apes, Penguins, Tortoises): Core Mat 35 Years | Retop every 5-6 Years.

3. WHOLE-ANIMAL HEALTH & ZERO-FOOTPRINT BIOSECURITY
- Replaces unyielding concrete (0% deflection) and seamed barn mats (urine traps) with a 100% monolithic, watertight, thermally insulated orthopedic substrate aligned with AZA 24-hour soft-substrate elephant standards.
- Behavioral Exclusions: Standard systems are not recommended for rooting swine, large clawed exotic felids, or edge-peeling primates.
- Zero-Footprint Site Protocol: HEPA silica containment, multi-pass magnetic sweeps for 100% FOD elimination, propane grinders where ventilated, and auditory coordination around animal care cycles.
- Proven Value (Detroit Zoo 14-Year Rhino Audit): Field rebound testing confirmed 70-75% core elasticity retained at Year 14, enabling a targeted structural retop that saved $70,000+ vs. full tear-out while adding up to 8 years of service life.

4. LEADERSHIP & FIELD OPERATIONS
- Jon S. Spann, CEO (Strategy, Bidding & Finance)
- Seth McNab, COO (Field Operations, Diagnostics & Installations)
- Avery Decker, Director of Animal Welfare & Keeper Relations
Contact: (254) 265-5275 | TheBespokeRenewal@gmail.com | 2115 Washington Ave, Waco, TX 76701`
      };
    }

    return {
      title:`SPOT REPAIR, DIAGNOSTICS & KEEPER INSPECTION PROTOCOL - ${client.toUpperCase()}`,
      body:`FACILITY: ${client}  |  ENCLOSURE / AREA: ${room}  |  DATE: ${date}

1. MONTHLY KEEPER WALKTHROUGH (5 MINUTES)
- Inspect high-pivot and high-wear zones: hydraulic gate thresholds, shift doors, waterers, feed chutes, and favored standing spots for topcoat color loss or exposed rubber granules.
- Check perimeter coves, 31-37 deg doorway bevels, and trench drain edges for lifting, trapped debris, or standing water.
- Listen for hollow sounding spots when rolling carts or tapping edges.

2. TBR ON-SITE DIAGNOSTIC BENCHMARKS
When evaluating an existing floor (especially at Year 4 or 8+ years), TBR performs three quantitative field tests:
- 4-lb Steel Ball Vertical Rebound Test (36″ drop vs. 16″ fresh baseline): >= 13.5″ (~85%+) indicates a strong core ideal for retop (+8 yrs life); 11″-13″ (~70-80%) is viable for structural retop with Year-4 verification; < 11″ indicates core hardening where full rip-out is recommended.
- Acoustic Hammer Sounding: Full-floor grid tap mapping solid chemical bond vs. localized (<15%) or widespread (>15%) delamination.
- Slab Moisture Testing: ASTM F1869 MVER (<=3 lb standard, 3-10 lb 1-coat VRP-111, 10-15 lb 2-coat VRP-111) and Tramex Mode 5 dry gate (<=4.5%).

3. EARLY REPORTING & INTERIM SAFETY RULES
- Catching wear early allows targeted top-coat renewal and saves up to 70% compared to full rip-out.
- STRICT CHEMICAL PROHIBITION: Never apply store-bought epoxy, silicone, roofing tar, or DRYLOK over a Lay A Weigh(R) floor. Incompatible products contaminate the rubber matrix and prevent future structural bonding.
- Keep any damaged edge clean and dry; snap 2 well-lit photos with a tape measure beside the spot and email to TheBespokeRenewal@gmail.com.

Field Ops & Diagnostics: Seth McNab, COO | (254) 265-5275 | TheBespokeRenewal@gmail.com`
    };
  }
  window.LAW_DOCS={ITEMS,build};
})();