"""Text for the guide pages built by build_guides.py. Plain HTML strings. Australian spelling, no em dashes."""

EXT = 'rel="noopener" target="_blank"'

RECALLS = {
    'file': 'food-recalls-australia.html',
    'crumb': 'Food recalls in Australia',
    'topic': 'Quality',
    'title_tag': 'Food Recalls in Australia: Main Causes and How Manufacturers Prevent Them',
    'h1': 'Food recalls in Australia: the main causes and how manufacturers prevent them',
    'description': 'Australian food recall statistics, what the Food Standards Code requires of manufacturers, why undeclared allergens cause most recalls, and practical ways to stop them on the line.',
    'lead': 'What the latest FSANZ figures show, what the law expects of manufacturers, and the practical steps that stop the most common recalls before product leaves your site.',
    'toc': [('numbers', 'How many recalls happen'), ('causes', 'The main causes'), ('allergens', 'Why allergens lead'),
            ('law', 'What the law requires'), ('cost', 'What a recall costs you'), ('prevent', 'How to prevent the common causes'),
            ('ready', 'Recall readiness checklist'), ('cameras', 'Where cameras help')],
    'body': '''      <div class="guide-summary">
        <h2>In short</h2>
        <ul>
          <li>Australia had 92 food recalls in 2025, above the 10-year average of 87.</li>
          <li>Undeclared allergens are the biggest single cause, and the most common root cause is a packaging error: the right food in the wrong pack, or a label that does not match the recipe.</li>
          <li>Manufacturers, wholesalers and importers must have a written recall plan under Standard 3.2.2 of the Food Standards Code.</li>
          <li>Most recalls start with a simple mistake at changeover. Checking every pack, not a sample, is the most direct way to stop them.</li>
        </ul>
      </div>

      <h2 id="numbers">How many food recalls happen in Australia?</h2>
      <p>Food Standards Australia New Zealand (FSANZ) coordinates food recalls in Australia and publishes the numbers each year. There were <strong>92 recalls in 2025</strong>, compared with a 10-year average of 87, and <strong>866 recalls</strong> between 2016 and 2025. FSANZ notes an upward trend over the decade, with ups and downs from year to year.</p>
      <p>Not every recall means food made someone sick. Many are precautionary, raised because a business found a problem before anyone was harmed. But every one costs the business that made the product.</p>

      <h2 id="causes">The main causes of food recalls</h2>
      <p>FSANZ breaks recalls down by cause. Over the five years from 2021 to 2025:</p>
      <div style="overflow-x:auto">
      <table class="guide-table">
        <thead><tr><th scope="col">Cause</th><th scope="col">Recalls, 2021 to 2025</th><th scope="col">Most common detail</th></tr></thead>
        <tbody>
          <tr><td>Undeclared allergens</td><td>197</td><td>Milk, wheat and gluten, tree nuts</td></tr>
          <tr><td>Microbial contamination</td><td>91</td><td>Listeria (40%), Salmonella (20%), E. coli (14%)</td></tr>
          <tr><td>Foreign matter</td><td>60</td><td>Plastic (32%), metal (25%), glass (18%)</td></tr>
          <tr><td>Chemical</td><td>20</td><td>Ethylene oxide and thebaine</td></tr>
          <tr><td>Biotoxins</td><td>14</td><td></td></tr>
        </tbody>
      </table>
      </div>
      <p>Undeclared allergens were the top cause in every one of those years, ranging from 38% of all recalls in 2025 to 57% in 2024.</p>

      <h2 id="allergens">Why undeclared allergens lead the list</h2>
      <p>An undeclared allergen recall happens when a food contains an allergen, such as milk, egg, peanut or wheat, that is not declared on its label. For someone with a food allergy, that can be life threatening, which is why these recalls are taken so seriously.</p>
      <p>FSANZ reports that the most common root cause is <strong>packaging errors</strong>. Accidental cross contact during production and problems checking supplier ingredients also play a big part. On a real line, that usually looks like one of these:</p>
      <ul>
        <li><strong>The wrong pack at changeover.</strong> Product from the new run goes into film, labels or cartons left over from the last run.</li>
        <li><strong>Similar looking variants.</strong> Two flavours share the same bottle or tray and only the label colour differs.</li>
        <li><strong>Old artwork.</strong> A recipe changes, but superseded labels are still in the store room and get used.</li>
        <li><strong>A supplier change.</strong> A new ingredient brings an allergen the old one did not, and nobody updates the label.</li>
        <li><strong>Cross contact.</strong> Cleaning between allergen and non-allergen runs is incomplete.</li>
      </ul>
      <p>Since February 2024, Plain English Allergen Labelling (PEAL) has also required allergens to be shown in bold in the ingredient list, with a separate "Contains" statement. That makes the rules clearer for shoppers, but it does not stop the wrong label going on the pack. Our <a href="food-labelling-requirements.html">food labelling requirements checklist</a> covers PEAL in more detail.</p>

      <h2 id="law">What the law requires of manufacturers</h2>
      <p>Under <strong>Standard 3.2.2</strong> of the Australia New Zealand Food Standards Code, food businesses that manufacture, wholesale or import food must be able to recall unsafe food. In practice, that means:</p>
      <ul>
        <li><strong>A written recall plan</strong> that you follow if a recall is needed and can show to an authorised officer on request.</li>
        <li><strong>Clear responsibilities and contacts,</strong> distribution records showing where each batch went, and arrangements to notify customers, the public and retailers.</li>
        <li><strong>Lot identification on packaged food,</strong> under Standard 1.2.2, so you can tell exactly which batches are affected.</li>
        <li><strong>Contacting the food enforcement agency</strong> in the state or territory where your head office is, and FSANZ, as quickly as possible when a recall may be needed.</li>
      </ul>
      <p>FSANZ publishes a recall plan template, a step by step guide and a checklist on its <a href="https://www.foodstandards.gov.au/business/food-recalls" {EXT}>food recalls page</a>. FSANZ also recommends running a practice recall so the plan works when you need it.</p>

      <h2 id="cost">What a recall costs you</h2>
      <p>The stock is usually the smallest part. A recall also brings:</p>
      <ul>
        <li>Freight and labour to pull product back from distribution centres and stores.</li>
        <li>Destruction or rework of the affected stock.</li>
        <li>Line time lost while the cause is found and fixed.</li>
        <li>Charges and penalties from retail customers, and closer scrutiny at the next audit.</li>
        <li>A public recall notice with your brand on it, and the trust that takes much longer to rebuild.</li>
      </ul>

      <h2 id="prevent">How to prevent the most common causes</h2>
      <h3>Packaging and labelling errors</h3>
      <ul>
        <li>Clear the line of all packaging from the last run at every changeover, and record that it was done.</li>
        <li>Check the first pack of every run against the approved artwork, and have a second person sign it off.</li>
        <li>Destroy superseded labels and film as soon as artwork changes, rather than storing them.</li>
        <li>Scan packaging barcodes at changeover so the line cannot start with the wrong material.</li>
        <li>Check every pack after the labeller and coder, not a sample every 30 minutes. See our <a href="date-code-checks.html">date code checks guide</a> for how.</li>
      </ul>
      <h3>Allergen cross contact</h3>
      <ul>
        <li>Schedule allergen runs last where you can, and validate the clean before the next product.</li>
        <li>Keep a current allergen matrix for every product and ingredient.</li>
      </ul>
      <h3>Supplier changes</h3>
      <ul>
        <li>Ask suppliers to tell you of any change to ingredients or processing, and review specifications at least once a year.</li>
        <li>Treat a new ingredient as a label change until you have proved it is not.</li>
      </ul>
      <h3>Foreign matter and microbial risks</h3>
      <ul>
        <li>Use metal detection or X-ray inspection matched to your products, and test them every shift.</li>
        <li>Keep your HACCP plan current, with environmental monitoring for Listeria in ready-to-eat areas.</li>
      </ul>

      <h2 id="ready">Recall readiness checklist</h2>
      <ul class="checklist">
        <li>We have a written recall plan, and everyone named in it knows their role.</li>
        <li>Every pack carries a readable lot code that links to a production record.</li>
        <li>We can list every customer who received a given batch within an hour.</li>
        <li>We know who to call at our state food enforcement agency and at FSANZ.</li>
        <li>We have run a practice recall in the last 12 months.</li>
        <li>Changeover checks for packaging and labels are recorded on every run.</li>
        <li>Superseded labels and packaging are destroyed, not stored.</li>
        <li>Supplier ingredient changes trigger a label review.</li>
      </ul>

      <h2 id="cameras">Where AI cameras help</h2>
      <p>The causes above are mostly human mistakes on busy lines. A camera mounted after the labeller or coder does not get tired at 3am or skip a check at handover. For every pack, it can:</p>
      <ul>
        <li><strong>Confirm the right label is on the product</strong> that is running, using the artwork set at changeover.</li>
        <li><strong>Read the best before or use by date and the batch code,</strong> and check they match the run.</li>
        <li><strong>Flag missing, crooked or damaged labels</strong> and smudged codes.</li>
        <li><strong>Alert an operator or reject the pack</strong> straight away, and keep an image of every result for audits.</li>
      </ul>
      <p>That turns a sample every 30 minutes into a check on every pack, and gives you a record to show your customer or auditor if anything is questioned.</p>

      <p class="guide-note">This guide is general information to help you think about your site. It is not legal advice. Figures are from FSANZ recall statistics published in 2026. Rules change and every site is different, so check the current requirements with FSANZ, your state food authority or a qualified adviser.</p>
'''.replace('{EXT}', EXT),
    'faq': [
        ('How many food recalls are there in Australia each year?', 'There were 92 food recalls in Australia in 2025, according to FSANZ, compared with a 10-year average of 87.'),
        ('What is the most common reason for a food recall in Australia?', 'Undeclared allergens. They were the leading cause every year from 2021 to 2025, and the most common root cause was a packaging error.'),
        ('Do food manufacturers need a recall plan?', 'Yes. Under Standard 3.2.2 of the Food Standards Code, businesses that manufacture, wholesale or import food must have a written recall plan and follow it if a recall is needed.'),
        ('Who do I contact if I need to recall food?', 'Contact the food enforcement agency in the state or territory where your head office is, and FSANZ, as quickly as possible. FSANZ coordinates food recalls in Australia.'),
        ('What is the difference between a trade recall and a consumer recall?', 'A trade recall pulls product back from distribution centres and wholesalers before it reaches shoppers. A consumer recall also reaches food already sold to the public, and is usually announced publicly.'),
        ('How can we stop the wrong label going on a product?', 'Clear all packaging from the last run at changeover, check the first pack against approved artwork, destroy superseded labels, and check every pack after the labeller, for example with a camera that confirms the right label for the product that is running.'),
    ],
    'cta': '''      <div class="guide-cta">
        <h2>Check every label and date code, not just a sample</h2>
        <p>Vantory helps Australian food and drink makers catch the wrong label, a missing allergen statement or a wrong date before product leaves the site, using AI cameras on the lines you already have.</p>
        <a class="btn btn-primary" href="plan.html">Get a free solution plan</a>
        <p>Or <a href="solutions.html#quality" style="color:#fff">see how quality checks work</a>.</p>
      </div>''',
}

