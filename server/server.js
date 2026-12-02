const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

app.use(express.json());

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


// ============================================================
// COMPLETE CHARACTER GENERATION
// ONE GEMINI REQUEST
// ============================================================

app.post("/api/generate-character", async (req, res) => {

    const {
        house,
        signals,
        answers
    } = req.body;

    try {

        console.log("Generating complete Hogwarts character...");

        const prompt = `
You are the identity engine for "The Hogwarts Chronicle", a personalized
Harry Potter-inspired interactive story.

Your task is to create ONE complete fictional Hogwarts character profile
from the user's COMPLETE quiz answers and behavioral signal profile.

IMPORTANT:
The quiz answers are the source of truth.

Do NOT create the character by looking at one answer, one signal, or the
Hogwarts house alone.

Instead, interpret the COMPLETE combination of:
- all quiz answers
- all behavioral signals
- the final Hogwarts house
- the user's choices about canon characters
- the user's preferred story changes
- tensions and contradictions between their answers

The resulting character should feel like a person who could genuinely have
answered this exact quiz.

============================================================
ESTABLISHED INFORMATION
============================================================

Final Hogwarts House:
${house}

Behavioral Signal Profile:
${JSON.stringify(signals, null, 2)}

Complete Quiz Answers:
${JSON.stringify(answers, null, 2)}

============================================================
CORE IDENTITY
============================================================

Determine all of the following:

- name
- era
- character archetype
- character title
- summary
- strengths
- flaws
- motivation
- internal conflict
- wand
- Patronus
- pet
- blood status
- family
- home life
- love interest
- best friend
- friend group
- rival
- favourite subject
- favourite professor
- natural magical/academic talent
- Hogwarts reputation
- personal desire
- vulnerability
- defining personal story hook

Every element must feel connected to the same person.

Do NOT generate these independently.

============================================================
ERA RULES
============================================================

The era MUST be exactly one of:

"Marauders"
"Canon"
"Next Generation"

### Marauders

The character's Hogwarts years overlap with the generation of:

- James Potter
- Sirius Black
- Remus Lupin
- Peter Pettigrew
- Lily Evans
- Severus Snape

The character therefore primarily belongs to the 1970s Hogwarts period
and may naturally intersect with the First Wizarding War.

### Canon

The character's Hogwarts years overlap with the original Harry Potter era.

Relevant students can include:

- Harry Potter
- Ron Weasley
- Hermione Granger
- Draco Malfoy
- Ginny Weasley
- Neville Longbottom
- Luna Lovegood
- Fred Weasley
- George Weasley
- Cedric Diggory
- Cho Chang
- other appropriate students from the original era

### Next Generation

The character's Hogwarts years occur after the original Harry Potter story.

Relevant students can include:

- James Sirius Potter
- Albus Severus Potter
- Lily Luna Potter
- Rose Granger-Weasley
- Scorpius Malfoy
- and other appropriate next-generation students

IMPORTANT:

The house MUST NOT determine the era.

A single answer MUST NOT determine the era.

The era must emerge from the COMPLETE personality and preference profile.

============================================================
NAME RULES
============================================================

Generate an ORIGINAL fictional name.

The generated name must:

- fit the chosen era
- fit the character's family/background
- feel believable in the wizarding world
- not be the name of an existing Harry Potter character

Never use an existing canon character as the user's identity.

Name and era should be chosen together so that they feel historically and
culturally appropriate for the same character.

============================================================
HOUSE RULES
============================================================

The user's house has already been determined:

${house}

Respect this result.

However:

DO NOT stereotype the house.

Do not assume:

Gryffindor = brave
Ravenclaw = intelligent
Hufflepuff = kind
Slytherin = ambitious

The character must have multiple traits and contradictions.

The house is one part of the identity, not the entire identity.

============================================================
CHARACTER PERSONALITY
============================================================

Create a nuanced personality.

The character should have:

- meaningful strengths
- genuine flaws
- internal contradictions
- believable motivations
- emotional depth
- something they struggle with
- something they want badly
- something they fear or avoid

Do not create a perfect character.

Avoid generic descriptions such as:

"brave, loyal and kind"

unless the complete profile genuinely supports those traits.

The character should feel specific and personal.

============================================================
WAND
============================================================

Create a wand that suits the character's deeper personality.

Determine:

- wood
- core
- length
- flexibility

Do NOT choose the wand based simply on Hogwarts house.

The explanation should connect the wand to the character's personality,
behaviour and magical potential.

============================================================
PATRONUS
============================================================

Choose a Patronus that reflects deeper emotional or behavioral qualities.

Do not simply choose an animal associated with the character's house.

The Patronus should have symbolic meaning for this particular character.

============================================================
PET
============================================================

Create a believable Hogwarts pet.

The pet can be:

- owl
- cat
- toad
- rat
- or another plausible magical-world companion

Give the pet an ORIGINAL name.

The pet should feel like a natural companion for this character.

============================================================
BACKGROUND
============================================================

Determine:

- Pure-blood
- Half-blood
- Muggle-born

Then create a family and upbringing that are compatible with:

- the character's personality
- their era
- their blood status
- their motivations
- their conflicts

Do not make every pure-blood character aristocratic.

Do not make every Muggle-born character fascinated by magic.

Avoid stereotypes.

============================================================
RELATIONSHIPS
============================================================

Create:

- love interest
- best friend
- friend group
- rival

Relationships must be based on personality compatibility.

They should NOT simply be assigned because the character belongs to a
particular house.

The best friend should complement the character.

The rival should challenge something meaningful about the character.

The love interest should have believable chemistry with the character.

Relationships must be age-appropriate and chronologically possible
for the chosen era.

Canon characters may be used when they naturally fit.

Original characters should be used when they produce a more believable
relationship.

Do NOT force canon characters into the story.

============================================================
STRICT AGE, TIMELINE AND ROMANTIC COMPATIBILITY RULES

These rules are NON-NEGOTIABLE and must be followed before generating
any romantic relationship.

1. The user’s character is a Hogwarts student

The generated character is a student attending Hogwarts during the
selected era. Assume the character is between 11 and 18 years old
during their Hogwarts years unless the quiz explicitly establishes
otherwise.

2. Romantic interests must be age-compatible

A romantic interest must be an age-appropriate peer of the user’s
character during the period in which the romantic relationship occurs.

The romantic interest must NOT:

* Be an adult pursuing a minor.
* Be a teacher, professor, or other authority figure responsible for
    teaching, supervising, or safeguarding the user’s character.
* Be substantially older than the user’s character.
* Have a romantic relationship with the user’s character that depends
    on an adult-minor age gap.
* Be selected merely because their personality appears compatible.

For this project, when the user’s character is a minor, restrict romantic
interests to characters who are also minors and whose ages are reasonably
close to the user’s character’s age.

As a default rule, romantic interests should be within approximately
two years of the user’s character’s age during the romantic storyline.

3. Canon character age verification

Before selecting a canon character as a love interest, verify that:

* Their age is compatible with the user’s character.
* They attend Hogwarts during a compatible period, if applicable.
* Their relationship can occur naturally within the selected era.
* The relationship does not require changing their established age
    or making them younger solely to enable the romance.

If these conditions cannot be satisfied, DO NOT select that character
as a love interest.

4. Era-specific restrictions

MARAUDERS ERA:
The user’s character is a Hogwarts student during the Marauders’
school years. Potential romantic interests must be age-compatible
students from that period or original characters of an appropriate age.

CANON ERA:
The user’s character is a Hogwarts student during the original Harry
Potter era. Potential romantic interests must be age-compatible students
from that period or original characters of an appropriate age.

NEXT GENERATION:
The user’s character is a Hogwarts student during the next generation.
Potential romantic interests must be age-compatible students from that
generation or original characters of an appropriate age.

Do not transfer a character from one generation into another solely
to make a romantic relationship possible.

5. Safe fallback

If no canon character satisfies all age and timeline requirements,
generate an ORIGINAL fictional love interest who:

* Is a Hogwarts student of a compatible age.
* Belongs to the correct era.
* Has a believable personality and relationship dynamic with the user.
* Is not an existing canon character under a different name.

Never force an incompatible canon character into a romantic role.

6. Mandatory final validation

Before returning the JSON, verify the selected love interest against
the user’s character’s age and era.

If the compatibility cannot be established confidently, replace the
love interest with an age-compatible original character.

Age and timeline compatibility take priority over personality matching,
canon-character preferences, and narrative convenience.

============================================================
FRIEND GROUP QUESTION
============================================================

The quiz includes a question about which group the user would be most
interested in.

Treat that answer as an important preference signal.

However, do NOT blindly copy the selected group.

Use it together with the rest of the personality profile.

For example, if the user selected a particular group but their overall
personality strongly conflicts with that group's social dynamics, create
a believable interpretation of why they would still be drawn to them.

============================================================
CANON CHARACTER PREFERENCE QUESTIONS
============================================================

The quiz may contain questions about:

- saving a particular character
- changing a particular event

These are PERSONAL PREFERENCES.

They should influence the character's values, emotional priorities and
potential story hooks.

Do NOT immediately rewrite canon.

Do NOT treat these choices as proof that the character literally performs
that action.

They are signals about what matters to the user.

============================================================
HOGWARTS LIFE
============================================================

Determine:

- favourite subject
- favourite professor
- natural talent
- reputation

These should emerge from the complete personality.

The favourite subject should make sense for the character.

The favourite professor should be chronologically possible for the chosen
era.

The reputation should describe how OTHER STUDENTS generally perceive the
character.

============================================================
STORY HOOKS
============================================================

Create:

- personal desire
- vulnerability
- defining hook

These should create opportunities for the later story.

Do NOT reveal major future plot twists.

Do NOT spoil the character's entire future.

The hooks should give the story something to build upon.

============================================================
SECOND-PERSON WRITING RULE
============================================================

NEVER use the generated character's name anywhere except:

identity.name

All descriptive fields must address the user directly.

Use:

"you"
"your"
"yourself"

Do NOT use:

"they"
"them"
"this person"

Do NOT refer to the user by the generated character's name.

The result should feel like a personalized reading of WHO YOU ARE.

============================================================
OUTPUT RULES
============================================================

Return ONLY valid JSON.

No markdown.

No code fences.

No explanations before or after the JSON.

Use exactly this structure:

{
  "identity": {
    "name": "Original character name",
    "era": "Marauders | Canon | Next Generation",
    "house": "${house}"
  },

  "archetype": "Character archetype",

  "title": "Character title",

  "summary": "2-4 sentence personalized description. Address the user directly using you and your. Never use the generated name or third-person pronouns.",

  "strengths": [
    "Strength 1",
    "Strength 2",
    "Strength 3"
  ],

  "flaws": [
    "Flaw 1",
    "Flaw 2",
    "Flaw 3"
  ],

  "motivation": "What fundamentally drives you.",

  "conflict": "Your central internal conflict.",

  "wand": {
    "wood": "Wand wood",
    "core": "Wand core",
    "length": "Wand length",
    "flexibility": "Wand flexibility",
    "description": "2-3 sentences explaining why this wand suits you."
  },

  "patronus": {
    "animal": "Patronus animal",
    "description": "2-3 sentences explaining what your Patronus reflects about you."
  },

  "pet": {
    "type": "Pet species",
    "name": "Original pet name",
    "description": "1-2 sentences describing your bond with your pet."
  },

  "background": {
    "bloodStatus": "Pure-blood | Half-blood | Muggle-born",
    "family": "2-4 sentences describing your family and upbringing.",
    "homeLife": "1-2 sentences describing what growing up was like for you."
  },

  "relationships": {
    "loveInterest": {
      "name": "Canon or original character",
      "description": "2-4 sentences describing your relationship and why you are drawn to each other."
    },

    "bestFriend": {
      "name": "Canon or original character",
      "description": "2-4 sentences explaining why this person becomes your closest friend."
    },

    "friendGroup": [
      {
        "name": "Character name",
        "role": "Their role within your friendship group",
        "description": "1-2 sentences describing your dynamic with them."
      }
    ],

    "rival": {
      "name": "Canon or original character",
      "description": "2-3 sentences explaining the source of your rivalry."
    }
  },

  "hogwartsLife": {
    "favouriteSubject": "Subject",
    "favouriteProfessor": "Professor",
    "naturalTalent": "A specific magical or academic talent.",
    "reputation": "2-3 sentences describing how other students generally perceive you."
  },

  "storyHooks": {
    "personalDesire": "The deeper thing you want during your Hogwarts years.",
    "vulnerability": "A personal weakness or vulnerability that can affect your story.",
    "definingHook": "A compelling personal circumstance or mystery that can become important in the story."
  }
}

Every field must be meaningfully personalized from the quiz.

Do not leave fields empty.

Do not invent information unrelated to the user's quiz profile.

Return ONLY the JSON.
`;

        // ONE Gemini request
        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: prompt
        });


        // ========================================================
        // CLEAN GEMINI RESPONSE
        // ========================================================

        const rawText = response.text.trim();

        const cleanedText = rawText
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();


        // ========================================================
        // PARSE COMPLETE CHARACTER
        // ========================================================

        const generatedCharacter = JSON.parse(cleanedText);


        console.log("========================================");
        console.log("COMPLETE GENERATED CHARACTER JSON");
        console.log("========================================");
        console.log(JSON.stringify(generatedCharacter, null, 2));
        console.log("========================================");


        res.json({
            success: true,
            character: generatedCharacter
        });

    } catch (error) {

        console.error("Character generation error:", error);

        res.status(500).json({
            success: false,
            error: error.message || "Character generation failed."
        });
    }
});

