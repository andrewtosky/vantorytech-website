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
        <p>Or <a href="food-and-beverage.html" style="color:#fff">see how quality checks work on a bottling line</a>.</p>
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
        <p>Or <a href="food-and-beverage.html" style="color:#fff">see how quality checks work on a bottling line</a>.</p>
      </div>''',
}

GUIDES = [RECALLS, LABELLING]