LABELLING = {
    'file': 'food-labelling-requirements.html',
    'crumb': 'Food labelling requirements',
    'topic': 'Quality',
    'title_tag': 'Food Labelling Requirements in Australia: A Checklist for Manufacturers',
    'h1': 'Food labelling requirements in Australia: a checklist for manufacturers',
    'description': 'What must go on a packaged food label in Australia, from allergens and date marking to the nutrition panel and country of origin, plus how to keep labels right on the production line.',
    'lead': 'What has to be on a packaged food label, which rule each item comes from, and how to make sure the right label ends up on every pack.',
    'toc': [('who', 'Who sets the rules'), ('checklist', 'The label checklist'), ('allergens', 'Allergens and PEAL'),
            ('dates', 'Date marking and lot codes'), ('nip', 'Nutrition information panel'), ('origin', 'Country of origin'),
            ('line', 'Where labels go wrong on the line'), ('control', 'How to keep labels right')],
    'body': '''      <div class="guide-summary">
        <h2>In short</h2>
        <ul>
          <li>Most packaged food in Australia must show its name, a lot code, the supplier's name and address, allergens, ingredients, a date mark, a nutrition panel, storage directions where needed, and country of origin.</li>
          <li>The rules mostly sit in the Australia New Zealand Food Standards Code. Country of origin is regulated by the ACCC, and weights and measures by the National Measurement Institute.</li>
          <li>Since February 2024, allergens must be in bold in the ingredient list, with a separate "Contains" statement.</li>
          <li>A label can be perfectly compliant on paper and still cause a recall if it ends up on the wrong product. Checks on the line matter as much as artwork approval.</li>
        </ul>
      </div>

      <h2 id="who">Who sets the food labelling rules?</h2>
      <ul>
        <li><strong>Food Standards Australia New Zealand (FSANZ)</strong> writes the Australia New Zealand Food Standards Code, which covers most of what goes on a label.</li>
        <li><strong>State and territory food authorities</strong> enforce the Code, and can help with questions about specific products.</li>
        <li><strong>The ACCC</strong> regulates country of origin labelling under the Country of Origin Food Labelling Information Standard 2016.</li>
        <li><strong>The National Measurement Institute</strong> regulates weight and measure statements.</li>
      </ul>

      <h2 id="checklist">The food label checklist</h2>
      <p>For most packaged food sold in Australia, check that your label includes:</p>
      <div style="overflow-x:auto">
      <table class="guide-table">
        <thead><tr><th scope="col">Item</th><th scope="col">Rule</th><th scope="col">What it means</th></tr></thead>
        <tbody>
          <tr><td>Name of the food</td><td>Standard 1.2.2</td><td>A name that shows the true nature of the food. Fruit yoghurt must contain fruit.</td></tr>
          <tr><td>Lot identification</td><td>Standard 1.2.2</td><td>A code that identifies the batch, so it can be traced and recalled.</td></tr>
          <tr><td>Supplier name and address</td><td>Standard 1.2.2</td><td>The business name and a street address in Australia or New Zealand.</td></tr>
          <tr><td>Allergens and warnings</td><td>Standard 1.2.3</td><td>All listed allergens declared, however small the amount, plus any required warning or advisory statements.</td></tr>
          <tr><td>Ingredient list</td><td>Standard 1.2.4</td><td>Ingredients in descending order by weight, with food additives listed by their function and name or number.</td></tr>
          <tr><td>Date marking</td><td>Standard 1.2.5</td><td>A use by or best before date in the right format.</td></tr>
          <tr><td>Storage and directions for use</td><td>Standard 1.2.6</td><td>Where needed to keep the food safe or prepare it properly.</td></tr>
          <tr><td>Nutrition information panel</td><td>Standard 1.2.8</td><td>Energy and key nutrients per serving and per 100 g or 100 mL.</td></tr>
          <tr><td>Characterising ingredients</td><td>Standard 1.2.10</td><td>The percentage of key ingredients named or pictured, such as "Strawberry (9%)".</td></tr>
          <tr><td>Country of origin</td><td>Country of Origin Food Labelling Information Standard 2016</td><td>Where the food was grown, produced, made or packed. Many foods need the standard mark.</td></tr>
          <tr><td>Weight or volume</td><td>National trade measurement rules</td><td>An accurate quantity statement on the main panel.</td></tr>
        </tbody>
      </table>
      </div>
      <p>All required information must be in English, legible and clearly contrasting with the background. Small packages and some foods, such as food made and packed on the premises it is sold from, have exemptions from parts of this list. Check Standard 1.2.1 for exactly what applies to your products.</p>

      <h2 id="allergens">Allergens and Plain English Allergen Labelling (PEAL)</h2>
      <p>Plain English Allergen Labelling took full effect on 25 February 2024. Under Standard 1.2.3:</p>
      <ul>
        <li><strong>Allergens must use set names:</strong> wheat, fish, crustacean, mollusc, egg, milk, lupin, peanut, soy, sesame, and each tree nut by name, such as almond, cashew or walnut. Barley, oats and rye are declared when they contain gluten.</li>
        <li><strong>Allergens are shown in bold</strong> in the ingredient list, in a font no smaller than the other ingredients, for example maltodextrin (<strong>wheat</strong>).</li>
        <li><strong>A separate summary statement</strong> starting with "Contains", such as "<strong>Contains milk</strong>", must sit right next to the ingredient list. If wheat contains gluten, gluten must also appear in the summary.</li>
        <li><strong>Sulphites</strong> are declared at 10 mg/kg or more.</li>
        <li><strong>"May contain" statements</strong> are not regulated by the Food Standards Code, but must still be accurate.</li>
      </ul>
      <p>The transition period has ended. Food labelled before 25 February 2024 under the old rules could only be sold until 25 February 2026. See FSANZ's <a href="https://www.foodstandards.gov.au/business/labelling/allergen-labelling" {EXT}>allergen labelling guidance</a> for examples.</p>

      <h2 id="dates">Date marking and lot codes</h2>
      <p>Food that must be eaten by a certain date for health or safety reasons needs a <strong>use by</strong> date. Most other packaged food needs a <strong>best before</strong> date, unless its shelf life is two years or more. The format depends on shelf life: day and month for three months or less, and month and year for longer. Every pack also needs a lot code.</p>
      <p>Getting the date right is as much about the coder as the artwork. Our <a href="date-code-checks.html">date code checks guide</a> covers why codes go wrong at changeover and how to check every pack.</p>

      <h2 id="nip">The nutrition information panel</h2>
      <p>Most packaged food needs a nutrition information panel under Standard 1.2.8, showing energy, protein, fat, saturated fat, carbohydrate, sugars and sodium, per serving and per 100 g or 100 mL. Extra nutrients must be listed if you make a claim about them. The Health Star Rating is voluntary.</p>
      <p>In March 2026, FSANZ abandoned its proposal to show added sugars separately in the panel, so there is no change to current requirements. Total sugars must still be declared.</p>

      <h2 id="origin">Country of origin labelling</h2>
      <p>Most food sold at retail must show where it comes from. The ACCC splits food into two groups:</p>
      <ul>
        <li><strong>Priority foods,</strong> which is most food, including meat, dairy, bread, juice, sauces and fruit and vegetables. Food grown, produced or made in Australia needs the three part standard mark: the kangaroo logo, a bar chart showing the share of Australian ingredients, and a statement. Food packed in Australia generally needs the bar chart and a statement.</li>
        <li><strong>Non-priority foods,</strong> such as confectionery, biscuits and snack food, soft drinks, bottled water, tea, coffee and alcohol, need only a text statement.</li>
      </ul>
      <p>The ACCC's <a href="https://www.accc.gov.au/business/advertising-and-promotions/country-of-origin-food-labelling" {EXT}>country of origin guidance</a> explains which mark to use.</p>

      <h2 id="line">Where labels go wrong on the line</h2>
      <p>Most labelling recalls are not caused by artwork that breaks the rules. They are caused by the right artwork ending up on the wrong product, or the wrong date being printed. FSANZ reports that packaging errors are the most common root cause of undeclared allergen recalls, the biggest cause of food recalls in Australia. Common ways it happens:</p>
      <ul>
        <li>Labels or film from the last run left on the line at changeover.</li>
        <li>Flavours or sizes with near identical packs.</li>
        <li>Superseded labels still in stock after a recipe change.</li>
        <li>The coder still set to the last product's date or shelf life.</li>
        <li>Labels missing, crooked or torn, or codes smudged and unreadable.</li>
      </ul>
      <p>Read more in our guide to <a href="food-recalls-australia.html">food recalls in Australia and how to prevent them</a>.</p>

      <h2 id="control">How to keep labels right on every pack</h2>
      <ol>
        <li><strong>Approve artwork against a checklist,</strong> like the one above, with a second person signing off allergens and dates.</li>
        <li><strong>Control label stock.</strong> Destroy superseded labels as soon as artwork changes.</li>
        <li><strong>Clear the line at changeover,</strong> and record that all packaging from the last run has gone.</li>
        <li><strong>Verify the first pack</strong> of every run against the approved artwork.</li>
        <li><strong>Check every pack during the run.</strong> Barcode scanners confirm the packaging, and AI cameras after the labeller and coder can confirm the right label, a readable date and batch code, and a straight, undamaged label on every pack.</li>
        <li><strong>Keep the records</strong> so you can show an auditor or customer what was checked on any shift.</li>
      </ol>

      <h2>Food label checklist to print</h2>
      <ul class="checklist">
        <li>Name of the food reflects what it is</li>
        <li>Lot code present and readable</li>
        <li>Supplier name and Australian or New Zealand street address</li>
        <li>Allergens in bold in the ingredient list, using the required names</li>
        <li>"Contains" summary statement next to the ingredient list</li>
        <li>Ingredients in descending order by weight</li>
        <li>Correct use by or best before date, in the right format</li>
        <li>Storage and directions for use, where needed</li>
        <li>Nutrition information panel</li>
        <li>Percentage of characterising ingredients</li>
        <li>Country of origin statement or standard mark</li>
        <li>Weight or volume statement</li>
        <li>All text in English, legible and clearly contrasting</li>
      </ul>

      <p class="guide-note">This guide is general information to help you check your labels. It is not legal advice. Rules change and some products have their own requirements, so check the current Food Standards Code, ACCC guidance and your state food authority, or speak to a qualified adviser.</p>
'''.replace('{EXT}', EXT),
    'faq': [
        ('What information must be on a food label in Australia?', 'Most packaged food needs the name of the food, a lot code, the supplier name and address, allergen declarations and warnings, an ingredient list, a date mark, storage and directions where needed, a nutrition information panel, the percentage of characterising ingredients, country of origin and a weight or volume statement.'),
        ('Who regulates food labelling in Australia?', 'FSANZ writes the Food Standards Code and state and territory food authorities enforce it. The ACCC regulates country of origin labelling, and the National Measurement Institute regulates weights and measures.'),
        ('What is PEAL?', 'Plain English Allergen Labelling. Since 25 February 2024, allergens must use set names, be shown in bold in the ingredient list and be repeated in a separate "Contains" statement next to the ingredient list.'),
        ('Do I have to show added sugars on the nutrition panel?', 'No. FSANZ abandoned its added sugars labelling proposal in March 2026. Total sugars must still be declared in the nutrition information panel.'),
        ('Does every food need a best before date?', 'No. Food with a shelf life of two years or more generally does not need a best before date. Food that must be eaten by a certain date for safety needs a use by date.'),
        ('Do small packages need a full label?', 'Small packages have exemptions from some requirements, but still need key information such as allergen declarations. Check Standard 1.2.1 of the Food Standards Code for what applies to your product.'),
    ],
    'cta': '''      <div class="guide-cta">
        <h2>Make sure the right label is on every pack</h2>
        <p>Vantory helps Australian food and drink makers check every label, allergen statement and date code on the line, with AI cameras that clamp on and plug in.</p>
        <a class="btn btn-primary" href="plan.html">Get a free solution plan</a>
        <p>Or <a href="solutions.html#quality" style="color:#fff">see how quality checks work</a>.</p>
      </div>''',
}