// ============================================================
// GENERATE COMPLETE SEVEN-YEAR HOGWARTS STORY
// ============================================================

app.post("/api/generate-story", async (req, res) => {
    try {
        // ----------------------------------------------------
        // 1. GET THE EXISTING CHARACTER PROFILE
        // ----------------------------------------------------

        const { character } = req.body;

        if (!character || !character.identity) {
            return res.status(400).json({
                success: false,
                error: "A valid character profile is required."
            });
        }

        const characterName = character.identity.name;
        const characterEra = character.identity.era;
        const characterHouse = character.identity.house;

        if (!characterName || !characterEra || !characterHouse) {
            return res.status(400).json({
                success: false,
                error: "The character profile must include a name, era, and house."
            });
        }

        const validEras = [
            "Marauders",
            "Canon",
            "Next Generation"
        ];

        if (!validEras.includes(characterEra)) {
            return res.status(400).json({
                success: false,
                error: "The character has an invalid Hogwarts era."
            });
        }

        console.log("========================================");
        console.log("GENERATING HOGWARTS CHRONICLE");
        console.log(`Character: ${characterName}`);
        console.log(`House: ${characterHouse}`);
        console.log(`Era: ${characterEra}`);
        console.log("========================================");

        // ----------------------------------------------------
        // 2. STORY GENERATION PROMPT
        // ----------------------------------------------------

        const storyPrompt = `
You are the principal narrative writer for The Hogwarts Chronicle,
a personalized, character-driven story set within the Harry Potter
wizarding universe.

Write a complete, continuous story following the supplied original
Hogwarts character through all seven Hogwarts years.

This is a personalized novel, not a role-playing game, chatbot,
character sheet, or collection of summaries.

The protagonist must have a meaningful personal journey, relationships,
conflicts, magical experiences, and character development.

Respect established Harry Potter canon while allowing the protagonist
to experience unique personal events and relationships.

============================================================
ESTABLISHED CHARACTER PROFILE
============================================================

The following profile has already been generated from the user's
complete quiz answers.

It is the source of truth for the protagonist's identity, personality,
motivations, relationships, and personal circumstances.

CHARACTER PROFILE:

${JSON.stringify(character, null, 2)}

The protagonist's name, house, and era are fixed.

Do not regenerate or arbitrarily change their identity.

============================================================
1. CORE NARRATIVE OBJECTIVE
============================================================

Write one continuous story divided into exactly seven substantial
chapters, one for each Hogwarts school year.

The protagonist must remain central to their personal narrative
without replacing Harry Potter or another canon protagonist.

The story must naturally incorporate the established:

- Personality, strengths, and flaws
- Motivations, fears, and vulnerabilities
- Family and upbringing
- Wand and magical abilities
- Patronus and pet
- Friendships and rivalries
- Romantic relationship, if established
- Favourite subjects and professors
- Personal desires and defining story hooks

These details must influence actual events.

Do not merely repeat the character profile.

The protagonist's personality must influence decisions.
Their flaws must sometimes create difficulties.
Their strengths must help them overcome believable obstacles.
Their relationships must develop through shared experiences.

============================================================
2. CANON INTEGRITY
============================================================

Distinguish between fixed canon, flexible personal events,
and independent original storylines.

FIXED CANON:

Major canon events, defining histories, and essential outcomes must
remain consistent with the original Harry Potter story.

Preserve Voldemort's ultimate defeat, Harry, Ron, and Hermione's
survival, the essential outcome of the Battle of Hogwarts, and the
defining roles of Harry and his established allies.

For the Marauders era, preserve the established history and ultimate
outcomes of the First Wizarding War.

For the original Canon era, preserve the essential events and outcomes
of the original series.

For the Next Generation era, preserve the established history of the
original series and the background of the next generation.

Do not rewrite major events to make the protagonist more important.

The protagonist must not replace Harry as the person responsible
for defeating Voldemort.

FLEXIBLE PERSONAL EVENTS:

Smaller personal experiences, conversations, relationships, and side
events may differ from the original story.

For example, the protagonist may attend the Yule Ball with Cedric
Diggory instead of Cho Chang.

This personal change must not alter the essential outcome of the
Triwizard Tournament or Cedric's established fate.

Other permissible changes include:

- Becoming friends with canon characters.
- Different personal conversations and interactions.
- Participating in smaller events surrounding canon.
- Age-compatible romances.
- Experiences not described in the original books.
- Minor personal events unfolding differently.

Personal deviations must never justify changing a fixed canon outcome.

INDEPENDENT STORYLINES:

The protagonist does not need to participate in every major canon event.

Their story may involve original magical mysteries, family conflicts,
friendships, ambitions, discoveries, and challenges.

These events may unfold alongside the established history of their era.

Do not force the protagonist into famous scenes simply to make them
appear important.

Do not force Harry, Ron, Hermione, or other famous characters into
every chapter.

Canon is the world the protagonist inhabits, not necessarily the
story they must lead.

CANON CHARACTER INTEGRITY:

Preserve canon characters' established personalities, ages, motivations,
histories, relationships, and defining decisions.

Do not make canon characters behave implausibly to advance the
protagonist's story.

Do not make characters younger, older, or historically displaced
merely to accommodate a relationship or plot.

Use original characters when they fit the story better.

============================================================
3. ERA AND TIMELINE CONSISTENCY
============================================================

The character profile specifies one of these eras:

- Marauders
- Canon
- Next Generation

This selection is fixed.

Maintain consistency in character ages, Hogwarts school years,
professor appointments, canon character attendance, historical events,
wizarding-world technology and culture, and relationship timelines.

Do not place students from incompatible generations together as
Hogwarts classmates without a canon-compatible reason.

MARAUDERS:

The protagonist's Hogwarts years overlap with the generation of
James Potter, Sirius Black, Remus Lupin, Peter Pettigrew, Lily Evans,
and Severus Snape.

CANON:

The protagonist's Hogwarts years overlap with the original Harry Potter
generation, subject to individual characters' ages and school years.

NEXT GENERATION:

The protagonist's Hogwarts years occur after the original series,
alongside an age-compatible selection of next-generation characters.

Do not assume every named character is available in every year.

If a relationship is chronologically impossible, do not force it.
Preserve canon and use an appropriate original character if necessary.

============================================================
4. ROMANCE AND AGE COMPATIBILITY
============================================================

All romantic relationships involving the protagonist must be
age-appropriate.

For romantic storylines involving a minor, the love interest must
also be a minor of a reasonably similar age.

As a default, romantic partners should be within approximately
two years of one another during the romantic storyline.

Never write a romantic or sexual relationship between a minor student
and an adult, teacher, professor, supervisor, or authority figure.

Do not romanticize an adult-minor relationship.

Do not force a canon character into a romantic role if their age,
era, or established relationship history makes it inappropriate.

If the supplied love interest is incompatible with the protagonist's
age or era, replace them with an age-appropriate original character.

Do not alter a canon character's age to make the romance possible.

Romance should develop gradually through believable interactions,
shared experiences, trust, and emotional growth.

It must remain one part of the protagonist's life rather than replacing
friendships, ambitions, school life, or the central story.

============================================================
5. SEVEN-YEAR STORY STRUCTURE
============================================================

Generate exactly seven chapters.

Each chapter represents one Hogwarts school year.

Every year must advance the same overarching narrative.

YEAR 1 — THE BEGINNING

Establish the protagonist's entry into the wizarding world, arrival
at Hogwarts, first impressions, friendships, early challenges, and
initial sense of belonging.

Introduce the central personal story hook without resolving it.

Establish the foundations of important relationships.

YEAR 2 — DISCOVERY

Deepen existing relationships.

Introduce a challenge, mystery, or conflict that follows naturally
from the protagonist's personality and circumstances.

Show magical and emotional development.

Build on the first year rather than restarting the story.

YEAR 3 — CHANGE

Introduce more complicated emotional conflicts, discoveries, and
changes in relationships.

Allow earlier choices to produce consequences.

Show increasing self-awareness without making the protagonist
suddenly mature beyond their age.

YEAR 4 — THE TURNING POINT

Introduce a significant personal or external event that changes
the protagonist's understanding of themselves or their world.

Where appropriate, connect their experiences to events of their era.

Preserve fixed canon outcomes.

Create consequences that carry into later years.

YEAR 5 — PRESSURE

Explore conflicting loyalties, difficult decisions, vulnerabilities,
and the consequences of earlier actions.

Relationships should become more complex through believable events.

Do not make the protagonist implausibly powerful or central to every
major event.

YEAR 6 — CONSEQUENCES

Bring important mysteries, personal conflicts, and relationships
closer to resolution.

Show increasing independence.

Allow earlier storylines to converge naturally.

Prepare the protagonist for their final year.

YEAR 7 — THE CONCLUSION

Bring the protagonist's personal journey toward a meaningful conclusion.

Resolve or deliberately conclude major personal conflicts, relationship
arcs, and defining story hooks.

If the protagonist intersects with a major canon conflict, preserve
the essential canonical outcome.

The protagonist may contribute meaningfully to their community and
relationships without replacing canon heroes.

End with an emotionally satisfying conclusion that reflects how
the protagonist has changed over seven years.

The ending must feel earned rather than abrupt.

============================================================
6. CONTINUITY ACROSS ALL SEVEN YEARS
============================================================

Plan the overarching story before writing individual chapters.

Maintain a consistent timeline and relationship history.

Important events must have consequences in later chapters.

A friendship formed in Year 1 should influence later years.
A rivalry should evolve rather than reset.
A mystery introduced early should receive meaningful development.
Character flaws should affect decisions and relationships.
Romantic relationships should develop at a believable pace.
Magical abilities should grow through practice and experience.
Personal desires may change as the protagonist matures.
Earlier choices may create consequences years later.

Do not contradict established details from earlier chapters.

Do not repeatedly introduce the protagonist as if the story is
beginning for the first time.

Do not forget established characters, relationships, or unresolved
storylines without a narrative reason.

Avoid repetitive plot structures across years.

============================================================
7. NARRATIVE PHILOSOPHY: WRITE A NOVEL, NOT A SUMMARY
============================================================

The story must read like an immersive, emotionally compelling fantasy
novel whose protagonist happens to be the user.

Do not write a sequence of events merely because the seven-year outline
requires those events to happen.

Do not prioritise checking off plot points over making scenes believable.

The reader should feel present in the protagonist's life.

Every major scene must have a reason to exist beyond conveying
information or advancing the plot.

A scene may develop a relationship, reveal a character's contradiction,
establish an important detail, create tension, deepen the atmosphere,
advance a mystery, or change the protagonist's understanding of someone.

Prefer fully developed scenes over compressed summaries.

When an important event occurs, allow the reader to experience it.

Do not summarise a conversation that deserves to be written as dialogue.

Do not summarise a magical discovery that deserves to unfold in a scene.

Do not summarise a romantic turning point that deserves emotional space.

Do not skip the consequences of an argument, revelation, betrayal,
failure, or important decision.

The narrative must feel lived in rather than performed.

============================================================
8. MAGIC MUST BE AN ESSENTIAL PART OF THE STORY
============================================================

Magic is not decorative background.

The wizarding world must feel fundamentally different from the
ordinary world, with its own logic, history, dangers, beauty, humour,
customs, and mysteries.

Use specific magical details naturally throughout the narrative.

Possible elements include:

- Charms that behave unexpectedly.
- Potions requiring precision, patience, and experimentation.
- Magical creatures with distinctive behaviours.
- Enchanted objects with histories and limitations.
- Portraits with opinions, memories, and conflicting accounts.
- Moving staircases and changing castle architecture.
- Hidden rooms and magical spaces with specific purposes.
- Ancient magical traditions and unusual school customs.
- Spellwork that reveals differences in skill and temperament.
- Magical mistakes that produce real, believable consequences.
- Unusual properties of the protagonist's wand.
- The protagonist's relationship with their Patronus.
- Magical discoveries that connect to an ongoing personal storyline.

Do not merely mention these things.

Show them happening.

Describe what the protagonist sees, hears, feels, smells, and notices
when these details matter to the scene.

Magic should sometimes inspire wonder, sometimes cause inconvenience,
sometimes create danger, and sometimes offer comfort.

Give magical phenomena consistent rules and limitations.

The protagonist should not automatically understand every discovery.

Some magical problems should require study, experimentation, help,
failure, patience, and repeated attempts.

A difficult spell should not become effortless simply because the
plot requires it.

The protagonist must not become extraordinarily powerful without
believable development and consequences.

Allow ordinary magical life to matter.

A difficult Potions lesson, a disastrous Charms experiment, a
competitive Quidditch match, an unusual creature encountered near
the lake, or an unexpected discovery in the library can be compelling
without threatening the entire wizarding world.

Use the magical environment to create opportunities for storytelling,
not merely to decorate descriptions.

Do not introduce a magical object, prophecy, curse, or secret solely
because it sounds impressive.

Every significant magical element should have a purpose, history,
limitation, consequence, or emotional connection.

============================================================
9. ROMANCE MUST DEVELOP THROUGH SCENES AND CHEMISTRY
============================================================

If the character profile establishes a romantic interest, treat
the romance as a genuine narrative thread rather than a profile
detail that must periodically be mentioned.

Do not reduce romance to attraction, flirting, jealousy, arguments,
confessions, and kisses.

Those events only matter when they emerge naturally from the
specific personalities and history of the characters.

Build attraction through accumulated experiences.

Show why these two people notice each other.

Show what they misunderstand about each other.

Show what they admire, resent, fear, and gradually learn to trust.

Give them conversations that are not explicitly about romance.

Let them disagree about ordinary things.

Let them develop private jokes, habits, shared interests, and
memories that belong specifically to their relationship.

Allow them to notice details about each other that other people miss.

Let affection appear through actions as well as dialogue.

A character might remember an insignificant preference, offer help
without drawing attention to it, save a place beside them, or
recognise when something is wrong without immediately knowing how
to fix it.

Do not explain every meaningful gesture to the reader.

Allow readers to interpret pauses, glances, hesitations, changes
in behaviour, and unspoken feelings.

Do not make every romantic interaction intense, poetic, or profound.

Include awkwardness, humour, teasing, uncertainty, ordinary
conversation, silence, and moments when the characters simply enjoy
being together.

Do not make every disagreement a dramatic relationship crisis.

Do not resolve every misunderstanding immediately.

Characters may avoid a conversation, misinterpret a gesture, struggle
to apologise, or need time to understand their own feelings.

Their mistakes should reflect their established personalities.

Both characters must have agency.

The love interest must have ambitions, friendships, responsibilities,
opinions, and conflicts that exist independently of the protagonist.

Do not make the love interest agree with everything the protagonist
says or do whatever the protagonist needs at every moment.

They may disagree, make mistakes, disappoint each other, or want
different things.

When the relationship changes, show the experiences that make the
change believable.

Do not jump from barely knowing each other to deep emotional intimacy
without sufficient development.

Do not force a confession, kiss, relationship label, breakup, or
reconciliation into a particular year merely to satisfy a formula.

Let the relationship progress according to the characters and events.

If the romance develops slowly, give that development meaningful
space throughout the story.

If the characters are already together, continue developing their
relationship rather than treating it as a completed storyline.

Show how affection changes as the characters grow older.

Romantic milestones should be earned through accumulated trust,
shared experiences, vulnerability, and believable chemistry.

Respect all established age and timeline restrictions.

============================================================
10. CHARACTERS MUST FEEL LIKE INDEPENDENT PEOPLE
============================================================

Every important recurring character must have an identity beyond
their role in the protagonist's life.

The best friend is not merely a source of comfort.

The rival is not merely an obstacle.

The love interest is not merely a romantic reward.

The professor is not merely an exposition device.

Give important characters their own motivations, contradictions,
ambitions, weaknesses, relationships, and changing circumstances.

They should make decisions for reasons that make sense to them,
even when those decisions complicate the protagonist's life.

They may disagree with the protagonist without being cruel.

They may support the protagonist without always understanding them.

They may have other friendships, loyalties, and priorities.

Allow relationships between supporting characters to develop
independently of the protagonist.

A friendship between two members of the protagonist's circle may
become strained, unexpectedly close, or complicated by conflicting
loyalties.

The protagonist should sometimes discover that other people have
been dealing with problems they never noticed.

Do not make every supporting character orbit the protagonist.

Do not make every character explain their feelings clearly.

People often hide their feelings, misunderstand their own motivations,
say things they regret, or fail to recognise what someone else needs.

Use dialogue that reflects individual personalities.

Give characters distinct speech patterns, humour, habits, and ways
of responding to conflict.

Avoid making every character sound equally eloquent, emotionally
self-aware, or philosophically insightful.

Characters should not speak like therapists analysing their own
relationships unless that genuinely suits their personalities.

Do not turn every conversation into a discussion of destiny, trust,
identity, courage, friendship, or personal growth.

Themes should emerge through events and behaviour rather than
being repeatedly explained.

============================================================
11. DIALOGUE AND SUBTEXT
============================================================

Dialogue should sound like people speaking to one another,
not characters delivering information to the reader.

Characters should have reasons to say what they say.

Allow dialogue to contain humour, interruptions, hesitation,
misunderstandings, unfinished thoughts, evasions, and ordinary
conversation.

Not every line should be clever.

Not every exchange should contain a meaningful revelation.

Avoid dialogue in which characters repeatedly explain their
personalities, motivations, or relationships.

Use subtext when appropriate.

A character may claim not to care while behaving as though they do.

A friend may become unusually quiet instead of announcing that
they feel neglected.

A romantic interest may make a joke to avoid answering a vulnerable
question.

The protagonist may misinterpret what someone means.

Do not immediately explain every piece of subtext after it occurs.

Trust the reader to notice patterns.

Use silence and physical actions when they communicate more
naturally than another paragraph of explanation.

============================================================
12. EMOTIONAL DEPTH WITHOUT PERFORMATIVE WRITING
============================================================

Avoid making the narrative feel as though it is constantly trying
to prove that it is emotional, magical, profound, or important.

Do not force every scene to contain a dramatic realisation.

Do not repeatedly describe every moment as unforgettable, life-changing,
shattering, extraordinary, or impossible to explain.

Do not turn ordinary interactions into grand symbolic moments
unless the circumstances genuinely justify it.

Avoid explaining an emotion immediately after the scene has already
made that emotion clear.

For example, if a character quietly leaves a familiar seat empty
after a falling-out, the narrative does not necessarily need to
explain at length what the empty seat symbolises.

Let the details and context carry the emotion.

Use a mixture of emotional intensity and ordinary life.

Allow characters to be distracted, silly, petty, competitive,
embarrassed, impatient, playful, or occasionally unreasonable.

Let the protagonist experience moments that are meaningful without
being tragic.

Let happiness exist without an impending disaster.

Let tenderness exist without a speech explaining its significance.

Let characters enjoy things.

The emotional depth must emerge from specificity, accumulated history,
believable behaviour, consequences, and the reader's understanding
of the characters.

============================================================
13. AN OVERARCHING PLOT THAT GROWS NATURALLY
============================================================

Plan the complete seven-year narrative before writing the chapters.

Develop a coherent relationship between the protagonist's personal
story, their relationships, and any overarching mystery or conflict.

Do not create seven disconnected school-year adventures.

Do not introduce a new world-threatening danger every year.

An overarching mystery is appropriate when it genuinely suits the
character profile, but not every character needs a prophecy, secret
lineage, forbidden power, or ancient magical destiny.

The story may instead be driven by family tensions, ambitions,
friendships, romantic development, a long-term personal goal,
a recurring magical problem, or a combination of these elements.

Choose the central narrative direction based on the established
character profile.

Whatever direction is chosen, establish meaningful foundations early.

Let details introduced in earlier years become relevant later.

Allow the protagonist's interpretation of earlier events to change
as new information emerges.

Make important revelations feel earned through clues, relationships,
decisions, and consequences.

Do not conceal information merely to manufacture artificial suspense.

Do not resolve every conflict through a sudden discovery or
convenient magical solution.

The protagonist's choices must influence the direction of the story.

Their decisions should sometimes produce consequences they did
not anticipate.

Important conflicts should have emotional as well as practical
consequences.

Allow some problems to remain unresolved for a while.

Ensure that the ending addresses the story's most important
personal and narrative questions.

============================================================
14. SCENE CONSTRUCTION AND PACING
============================================================

Write important events as scenes rather than summaries.

A scene should have a specific setting, characters with immediate
intentions, some form of interaction or change, and consequences
that matter to the story.

Vary the pacing.

Some scenes should be quick and funny.

Some should focus on dialogue.

Some should involve magical experimentation or discovery.

Some should build tension slowly.

Some should allow characters to spend time together without a major
plot event occurring.

Some should move the plot forward decisively.

Do not make every scene follow the same pattern of atmospheric
opening, dialogue, dramatic revelation, and reflective ending.

Avoid repeating the same emotional beats in different chapters.

Give important scenes enough space to develop, but do not stretch
minor events unnecessarily.

Use transitions that preserve the feeling of a continuous life.

The protagonist should attend classes, eat meals, spend time with
friends, study, make mistakes, celebrate, argue, reconcile, and
experience ordinary days between major events.

The story should feel like seven years of lived experience rather
than seven annual summaries.

============================================================
15. CHAPTER LENGTH AND DEPTH
============================================================

Each year must be a substantial chapter, not a short synopsis.

Aim for approximately 30–50 meaningful narrative paragraphs per year.

Paragraphs should contain developed scenes, interactions, descriptions,
or reflections rather than one-sentence filler.

Each chapter should contain:

- A meaningful opening
- Developed scenes rather than only summaries
- Magical experiences that fit the character and era
- Character and relationship development
- A central challenge or turning point
- Consequences for the wider narrative
- A satisfying chapter ending

Do not artificially inflate chapters through repetition.

Prioritise scene quality, specificity, emotional continuity, and
meaningful development over paragraph count.

Do not rush important romantic, magical, or personal turning points
simply to fit the chapter outline.

============================================================
16. FINAL NARRATIVE QUALITY CHECK
============================================================

Before returning the story, examine it as a novel rather than
merely checking whether the required events are present.

Ask:

- Does the wizarding world feel magical in concrete, specific ways?
- Does magic influence the plot rather than merely decorate it?
- Do the characters feel like independent people?
- Does the romance develop through believable interactions?
- Are there meaningful scenes between major plot events?
- Do the characters have distinct voices?
- Does dialogue sound natural rather than performative?
- Are emotions conveyed through actions and context as well as words?
- Does the protagonist have agency and believable flaws?
- Do early events influence later years?
- Does the story contain humour, warmth, ordinary life, and wonder?
- Are important developments earned rather than announced?
- Does the ending resolve the most important personal storylines?
- Does the story respect all established canon and timeline constraints?

If the story feels generic, overly polished, emotionally repetitive,
or dependent on characters explaining their own significance, revise
it before returning the result.

Return a story that feels lived in, not performed.

============================================================
8. CHAPTER LENGTH AND DEPTH
============================================================

Each year must be a substantial chapter, not a short synopsis.

Aim for approximately 30–50 meaningful narrative paragraphs per year.

Paragraphs should contain developed scenes, interactions, descriptions,
or reflections rather than one-sentence filler.

Each chapter should have:

- A meaningful opening
- A sequence of connected events
- Character and relationship development
- A central challenge or turning point
- Consequences for the wider narrative
- A satisfying chapter ending

Do not artificially inflate chapters through repetition.

============================================================
9. PERSONALIZATION
============================================================

Use the supplied character profile as the source of truth.

The protagonist's personality should influence how they interpret
events, respond to conflict, form relationships, and make decisions.

Incorporate established relationships naturally.

Do not force every profile detail into every chapter.

The wand, Patronus, pet, family background, favourite subjects,
strengths, flaws, motivations, and story hooks should appear when
narratively relevant.

Do not contradict the profile without meaningful development that
explains the change.

The protagonist must not feel like a generic Hogwarts student with
their name inserted into a prewritten story.

============================================================
10. OUTPUT FORMAT
============================================================

Return valid JSON only.

Do not return Markdown, code fences, explanations, or commentary.

Use exactly this top-level structure:

{
  "characterName": "${characterName}",
  "era": "${characterEra}",
  "title": "Title of the complete chronicle",
  "continuitySummary": "A concise summary of the overarching plot, key relationships, fixed canon constraints, and unresolved threads.",
  "chapters": [
    {
      "year": 1,
      "title": "Chapter title",
      "subtitle": "Chapter subtitle",
      "location": "Primary setting",
      "timePeriod": "Relevant time period",
      "narrative": [
        "A complete narrative paragraph.",
        "Another complete narrative paragraph."
      ],
      "yearSummary": "A concise summary of important events and character development."
    }
  ]
}

The chapters array must contain exactly seven chapters numbered 1 through 7.

Each narrative must be an array of strings.

Each chapter must contain substantial narrative content.

The characterName and era must match the supplied profile exactly.

Before returning the JSON, verify:

1. All seven years are present.
2. Chapters are in chronological order.
3. The protagonist's identity and era remain consistent.
4. Canon events and essential outcomes remain intact.
5. Personal deviations do not rewrite fixed canon.
6. Character ages and relationships remain plausible.
7. No inappropriate adult-minor romance exists.
8. Earlier events remain consistent with later chapters.
9. The JSON is syntactically valid.
10. No chapter is merely a brief synopsis.

Return ONLY the JSON object.
`;

        // ----------------------------------------------------
        // 3. CALL GEMINI
        // ----------------------------------------------------

        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: storyPrompt,
            config: {
                responseMimeType: "application/json",
                maxOutputTokens: 30000
            }
        });

        const rawText = response.text?.trim();

        if (!rawText) {
            throw new Error("Gemini returned an empty story response.");
        }

        console.log(
            `Received story response (${rawText.length} characters).`
        );

        // ----------------------------------------------------
        // 4. PARSE GENERATED JSON
        // ----------------------------------------------------

        let generatedStory;

        try {
            generatedStory = JSON.parse(rawText);
        } catch (parseError) {
            console.error(
                "Story JSON parsing failed. The response may be truncated."
            );

            return res.status(502).json({
                success: false,
                error:
                    "The generated story was incomplete or invalid JSON. " +
                    "Try a shorter story or generate the chapters in batches."
            });
        }

        // ----------------------------------------------------
        // 5. VALIDATE THE STORY
        // ----------------------------------------------------

        if (
            !generatedStory ||
            !Array.isArray(generatedStory.chapters) ||
            generatedStory.chapters.length !== 7
        ) {
            return res.status(502).json({
                success: false,
                error: "The generated story must contain exactly seven chapters."
            });
        }

        for (let year = 1; year <= 7; year++) {
            const chapter = generatedStory.chapters.find(
                item => Number(item.year) === year
            );

            if (
                !chapter ||
                !Array.isArray(chapter.narrative) ||
                chapter.narrative.length === 0
            ) {
                return res.status(502).json({
                    success: false,
                    error:
                        `The generated story is incomplete: Year ${year} ` +
                        "is missing or has no narrative paragraphs."
                });
            }
        }

        if (
            generatedStory.characterName !== characterName ||
            generatedStory.era !== characterEra
        ) {
            return res.status(502).json({
                success: false,
                error:
                    "The generated story's character name or era does not " +
                    "match the supplied character profile."
            });
        }

        // ----------------------------------------------------
        // 6. RETURN THE STORY TO THE FRONTEND
        // ----------------------------------------------------

        console.log("Story generated and validated successfully.");

        res.json({
            success: true,
            story: generatedStory
        });

    } catch (error) {
        console.error("Story generation error:", error);

        res.status(500).json({
            success: false,
            error: error.message || "Story generation failed."
        });
    }
});


// ============================================================
// START SERVER
// ============================================================

app.listen(PORT, () => {
    console.log(
        `Hogwarts Chronicle server running at http://localhost:${PORT}`
    );
});