GUIDES = [RECALLS, LABELLING]


TRAFFIC = {
    'file': 'traffic-management-plan.html',
    'crumb': 'Traffic management plan',
    'topic': 'Safety',
    'date': '2026-12-15', 'date_text': '15 December 2026',
    'title_tag': 'Traffic Management Plan for Warehouses and Factories (with Template)',
    'h1': 'Traffic management plan for warehouses and factories, with a template',
    'description': 'How to write a workplace traffic management plan for forklifts and pedestrians in an Australian warehouse or factory: what it must cover, the controls regulators expect, and a template you can copy.',
    'lead': 'What a traffic management plan needs to cover, the controls Australian regulators expect for forklifts and people, and a simple template you can copy for your site.',
    'toc': [('why', 'Why it matters'), ('law', 'What the law expects'), ('steps', 'How to write one'), ('controls', 'Controls, best first'),
            ('template', 'Template to copy'), ('review', 'Keeping it current'), ('cameras', 'Where cameras help')],
    'body': '''      <div class="guide-summary">
        <h2>In short</h2>
        <ul>
          <li>A traffic management plan sets out how forklifts, trucks and people move around your site without colliding.</li>
          <li>Australian work health and safety laws require you to eliminate, or if that is not reasonably practicable, minimise the risk of vehicles hitting people. A written plan is how most sites show they have done that.</li>
          <li>The best controls separate people and vehicles physically. Signs, hi-vis and training help, but they are the last line of defence.</li>
          <li>Review the plan whenever work, layout or equipment changes, and after any incident or near miss.</li>
        </ul>
      </div>

      <h2 id="why">Why it matters</h2>
      <p>Forklifts are one of the most common causes of serious injury in Australian warehouses and factories. In Victoria alone, WorkSafe reports that eight people have been killed in forklift incidents since 2019, three of them pedestrians working nearby, and that on average more than one worker a week is seriously injured after being struck by a forklift or a falling load.</p>
      <p>Regulators are acting on it. WorkSafe Victoria began a state-wide forklift inspection program in 2024 focused on manufacturing, postal and warehousing, and reported more than $2.4 million in fines and undertakings across 16 forklift prosecutions in the 12 months before.</p>

      <h2 id="law">What the law expects</h2>
      <p>Under work health and safety laws, a person conducting a business or undertaking must first try to remove traffic hazards altogether. Where that is not reasonably practicable, the risk must be minimised so far as is reasonably practicable, including the risk of vehicles colliding with people or objects. In Victoria, the Occupational Health and Safety Regulations 2017 set out how employers must identify forklift hazards and control the risks.</p>
      <p>You must also consult the people doing the work, including forklift operators, contractors and health and safety representatives, when identifying hazards and deciding on controls.</p>
      <p>Regulators publish their own guidance and templates, including Safe Work Australia's <a href="https://www.safeworkaustralia.gov.au/sites/default/files/2021-04/Traffic-Management-Information-Sheet.PDF" {EXT}>workplace traffic management information sheet</a>, WorkSafe Victoria's guide to <a href="https://www.worksafe.vic.gov.au/developing-forklift-traffic-management-plan" {EXT}>developing a forklift traffic management plan</a> and SafeWork NSW's <a href="https://www.safework.nsw.gov.au/__data/assets/pdf_file/0003/1416261/Traffic_management_plan_template.pdf" {EXT}>traffic management plan template</a>.</p>

      <h2 id="steps">How to write a traffic management plan</h2>
      <ol>
        <li><strong>Draw a site map.</strong> Mark every door, dock, aisle, racking run, walkway, crossing, parking area and blind corner.</li>
        <li><strong>Map how things move.</strong> Show where forklifts, trucks and pedestrians go, and when. Shift changes, deliveries and breaks are usually the busiest times.</li>
        <li><strong>Find the collision points.</strong> Anywhere people and vehicles share space or cross paths, plus reversing areas and loading docks. Use past incidents and near misses, and ask your operators.</li>
        <li><strong>Choose controls for each point,</strong> starting with the strongest. See the next section.</li>
        <li><strong>Write down the rules.</strong> Speed limits, right of way, one-way routes, who may enter each zone and what they must wear.</li>
        <li><strong>Train and tell everyone,</strong> including visitors, drivers and contractors, before they enter the floor.</li>
        <li><strong>Set review dates</strong> and the events that trigger an earlier review.</li>
      </ol>

      <h2 id="controls">Controls, best first</h2>
      <p>Regulators expect you to use the most effective controls you reasonably can, usually several together.</p>
      <h3>Remove or reduce vehicle use</h3>
      <ul>
        <li>Replace forklifts with lower-risk equipment such as pallet jacks or conveyors where you can.</li>
        <li>Plan routes so forklifts work near people less often, and use one-way routes that avoid reversing.</li>
      </ul>
      <h3>Separate people and vehicles</h3>
      <ul>
        <li>Physical barriers, rails, bollards and fenced walkways between pedestrian and vehicle areas.</li>
        <li>Pedestrian crossings with barrier gates where walkways cross forklift routes.</li>
        <li>Exclusion zones around loading, racking work and reversing areas, and a safety zone for truck drivers during loading.</li>
        <li>Delivery and parking areas placed away from where people walk.</li>
      </ul>
      <h3>Make vehicles easier to see and slower</h3>
      <ul>
        <li>Speed limits backed by speed-limiting devices, not just signs.</li>
        <li>Warning lights, reversing cameras and alarms, and pedestrian proximity devices on forklifts.</li>
        <li>Fixed mirrors at blind corners, good lighting and clear floor markings.</li>
      </ul>
      <h3>Rules, training and protective equipment</h3>
      <ul>
        <li>Signs for speed limits, crossings and exclusion zones.</li>
        <li>High-visibility clothing for everyone on the floor.</li>
        <li>Licensed operators, inductions for visitors and contractors, and clear communication such as radios or agreed hand signals at docks.</li>
      </ul>

      <h2 id="template">Traffic management plan template</h2>
      <p>Copy this structure into your own document and fill it in for each area of your site.</p>
      <div style="overflow-x:auto">
      <table class="guide-table">
        <thead><tr><th scope="col">Section</th><th scope="col">What to write</th></tr></thead>
        <tbody>
          <tr><td>1. Site and scope</td><td>Site address, areas covered, date, version and who owns the plan.</td></tr>
          <tr><td>2. Site map</td><td>A marked-up plan showing vehicle routes, walkways, crossings, exclusion zones, docks and parking.</td></tr>
          <tr><td>3. Vehicles and people</td><td>Types and number of forklifts and trucks, who operates them, and who else works or visits each area.</td></tr>
          <tr><td>4. Hazards and collision points</td><td>Each point where people and vehicles meet, how often, and past incidents or near misses there.</td></tr>
          <tr><td>5. Controls</td><td>For each hazard: the controls in place, starting with separation, and who maintains them.</td></tr>
          <tr><td>6. Site rules</td><td>Speed limits, right of way, one-way routes, zone entry rules, hi-vis and phone rules.</td></tr>
          <tr><td>7. Loading and unloading</td><td>Dock procedures, driver safety zone, communication method and who may be in the area.</td></tr>
          <tr><td>8. Visitors and contractors</td><td>Sign-in, induction, escort and where they may walk.</td></tr>
          <tr><td>9. Training and licences</td><td>Operator licences, induction records and refresher dates.</td></tr>
          <tr><td>10. Monitoring and review</td><td>How you check the plan is followed, review dates, review triggers and who signs off.</td></tr>
          <tr><td>11. Consultation</td><td>Who was consulted, including operators and health and safety representatives, and when.</td></tr>
        </tbody>
      </table>
      </div>

      <h2 id="review">Keeping the plan current</h2>
      <p>WorkSafe Victoria says the plan should be reviewed regularly and revised whenever forklift or pedestrian work practices change. Good triggers for an early review:</p>
      <ul class="checklist">
        <li>An incident or near miss involving a vehicle</li>
        <li>New racking, a new door, dock or layout change</li>
        <li>New forklifts, trucks or other mobile plant</li>
        <li>A change in shifts, delivery times or staffing</li>
        <li>A health and safety representative or worker raises a concern</li>
        <li>Walk-arounds show people are not following the rules</li>
      </ul>

      <h2 id="cameras">Where AI cameras help</h2>
      <p>A plan only works if it is followed on every shift. Most sites already have CCTV covering their aisles and docks, but nobody can watch every screen. AI added to those cameras can:</p>
      <ul>
        <li><strong>Warn in seconds</strong> when a person walks into an exclusion zone or too close to a moving forklift.</li>
        <li><strong>Spot missing hi-vis</strong> and people taking short cuts across vehicle routes.</li>
        <li><strong>Record near misses</strong> with the time, place and a snapshot, so your reviews are based on what actually happens, not just reported incidents.</li>
        <li><strong>Show patterns,</strong> such as the crossing or time of day where most close calls happen, so you know where a barrier or route change would help most.</li>
      </ul>
      <p>It does not replace barriers and separation, but it shows whether your plan is working and where to fix it. Read more in our <a href="forklift-pedestrian-safety.html">forklift and pedestrian safety guide</a>.</p>

      <p class="guide-note">This guide is general information to help you think about your site. It is not legal or safety advice. Figures are from WorkSafe Victoria. Requirements differ between states and every site is different, so check the current guidance from your state regulator and consult your workers and a qualified safety professional.</p>
'''.replace('{EXT}', EXT),
    'faq': [
        ('Is a traffic management plan a legal requirement in Australia?', 'Work health and safety laws require you to eliminate or minimise the risk of vehicles hitting people, so far as is reasonably practicable. Regulators expect a documented traffic management plan wherever forklifts or other vehicles work near people, and inspectors will ask to see it.'),
        ('What should a forklift traffic management plan include?', 'A site map with vehicle routes and walkways, the collision points between people and vehicles, the controls for each point, site rules such as speed limits and right of way, loading procedures, rules for visitors and contractors, training records and review dates.'),
        ('What is the most effective way to protect pedestrians from forklifts?', 'Physical separation: barriers, fenced walkways, gated crossings and exclusion zones. Signs, hi-vis clothing and training help, but they rely on people doing the right thing every time.'),
        ('How often should a traffic management plan be reviewed?', 'Regularly, and whenever forklift or pedestrian work practices change. Review it early after an incident or near miss, a layout change, new vehicles or a change in shifts.'),
        ('Who should be involved in writing the plan?', 'The person responsible for the site, together with forklift operators, other workers in the area, contractors and health and safety representatives. Consultation with workers is a legal requirement when identifying hazards and deciding on controls.'),
        ('Can CCTV help with forklift safety?', 'Yes. AI added to existing cameras can warn when a person enters an exclusion zone or comes too close to a forklift, and record near misses so you can see where your plan needs to change.'),
    ],
    'cta': '''      <div class="guide-cta">
        <h2>See whether your plan is working on every shift</h2>
        <p>Vantory adds AI to the CCTV you already have, to warn your team when people and forklifts get too close and to record near misses automatically.</p>
        <a class="btn btn-primary" href="plan.html">Get a free solution plan</a>
        <p>Or read our <a href="forklift-pedestrian-safety.html" style="color:#fff">forklift and pedestrian safety guide</a>.</p>
      </div>''',
}

AI_MFG = {
    'file': 'ai-in-manufacturing.html',
    'crumb': 'AI in manufacturing',
    'topic': 'Getting started',
    'date': '2026-12-15', 'modified': '2026-12-22', 'date_text': '22 December 2026',
    'title_tag': 'AI in Manufacturing: Practical Uses for Australian Factories',
    'h1': 'AI in manufacturing: practical uses for Australian factories',
    'description': 'Where AI actually helps in an Australian factory today, from safety and quality checks to maintenance and energy, what it costs to start, and how to run a low-risk first trial.',
    'lead': 'Where AI earns its keep on a real factory floor, what it takes to get started, and how to test it on one job before you commit.',
    'toc': [('now', 'Where Australia is now'), ('uses', 'Practical uses'), ('start', 'Where to start'), ('needs', 'What you need'),
            ('cost', 'What it costs'), ('trial', 'Running a first trial'), ('risks', 'Data, trust and control')],
    'body': '''      <div class="guide-summary">
        <h2>In short</h2>
        <ul>
          <li>In factories, the most useful AI today is practical: cameras and sensors that watch for faults, risks and wear that people miss on a busy shift.</li>
          <li>Good first jobs are ones that are repetitive, checked by sampling, and costly when missed: label and date code checks, safety near forklifts, step checks at workstations and machine wear.</li>
          <li>You usually do not need new cameras, a data team or a cloud connection. The AI can run on a unit at your site.</li>
          <li>Start with one job on one line, alerts only, and measure the result before going further.</li>
        </ul>
      </div>

      <h2 id="now">Where Australian businesses are now</h2>
      <p>The federal government's AI Adoption Tracker found that 43% of Australian small and medium businesses reported some use of AI between December 2025 and February 2026. Most of that use is office work such as writing and data analysis. Earlier research by the Australian Industry Group found industrial businesses, including manufacturing, were behind services in adopting AI (38% against 56% in 2024).</p>
      <p>The reasons given for holding back are familiar on the factory floor: not trusting AI to make decisions, not seeing how it applies, and not knowing where to start. The rest of this guide deals with each.</p>

      <h2 id="uses">Practical uses on the factory floor</h2>
      <div style="overflow-x:auto">
      <table class="guide-table">
        <thead><tr><th scope="col">Job</th><th scope="col">What the AI does</th><th scope="col">What it replaces</th></tr></thead>
        <tbody>
          <tr><td>Label and date code checks</td><td>A camera reads the label, use by or best before date and batch code on every pack.</td><td>Sample checks every 30 minutes, and recalls from wrong labels</td></tr>
          <tr><td>Visual quality inspection</td><td>Spots missing caps, low fills, damaged packs and surface defects at line speed.</td><td>Manual inspection and scrapped good product</td></tr>
          <tr><td>Site safety</td><td>Uses existing CCTV to warn when people get too close to forklifts or enter exclusion zones, or when hi-vis is missing.</td><td>Relying on people to notice in time</td></tr>
          <tr><td>Process and step checks</td><td>Checks each step at a workstation is done in order and counts output.</td><td>Rework, complaints and supervisor time</td></tr>
          <tr><td>Machine maintenance</td><td>Sensors track vibration and temperature and warn when a machine drifts from normal.</td><td>Breakdowns mid-run and fixed-interval servicing</td></tr>
          <tr><td>Energy use</td><td>Shows power use by machine and area and flags jumps against a normal day.</td><td>One number on a monthly bill</td></tr>
        </tbody>
      </table>
      </div>
      <p>For more detail, see our guides to <a href="date-code-checks.html">date code checks</a>, <a href="forklift-pedestrian-safety.html">forklift and pedestrian safety</a> and <a href="predictive-maintenance.html">predictive maintenance</a>.</p>

      <h2 id="start">Where to start</h2>
      <p>The best first job usually has four things in common:</p>
      <ul class="checklist">
        <li>It happens many times a shift, so a person can only check a sample.</li>
        <li>A miss is expensive: a recall, an injury, a customer penalty or a stopped line.</li>
        <li>You can see it, so a camera or sensor can measure it.</li>
        <li>You can count the result before and after, such as faults caught, near misses or downtime.</li>
      </ul>
      <p>For most food and drink makers that points to label and date code checks. For warehouses and sites with forklifts, it is often safety monitoring on existing cameras.</p>

      <h2 id="needs">What you need</h2>
      <ul>
        <li><strong>Cameras or sensors.</strong> Existing CCTV often works for safety. Quality checks usually need an industrial camera and lighting on the line, which can clamp on and plug in.</li>
        <li><strong>An on-site AI unit.</strong> A computer beside the line or in a comms room runs the checks, so video and data stay on your site and it keeps working without the internet.</li>
        <li><strong>Examples of good and bad.</strong> Sample products, photos of known faults, or footage of the area, so the system learns what to look for.</li>
        <li><strong>A few hours of your team's time</strong> to agree the goal, review alerts during the trial and decide what happens next. You do not need a data team.</li>
      </ul>

      <h2 id="cost">What it costs to start</h2>
      <p>Costs depend on the job, the number of cameras and how much connects to your existing machines. Australian industry guides put a traditional, fully integrated vision inspection point at tens of thousands of dollars or more. A plug-in trial on one job, using equipment that clamps on and plugs into existing power, can cost far less, and should come with a clear price before you commit.</p>
      <p>Our <a href="example/plan.html">example full plan</a> shows an itemised breakdown for a juice line, with a free feasibility check, a short trial on loaned equipment, and a purchase price only if the trial works.</p>

      <h2 id="trial">How to run a first trial</h2>
      <ol>
        <li><strong>Agree the goal.</strong> Pick one measure, such as wrong labels caught or near misses recorded, and note where you are starting from.</li>
        <li><strong>Test on your own samples first.</strong> Before anything goes on the line, check the system can catch your real faults.</li>
        <li><strong>Run it alerts only.</strong> For the first weeks the AI flags problems to a person and connects to nothing, so it cannot stop or change your line.</li>
        <li><strong>Review weekly.</strong> Look at what was caught, what was missed and any false alarms, and tune.</li>
        <li><strong>Decide on the numbers.</strong> Roll out, adjust or stop, based on the result against the goal you set.</li>
      </ol>

      <h2 id="risks">Data, trust and control</h2>
      <p>Trust is the main reason Australian businesses give for not using AI. On a factory floor, a few rules go a long way:</p>
      <ul>
        <li><strong>People stay in charge.</strong> The AI alerts, and your team decides. Automatic actions such as rejecting a pack come later, only once you trust the results.</li>
        <li><strong>Know where your data is kept.</strong> On your own site is the safest. If it is in the cloud, check that it is stored in Australia. Ask who can access it remotely.</li>
        <li><strong>Keep face recognition off unless you need it.</strong> Safety and quality systems do not need to identify people. If your site has a real need, check the privacy rules first. Tell your workers what the cameras do, and consult them before installing.</li>
        <li><strong>Measure, do not assume.</strong> Ask for results on your own line before you pay for a full rollout.</li>
      </ul>

      <p class="guide-note">This guide is general information. Adoption figures are from the Australian Government AI Adoption Tracker and the Australian Industry Group. Every site is different, so test any system on your own products and processes before relying on it.</p>
'''.replace('{EXT}', EXT),
    'faq': [
        ('How is AI used in manufacturing?', 'Mostly to watch things people cannot watch all the time: cameras that check every label, date code or pack, cameras that warn about people near forklifts, and sensors that warn before a machine breaks down. AI also helps with energy monitoring and checking workstation steps.'),
        ('Do I need new cameras to use AI in my factory?', 'Not always. Safety monitoring can often use the CCTV you already have. Quality checks on a fast line usually need an industrial camera and lighting, which can clamp on and plug in.'),
        ('Does factory AI need the internet or the cloud?', 'No. The AI can run on a unit at your site, so video and data stay with you and it keeps working if the internet drops.'),
        ('How much does AI for a factory cost?', 'It depends on the job and number of cameras. A small plug-in trial on one job can cost far less than a fully integrated system. Ask for an itemised price and a trial before you commit.'),
        ('Will AI replace my workers?', 'In most factories it takes over the repetitive watching and checking, so your team can deal with the problems it finds. People stay in charge of decisions.'),
        ('What is a good first AI project for a factory?', 'A job that happens many times a shift, is costly when missed, can be seen by a camera or sensor, and can be measured before and after. Label and date code checks and forklift safety are common starting points.'),
    ],
    'cta': '''      <div class="guide-cta">
        <h2>Find out what AI could do on your line</h2>
        <p>Tell us about one job that is slow, unsafe or easy to get wrong. We will send you a free plan: where the cameras go, what they check, how a trial would run and what it would cost.</p>
        <a class="btn btn-primary" href="plan.html">Get a free solution plan</a>
        <p>Or <a href="solutions.html" style="color:#fff">see our solutions</a>.</p>
      </div>''',
}

GUIDES += [TRAFFIC, AI_MFG]
